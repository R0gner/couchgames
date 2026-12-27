/**
 * The back gesture never leaves the page by mistake. The page has an entry of its own in the history on top of the one it was
 * opened with. Going back lands on the lower one, and from there the page goes forward again and offers the way out. If a game
 * has entries of its own they lie on top, so the browser goes back in the game first.
 */
import { useEffect, useRef } from 'preact/hooks';

const marked = (): boolean => !!(history.state as { couch?: boolean } | null)?.couch;
let address = '', below = false;

/** After somebody has tapped: a browser skips entries that a page has made on its own */
export function guardBack(): void {
  if (marked()) return;
  address = location.href;
  if (below) history.forward(); else history.pushState({ couch: true }, '');
}

/** on: while a game is there. Otherwise the first time back does nothing, and the next one leaves. */
export function useBack(on: boolean, back: () => void): void {
  const now = useRef(back);
  now.current = back;
  useEffect(() => {
    if (on) guardBack();
    const popped = (): void => {
      below = !marked();
      // Another address: somebody has opened another code
      if (!below || !on || (address && location.href !== address)) return;
      history.forward();
      now.current();
    };
    window.addEventListener('popstate', popped);
    return () => window.removeEventListener('popstate', popped);
  }, [on]);
}
