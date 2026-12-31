/** Tells the server that somebody plays. What is pressed in the frame of a game it does not hear, and then a new version would come in the middle of it. */
import { useEffect, useRef } from 'preact/hooks';
import { watchPads } from '../../lobby/client/library/pads';
import type { ClientMessage } from '../protocol';

/** Not more often than that, however much is pressed */
const TELL_MS = 60_000, LOOK_MS = 1000;

/**
 * Controllers are seen here as well as in the frame. For keys, the mouse and fingers there is what the browser says about the last
 * seconds: whoever does something in a frame has done it for the page around it as well. What comes back is for everything else.
 */
export function useActing(send: (m: ClientMessage) => void): () => void {
  const acted = useRef(false), latest = useRef(send);
  latest.current = send;
  useEffect(() => {
    let told = -Infinity;
    // A stick that is held, or does not come back to the middle, is nobody who plays
    const stop = watchPads(({ held }) => { if (!held) acted.current = true; });
    const timer = window.setInterval(() => {
      const { userActivation } = navigator as { userActivation?: { isActive: boolean } }, now = performance.now();
      if (userActivation?.isActive) acted.current = true;
      if (!acted.current || now - told < TELL_MS) return;
      acted.current = false;
      told = now;
      latest.current({ t: 'acted' });
    }, LOOK_MS);
    return () => { stop(); window.clearInterval(timer); };
  }, []);
  return () => { acted.current = true; };
}
