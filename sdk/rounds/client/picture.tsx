/** Full-screen zoomable picture viewer and tappable thumbnail wrapper for all games on a phone. */
import type { ComponentChildren } from 'preact';
import { createPortal } from 'preact/compat';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { TimeLeft } from '../../../frame/client/time';
import { text } from '../texts/index';
import {
  KEY_STEP,
  WHOLE,
  clampZoom,
  doubleTapZoom,
  fitSize,
  insideFit,
  maxZoomOf,
  panBy,
  pinchZoom,
  zoomAround,
  type Bounds,
  type Point,
  type Size,
  type Zoom,
} from './zoom';
import './picture.css';

const SHAKE = 8;
const DOUBLE_TAP_MS = 320;
const DOUBLE_TAP_DIST = 40;

/**
 * Keeps an entry in the browser history while an overlay is open so the back gesture
 * closes only the overlay instead of leaving the game. Stacked overlays unwind cleanly.
 */
const historyStack: number[] = [];
let nextHistoryId = 1;
let pendingBacks = 0;
let backTimer = 0;

function unwindHistory(): void {
  const steps = pendingBacks;
  pendingBacks = 0;
  backTimer = 0;
  if (steps > 0) history.go(-steps);
}

export function useHistoryClose(open: boolean, onClose: () => void): void {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const id = ++nextHistoryId;
    historyStack.push(id);
    const prev = history.state && typeof history.state === 'object' ? history.state : {};
    if (pendingBacks > 0) {
      pendingBacks--;
      if (pendingBacks === 0 && backTimer) { window.clearTimeout(backTimer); backTimer = 0; }
      history.replaceState({ ...prev, couchPicture: id }, '');
    } else {
      history.pushState({ ...prev, couchPicture: id }, '');
    }

    const onPop = (): void => {
      const at = historyStack.indexOf(id);
      if (at === -1) return;
      const current = (history.state as { couchPicture?: number } | null)?.couchPicture;
      if (current !== undefined && historyStack.indexOf(current) >= at) return;
      historyStack.splice(at, 1);
      closeRef.current();
    };
    window.addEventListener('popstate', onPop);

    return () => {
      window.removeEventListener('popstate', onPop);
      const at = historyStack.indexOf(id);
      if (at === -1) return;
      historyStack.splice(at, 1);
      pendingBacks++;
      if (!backTimer) backTimer = window.setTimeout(unwindHistory, 0);
    };
  }, [open]);
}

