/**
 * For a page on which everybody chooses something for themselves, and only for that (docs/controls.md): there the button to begin is held on
 * a controller and on a keyboard, not just pressed, because it takes their choice away from the others. Nothing of the lobby and the quiz
 * games is such a page, they use go.tsx. Only a new press counts, one that goes on repeating is an old one. A tap or a click is enough, but not right after the
 * button has appeared or moved. Hold is pure, everything else here is the one way to do it on a page. The same times as in the other games (#62).
 */
import type { ComponentChildren, JSX } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { text } from '../texts/index';
import { Button } from './parts';
import './hold.css';

/** Milliseconds: how long it is held, and how long a finger has to wait for a button that has just come */
export const HOLD = 600, SETTLE = 500;
/** One picture counts at most this many of them, so a page that hangs begins nothing */
const FRAME = 50;

/** One press of one button. A new press is a new one of these. */
export class Hold {
  private ms = 0;
  /** With every picture. short: it was let go too early. */
  step(down: boolean, ms: number): 'on' | 'short' | 'done' {
    if (!down) return 'short';
    this.ms += Math.min(FRAME, Math.max(0, ms));
    return this.ms >= HOLD ? 'done' : 'on';
  }
  get share(): number { return Math.min(1, this.ms / HOLD); }
}

const fill = (button: Element | null, share: number): void => { button?.querySelector<HTMLElement>('.hold-bar')?.style.setProperty('transform', `scaleX(${share.toFixed(3)})`); };
/** After a short press: the bar falls back and the key with its word moves, that is what was wanted */
function nudge(button: Element | null): void {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  button?.querySelector('.hold-bar')?.animate?.([{ transform: 'scaleX(.3)' }, { transform: 'scaleX(0)' }], { duration: 350, easing: 'ease-out' });
  button?.querySelector('.hold-key')?.animate?.([0, -4, 4, -2, 0].map((x) => ({ transform: `translateX(${x}px)` })), 350);
}

/** Follows one press at a time. button: where the bar is. of: what would begin, in words. As soon as that is something else the press counts for nothing any more. */
export function useHold(button: () => Element | null, of: string, done: () => void): (isDown: () => boolean) => void {
  const latest = useRef(done), now = useRef<{ of: string; isDown(): boolean; stop(): void } | null>(null);
  latest.current = done;
  useLayoutEffect(() => { if (now.current && now.current.of !== of) now.current.stop(); });
  useEffect(() => () => now.current?.stop(), []);
  return (isDown) => {
    if (now.current?.isDown()) return;
    now.current?.stop();
    const hold = new Hold();
    let frame = 0, last = performance.now();
    const stop = (): void => { window.cancelAnimationFrame(frame); fill(button(), 0); now.current = null; };
    const look = (at: number): void => {
      const state = hold.step(isDown(), at - last);
      last = at;
      if (state === 'on') { fill(button(), hold.share); frame = window.requestAnimationFrame(look); return; }
      stop();
      if (state === 'done') latest.current(); else nudge(button());
    };
    now.current = { of, isDown, stop };
    frame = window.requestAnimationFrame(look);
  };
}

/** Whether a key is still down after its keydown. Nobody sees it go up any more once the page has lost the keyboard. */
export function keyDown(code: string): () => boolean {
  let down = true;
  const up = (e: Event): void => {
    if (e.type === 'keyup' && (e as KeyboardEvent).code !== code) return;
    down = false;
    window.removeEventListener('keyup', up, true); window.removeEventListener('blur', up);
  };
  window.addEventListener('keyup', up, true); window.addEventListener('blur', up);
  return () => down;
}

/** Where a button stands on its page. Being pressed moves nothing. */
function placeOf(e: HTMLElement | null): string {
  let x = 0, y = 0;
  for (let at: Element | null = e; at instanceof HTMLElement; at = at.offsetParent) { x += at.offsetLeft; y += at.offsetTop; }
  return e ? `${Math.round(x)} ${Math.round(y)}` : '';
}
/** Whether a button has been where it is for half a second. page: what it belongs to, in words: with another page it has to wait again. */
export function useSettled(button: () => HTMLElement | null, page = ''): boolean {
  const [settled, setSettled] = useState(''), [where, setWhere] = useState('');
  useLayoutEffect(() => { const place = placeOf(button()), is = place && `${page} ${place}`; if (is !== where) setWhere(is); });
  useEffect(() => {
    if (!where) return undefined;
    const timer = window.setTimeout(() => setSettled(where), SETTLE);
    return () => window.clearTimeout(timer);
  }, [where]);
  return !!where && settled === where;
}

/** Belongs into every button that is held, before everything else */
export const HoldBar = () => <i class="hold-bar" aria-hidden="true" />;
/** The key and the word that belongs to it. children: the key. */
export const HoldKey = ({ children }: { children: ComponentChildren }) => <span class="hold-key" aria-hidden="true">{children}<em>{text.hold}</em></span>;

const KEYS = ['Enter', 'NumpadEnter', 'Space'];
/** A large button that begins something for everybody while others may still be choosing, on a page whose buttons the browser itself presses. What the keyboard has to do stands on it while it is chosen with the keyboard. */
export function ForAll({ children, class: cls = '', disabled, onBegin, ...rest }: { onBegin(): void } & Omit<JSX.IntrinsicElements['button'], 'class' | 'onClick' | 'ref'> & { class?: string }) {
  const at = useRef<HTMLSpanElement>(null), button = (): HTMLElement | null => at.current?.closest('button') ?? null;
  const settled = useSettled(button), hold = useHold(button, String(!disabled), onBegin);
  return (
    <Button {...rest} class={`holds ${cls}`} disabled={!!disabled} aria-disabled={settled ? undefined : true} onClick={() => { if (settled) onBegin(); }}
      onKeyDown={(e) => {
        if (!KEYS.includes(e.code) || e.ctrlKey || e.altKey || e.metaKey) return;
        // Otherwise the browser presses it at once
        e.preventDefault();
        if (e.repeat) return;
        const down = keyDown(e.code), own = e.currentTarget;
        hold(() => down() && document.activeElement === own);
      }}
      onKeyUp={(e) => { if (KEYS.includes(e.code)) e.preventDefault(); }}>
      <HoldBar /><span ref={at}>{children}</span><HoldKey><kbd>{text.enterKey}</kbd></HoldKey>
    </Button>
  );
}
