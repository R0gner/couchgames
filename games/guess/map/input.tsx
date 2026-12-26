import { useEffect, useRef, useState } from 'preact/hooks';
import { ease, fillCanvas, watchSize } from './canvas';
import { between, clampView, fromScreen, onMap, project, REGIONS, toScreen, unproject, world, zoomAt, type MapName, type Place, type Point, type Size, type View } from './geo';
import { paint, prepare, readColors, type Colors } from './paint';
import { zoomIn, zoomOut } from './texts/de';
import './map.css';

interface Props {
  /** Where the pin is, null as long as nothing has been tapped */
  value: Place | null;
  onChange(value: Place): void;
  /** The world if it is left out */
  map?: MapName;
}

/** As long as a finger moves less than this it is a tap: a shaking hand is no dragging */
const SHAKE = 16;
const GLIDE = 700, STEP = 2.2;
interface Finger extends Point { startX: number; startY: number }

/** The map to tap on, fills the element around it. */
export const MapInput = (props: Props) => <OneMap key={props.map ?? 'world'} {...props} />;

const OneMap = ({ value, onChange, map: name = 'world' }: Props) => {
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), pin = useRef<HTMLDivElement>(null);
  const latest = useRef({ value, onChange });
  latest.current = { value, onChange };
  const map = useRef<ReturnType<typeof control> | null>(null);
  const [zoom, setZoom] = useState({ more: true, less: false });

  useEffect(() => {
    const made = control(name, root.current!, canvas.current!, pin.current!, () => latest.current, setZoom);
    map.current = made;
    return made.stop;
  }, []);
  useEffect(() => map.current?.show(value), [value?.lat, value?.lon]);

  return (
    <div class="map-input" ref={root} data-testid="map-input">
      <canvas ref={canvas} />
      <div class="map-pin" ref={pin} data-testid="map-pin" style={{ visibility: 'hidden' }}>
        <svg viewBox="0 0 44 56" aria-hidden="true">
          <path d="M22 54C18 42 4 34 4 20a18 18 0 0 1 36 0c0 14-14 22-18 34z" fill="currentColor" stroke="#fff" stroke-width="3" stroke-linejoin="round" />
          <circle cx="22" cy="20" r="7" fill="#fff" />
        </svg>
      </div>
      {/* Nothing covers the world before the first tap */}
      <div class="map-zoom" hidden={!value && !zoom.less}>
        <button type="button" aria-label={zoomIn} disabled={!zoom.more} onClick={() => map.current?.zoom(STEP)}>
          <svg viewBox="0 0 36 36" aria-hidden="true"><path d="M18 5v26M5 18h26" stroke="currentColor" stroke-width="6" stroke-linecap="round" /></svg>
        </button>
        <button type="button" aria-label={zoomOut} disabled={!zoom.less} onClick={() => map.current?.zoom(1 / STEP)}>
          <svg viewBox="0 0 36 36" aria-hidden="true"><path d="M5 18h26" stroke="currentColor" stroke-width="6" stroke-linecap="round" /></svg>
        </button>
      </div>
    </div>
  );
};

