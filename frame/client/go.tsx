/**
 * The button with which it goes on for everybody: start, next, play again. One press is enough, but only a new one counts: never one
 * that is still down from the page before, and none right after the page has come or the button has moved. Where nobody has chosen
 * anything for themselves nothing is held, see docs/controls.md (#146).
 */
import type { JSX } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { SETTLE, useSettled } from './hold';
import { Button } from './parts';
import './go.css';

/** Milliseconds: a page that has come by itself, like the end of a round, takes no press before that. Everybody is still pressing something else. */
export const LATE = 800;

/** Whether `what` has been the same for so many milliseconds */
export function useWaited(ms: number, what = ''): boolean {
  const [is, setIs] = useState<string | null>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => setIs(what), ms);
    return () => window.clearTimeout(timer);
  }, [what, ms]);
  return is === what;
}

/** late: its page comes by itself. Until it counts it is pale, in the same place and size. */
export function Go({ late = false, class: cls = '', disabled, onGo, ...rest }: { late?: boolean; kind?: 'main' | 'second' | 'quiet'; class?: string; onGo(): void } & Omit<JSX.IntrinsicElements['button'], 'class' | 'onClick' | 'ref'>) {
  const at = useRef<HTMLSpanElement>(null), settled = useSettled(() => at.current?.closest('button') ?? null), waited = useWaited(late ? LATE : SETTLE, String(!!disabled)), { children, ...others } = rest;
  return (
    <Button {...others} class={`${late && !waited ? 'not-yet' : ''} ${cls}`} disabled={!!disabled} aria-disabled={settled && waited ? undefined : true} onClick={() => { if (settled && waited) onGo(); }}
      // The browser presses it again and again while Enter is down
      onKeyDown={(e) => { if (e.repeat && ['Enter', 'NumpadEnter', 'Space'].includes(e.code)) e.preventDefault(); }}>
      <span ref={at}>{children}</span>
    </Button>
  );
}