/** Reads the intrinsic size and whether the displayed content is vector graphics. */
function measureContent(el: HTMLElement, forceVector?: boolean): { natural: Size; vector: boolean } {
  const img = el.querySelector('img');
  if (img) {
    const src = img.currentSrc || img.src || '';
    const isSvg = Boolean(forceVector) || /\.svg(?:$|[?#])|^data:image\/svg\+xml/i.test(src);
    return { natural: { width: img.naturalWidth, height: img.naturalHeight }, vector: isSvg };
  }
  const svg = el.querySelector('svg');
  if (svg) {
    const vb = svg.viewBox?.baseVal;
    const width = vb && vb.width > 0 ? vb.width : svg.clientWidth;
    const height = vb && vb.height > 0 ? vb.height : svg.clientHeight;
    return { natural: { width, height }, vector: true };
  }
  return { natural: { width: 0, height: 0 }, vector: Boolean(forceVector) };
}

function pairOf(fingers: Map<number, Point>): { mid: Point; dist: number } {
  const [a, b] = Array.from(fingers.values()) as [Point, Point];
  return {
    mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    dist: Math.hypot(a.x - b.x, a.y - b.y),
  };
}

export interface FullPictureProps {
  children: ComponentChildren;
  /** Seconds left in a timed question/phase, shown inside the full picture */
  left?: number | null;
  /** Accessible name for the dialog */
  label?: string;
  /** True for vector graphics that stay sharp when zoomed in */
  vector?: boolean;
  onClose(): void;
}

/** Full-screen modal viewer with pinch, pan, double-tap, wheel, keyboard and back-gesture support. */
export function FullPicture({ children, left = null, label, vector, onClose }: FullPictureProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const zoomRef = useRef<Zoom>(WHOLE);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useHistoryClose(true, onClose);

  // Move focus into the dialog and return it to the opener on close
  useLayoutEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus({ preventScroll: true });
    return () => { if (opener?.isConnected) opener.focus({ preventScroll: true }); };
  }, []);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const content = contentRef.current;
    if (!stage || !content) return;

    const boundsOf = (): Bounds => {
      const box = { width: stage.clientWidth, height: stage.clientHeight };
      const info = measureContent(content, vector);
      const fit = fitSize(box, info.natural);
      const max = maxZoomOf(info.natural.width, fit.width, window.devicePixelRatio || 1, info.vector);
      return { box, fit, max };
    };

    const apply = (next: Zoom, smooth = false): void => {
      zoomRef.current = next;
      content.classList.toggle('pic-smooth', smooth);
      content.style.transform = `translate3d(${next.x}px, ${next.y}px, 0) scale(${next.scale})`;
      stage.dataset.zoomed = next.scale > 1.001 ? 'true' : 'false';
    };

    const stopSmooth = (): void => { content.classList.remove('pic-smooth'); };
    apply(WHOLE, false);

    const pointAt = (e: { clientX: number; clientY: number }): Point => {
      const r = stage.getBoundingClientRect();
      return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 };
    };

    const fingers = new Map<number, Point>();
    let moved = false;
    let multi = false;
    let startPoint: Point = { x: 0, y: 0 };
    let lastTap: { time: number; point: Point } | null = null;

    const onPointerDown = (e: PointerEvent): void => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      stopSmooth();
      const p = pointAt(e);
      if (fingers.size === 0) {
        moved = false;
        multi = false;
        startPoint = p;
      } else {
        moved = true;
        multi = true;
        lastTap = null;
      }
      fingers.set(e.pointerId, p);
      try { stage.setPointerCapture(e.pointerId); } catch { /* synthetic pointer event */ }
    };

    const onPointerMove = (e: PointerEvent): void => {
      const before = fingers.get(e.pointerId);
      if (!before) return;
      const p = pointAt(e);
      if (!moved && Math.hypot(p.x - startPoint.x, p.y - startPoint.y) < SHAKE) return;
      moved = true;
      lastTap = null;

      if (fingers.size >= 2) {
        const two = pairOf(fingers);
        fingers.set(e.pointerId, p);
        const after = pairOf(fingers);
        apply(pinchZoom(zoomRef.current, two.mid, two.dist, after.mid, after.dist, boundsOf()));
        return;
      }
      fingers.set(e.pointerId, p);
      apply(panBy(zoomRef.current, p.x - before.x, p.y - before.y, boundsOf()));
    };

    const onPointerUp = (e: PointerEvent): void => {
      if (!fingers.delete(e.pointerId)) return;
      if (e.type !== 'pointerup' || moved || multi || fingers.size > 0) return;

      const p = pointAt(e);
      const b = boundsOf();
      if (zoomRef.current.scale <= 1.01 && !insideFit(p, b.fit)) {
        lastTap = null;
        onCloseRef.current();
        return;
      }

      const now = e.timeStamp || Date.now();
      if (lastTap && now - lastTap.time <= DOUBLE_TAP_MS && Math.hypot(p.x - lastTap.point.x, p.y - lastTap.point.y) <= DOUBLE_TAP_DIST) {
        lastTap = null;
        apply(doubleTapZoom(zoomRef.current, p, b), true);
        return;
      }
      lastTap = { time: now, point: p };
    };

    const onWheel = (e: WheelEvent): void => {
      e.preventDefault();
      stopSmooth();
      const speed = e.ctrlKey ? 0.01 : 0.0025;
      const factor = Math.exp(-e.deltaY * speed);
      apply(zoomAround(zoomRef.current, pointAt(e), zoomRef.current.scale * factor, boundsOf()));
    };

    const onKeyDown = (e: KeyboardEvent): void => {
      switch (e.key) {
        case 'Escape':
          e.preventDefault();
          e.stopImmediatePropagation();
          onCloseRef.current();
          return;
        case '+':
        case '=':
          e.preventDefault();
          apply(zoomAround(zoomRef.current, { x: 0, y: 0 }, zoomRef.current.scale * KEY_STEP, boundsOf()), true);
          return;
        case '-':
        case '_':
          e.preventDefault();
          apply(zoomAround(zoomRef.current, { x: 0, y: 0 }, zoomRef.current.scale / KEY_STEP, boundsOf()), true);
          return;
        case '0':
          e.preventDefault();
          apply(WHOLE, true);
          return;
        case 'Tab':
          e.preventDefault();
          closeRef.current?.focus({ preventScroll: true });
          return;
      }
    };

    const onResize = (): void => { apply(WHOLE, false); };
    const onLoad = (): void => { apply(clampZoom(zoomRef.current, boundsOf()), false); };

    stage.addEventListener('pointerdown', onPointerDown);
    stage.addEventListener('pointermove', onPointerMove);
    stage.addEventListener('pointerup', onPointerUp);
    stage.addEventListener('pointercancel', onPointerUp);
    stage.addEventListener('wheel', onWheel, { passive: false });
    content.addEventListener('transitionend', stopSmooth);
    content.addEventListener('load', onLoad, true);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);

    return () => {
      stage.removeEventListener('pointerdown', onPointerDown);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerup', onPointerUp);
      stage.removeEventListener('pointercancel', onPointerUp);
      stage.removeEventListener('wheel', onWheel);
      content.removeEventListener('transitionend', stopSmooth);
      content.removeEventListener('load', onLoad, true);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [vector]);

  return createPortal(
    <div class="pic-dialog" role="dialog" aria-modal="true" aria-label={label ?? text.picture}>
      {left !== null && <div class="pic-time"><TimeLeft seconds={left} /></div>}
      <button ref={closeRef} type="button" class="pic-close" aria-label={text.close} onClick={onClose}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6L18 18M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" />
        </svg>
      </button>
      <div class="pic-stage" ref={stageRef}>
        <div class="pic-content" ref={contentRef}>{children}</div>
      </div>
    </div>,
    document.body,
  );
}