/** Everything that happens many times per second, past Preact */
const control = (
  name: MapName, root: HTMLElement, canvas: HTMLCanvasElement, pin: HTMLElement,
  props: () => Props, setZoom: (zoom: { more: boolean; less: boolean }) => void,
) => {
  const ctx = canvas.getContext('2d', { alpha: false })!, fingers = new Map<number, Finger>();
  const region = REGIONS[name];
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  let size: Size = { width: 0, height: 0 }, view: View = { x: 0, y: 0, scale: 1 }, colors: Colors;
  let place = props().value, frame = 0, glide: { from: View; to: View; start: number } | null = null;
  /** The finger has moved, or a second one was there: no tap any more */
  let dragging = false, shown = '';

  const most = () => region.closest * 360;
  const first = (at: Place): View => clampView({ ...project(at), scale: Math.min(size.width, size.height) * 360 / region.tapped }, size, region);

  const draw = (now: number) => {
    frame = 0;
    if (!size.width) return;
    if (glide) {
      const t = (now - glide.start) / GLIDE;
      view = between(glide.from, glide.to, ease(t));
      if (t < 1) request(); else glide = null;
    }
    paint(ctx, name, view, size, ratio, colors);
    pin.style.visibility = place ? 'visible' : 'hidden';
    if (place) {
      const at = toScreen(project(place), view, size);
      pin.style.transform = `translate(${at.x}px, ${at.y}px)`;
    }
    root.dataset['moving'] = String(!!glide);
    const { scale } = glide?.to ?? view, zoom = { more: scale < most() * 0.99, less: scale > world(size, region).scale * 1.01 };
    if (shown !== (shown = `${zoom.more} ${zoom.less}`)) setZoom(zoom);
  };
  const request = () => { frame ||= requestAnimationFrame(draw); };
  const glideTo = (to: View) => { glide = { from: view, to, start: performance.now() }; root.dataset['moving'] = 'true'; request(); };

  const resized = (next: Size) => {
    const before = size;
    size = next;
    if (glide) view = glide.to;
    glide = null;
    colors = readColors(root);
    fillCanvas(canvas, size, ratio);
    if (!before.width) view = place ? first(place) : world(size, region);
    else {
      // The phone was turned: the same part of the map as before
      const smallest = world(size, region).scale, whole = view.scale <= world(before, region).scale * 1.01;
      view = whole ? world(size, region) : clampView({ ...(place ? project(place) : view), scale: Math.max(smallest, Math.min(most(), view.scale)) }, size, region);
    }
    draw(0);
  };

  const put = (at: Point) => {
    const p = fromScreen(at, view, size);
    if (!onMap(p, region)) return;
    const isFirst = !place;
    place = unproject(p);
    if (isFirst) glideTo(first(place)); else request();
    props().onChange(place);
  };

  const position = (e: PointerEvent): Point => {
    const box = canvas.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };
  const down = (e: PointerEvent) => {
    // Whoever taps twice quickly means the same place, and not what glides below the finger
    if (glide || e.button > 0) return;
    const p = position(e);
    if (!fingers.size) dragging = false; else dragging = true;
    fingers.set(e.pointerId, { ...p, startX: p.x, startY: p.y });
    canvas.setPointerCapture(e.pointerId);
  };
  const spread = () => {
    const [a, b] = [...fingers.values()] as [Finger, Finger];
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, wide: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)) };
  };
  const pan = (dx: number, dy: number) => { view = clampView({ x: view.x - dx / view.scale, y: view.y - dy / view.scale, scale: view.scale }, size, region); };
  const move = (e: PointerEvent) => {
    const finger = fingers.get(e.pointerId), p = position(e);
    if (!finger) return;
    if (!dragging) {
      if (Math.hypot(p.x - finger.startX, p.y - finger.startY) < SHAKE) return;
      dragging = true;
      // From here, without a jump
      Object.assign(finger, p);
      return;
    }
    const before = fingers.size === 2 ? spread() : null, dx = p.x - finger.x, dy = p.y - finger.y;
    Object.assign(finger, p);
    if (before) {
      const after = spread();
      pan(after.x - before.x, after.y - before.y);
      view = zoomAt(view, Math.max(world(size, region).scale, Math.min(most(), view.scale * after.wide / before.wide)), after, size, region);
    } else if (fingers.size === 1) pan(dx, dy);
    request();
  };
  const up = (e: PointerEvent) => {
    const finger = fingers.get(e.pointerId);
    if (!fingers.delete(e.pointerId) || !finger) return;
    // Where the finger came down is what was meant
    if (!dragging && e.type === 'pointerup') put({ x: finger.startX, y: finger.startY });
  };

  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  const unwatch = watchSize(root, resized), later = setTimeout(() => prepare(name), 200);

  return {
    stop: () => { unwatch(); clearTimeout(later); cancelAnimationFrame(frame); },
    /** From outside: another question, or the pin of before the page was loaded again */
    show: (next: Place | null) => {
      if (next?.lat === place?.lat && next?.lon === place?.lon) return;
      const isFirst = !place;
      place = next;
      if (!size.width) return;
      if (!next) glideTo(world(size, region)); else if (isFirst) glideTo(first(next)); else request();
    },
    zoom: (by: number) => {
      const now = glide?.to ?? view, wanted = Math.max(world(size, region).scale, now.scale * by);
      // No last step that is hardly visible
      const scale = wanted > most() / 1.3 ? most() : wanted;
      if (scale <= world(size, region).scale * 1.2) return glideTo(world(size, region));
      // Around the pin if it is visible, that is what somebody wants to see better
      const at = place && toScreen(project(place), now, size), middle = { x: size.width / 2, y: size.height / 2 };
      const visible = at && at.x > 0 && at.y > 0 && at.x < size.width && at.y < size.height;
      glideTo(zoomAt(now, scale, visible ? at : middle, size, region));
    },
  };
};
