/**
 * The back gesture never leaves the page by mistake. The page has an entry of its own in the history on top of the one it was
 * opened with. Going back lands on the lower one, and from there the page goes forward again and offers the way out. If a game
 * has entries of its own they lie on top, so the browser goes back in the game first.
 */
import { useEffect, useRef } from 'preact/hooks';

/** true: the upper one of the two entries, false: the lower one. Anything else is no entry of this page. They keep it when the page is loaded again. */
const entry = (): boolean | undefined => (history.state as { couch?: boolean } | null)?.couch;
/** wanted: what the upper one should say */
let wanted = '', below = false;

/** What the page calls itself from now on. Below, on the way forward again, the upper entry is told as soon as it is there. */
export function setAddress(hash: string): void {
  wanted = `${location.origin}${location.pathname}${location.search}${hash}`;
  if (!below) history.replaceState(history.state, '', wanted);
}
/** Only the back gesture has moved between the two entries of this page. Otherwise somebody has opened a code, maybe the same one again. */
export const isOurs = (): boolean => entry() !== undefined;
// Tests read files without a page around them
if (typeof window !== 'undefined') window.addEventListener('popstate', () => {
  below = entry() === false;
  // The lower one as well: loaded again there, the page would go into a round that somebody has left
  if (isOurs() && wanted && location.href !== wanted) history.replaceState(history.state, '', wanted);
});

/** After somebody has tapped: a browser skips entries that a page has made on its own */
export function guardBack(): void {
  if (entry()) return;
  if (below) { history.forward(); return; }
  history.replaceState({ couch: false }, '');
  history.pushState({ couch: true }, '');
}

/** on: while a game is there. Otherwise the first time back does nothing, and the next one leaves. */
export function useBack(on: boolean, back: () => void): void {
  const now = useRef(back);
  now.current = back;
  useEffect(() => {
    if (on) guardBack();
    const popped = (): void => {
      if (!below || !on) return;
      history.forward();
      now.current();
    };
    window.addEventListener('popstate', popped);
    return () => window.removeEventListener('popstate', popped);
  }, [on]);
}