/** Small corner badge showing that a picture can be tapped to enlarge. */
export const PictureSign = () => (
  <span class="pic-sign" aria-hidden="true">
    <svg viewBox="0 0 24 24">
      <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4" />
      <path d="M15.4 15.4L20.5 20.5M10.5 7.5V13.5M7.5 10.5H13.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
    </svg>
  </span>
);

export interface PictureProps {
  children: ComponentChildren;
  /** Optional alternate content for the full-screen view (defaults to children) */
  full?: ComponentChildren;
  /** Seconds left in a timed question/phase */
  left?: number | null;
  /** Accessible name for opening and for the full-screen dialog */
  label?: string;
  /** True for vector graphics that stay sharp when zoomed in */
  vector?: boolean;
  /** Closes automatically whenever this key changes (e.g. next question or phase) */
  resetKey?: string | number;
  class?: string;
}

/** Tappable picture with a corner sign that opens in full screen with zoom. */
export function Picture({ children, full, left = null, label, vector, resetKey, class: cls = '' }: PictureProps) {
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [resetKey]);

  return (
    <>
      <button type="button" class={`pic-thumb ${cls}`} aria-label={label ?? text.enlarge} onClick={() => setOpen(true)}>
        {children}
        <PictureSign />
      </button>
      {open && <FullPicture left={left} label={label} vector={vector} onClose={() => setOpen(false)}>{full ?? children}</FullPicture>}
    </>
  );
}
