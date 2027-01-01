/**
 * The back gesture never leaves the page by mistake. The page has two entries of its own in the history on top of the one it was
 * opened with. Going back lands on the one below, and from there the page goes up again and offers the way out. It takes two, because
 * the browser goes back at once and the page only hears of it when it has time: with one, whoever went back twice meanwhile was gone.
 * If a game has entries of its own they lie on top, so the browser goes back in the game first.
 */
import { useLayoutEffect, useRef } from 'preact/hooks';

/** The entry the page is usually on. 0 is the one it was opened with. */
const TOP = 2;
/** undefined: no entry of this page. They keep it when the page is loaded again. */
const entry = (): number | undefined => { const at = (history.state as { couch?: unknown } | null)?.couch; return typeof at === 'number' ? at : undefined; };
/** wanted: what the entries should say */
let wanted = '';
/** Where the page is as far as it knows. Loaded again below, it makes its entries anew. */
let level = TOP;
/** The last move was somebody going back, and not the page going up again */
let gesture = false;
/** On the way up. A second time would take away the next gesture. */
let rising = false;
/** How many want to know about it. With nobody the next time back leaves the page. */
let guards = 0;

const rise = (): void => { rising = true; history.go(TOP - level); };

/** What the page calls itself from now on. Below, the upper entry is told as soon as the page is there. */
export function setAddress(hash: string): void {
  wanted = `${location.origin}${location.pathname}${location.search}${hash}`;
  if (level === TOP) history.replaceState(history.state, '', wanted);
}
/** Only the back gesture has moved between the entries of this page. Otherwise somebody has opened a code, maybe the same one again. */
export const isOurs = (): boolean => entry() !== undefined;
// Tests read files without a page around them
if (typeof window !== 'undefined') window.addEventListener('popstate', () => {
  const now = entry() ?? TOP;
  gesture = now < level;
  level = now;
  rising = false;
  // The lower ones as well: loaded again there, the page would go into a round that somebody has left
  if (isOurs() && wanted && location.href !== wanted) history.replaceState(history.state, '', wanted);
  if (level === TOP) return;
  if (guards) rise(); else if (level) history.go(-level);
});

/** After somebody has tapped: a browser skips entries that a page has made on its own */
export function guardBack(): void {
  if (entry() === TOP) return;
  if (level < TOP) { if (!rising) rise(); return; }
  history.replaceState({ couch: 0 }, '');
  for (let at = 1; at <= TOP; at++) history.pushState({ couch: at }, '');
}

/** on: while a game is there. Otherwise the first time back does nothing, and the next one leaves. */
export function useBack(on: boolean, back: () => void): void {
  const now = useRef(back);
  now.current = back;
  // Before the next page is seen: otherwise nobody listens for a moment
  useLayoutEffect(() => {
    if (!on) return;
    guards++;
    guardBack();
    const popped = (): void => { if (gesture) now.current(); };
    window.addEventListener('popstate', popped);
    return () => { guards--; window.removeEventListener('popstate', popped); };
  }, [on]);
}
