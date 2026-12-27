/** Full screen belongs to the lobby. A device that was locked has lost it, and only a touch may bring it back, also one in the game. */
import { useEffect } from 'preact/hooks';

/** So shortly after the page was hidden, or before: the device has taken it away, and nobody has pressed Escape */
const NEAR_MS = 1500;

export function useFullScreen(): void {
  useEffect(() => {
    let was = !!document.fullscreenElement, lost = -Infinity, turned = -Infinity, wanted = false;
    const near = (): void => { if (Math.abs(lost - turned) < NEAR_MS) wanted = true; };
    const changed = (): void => {
      const full = !!document.fullscreenElement;
      if (was && !full) { lost = Date.now(); if (document.visibilityState === 'hidden') wanted = true; else near(); }
      if (full) wanted = false;
      was = full;
    };
    const turn = (): void => { turned = Date.now(); near(); };
    const ask = (): void => {
      // Touches in the frame do not arrive here, but they count for this page as well
      const touched = (navigator as unknown as { userActivation?: { isActive: boolean } }).userActivation?.isActive;
      if (!wanted || !touched || document.visibilityState !== 'visible') return;
      wanted = false;
      document.documentElement.requestFullscreen().catch(() => { /* not allowed */ });
    };
    const timer = window.setInterval(ask, 500);
    document.addEventListener('fullscreenchange', changed);
    document.addEventListener('visibilitychange', turn);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('fullscreenchange', changed);
      document.removeEventListener('visibilitychange', turn);
    };
  }, []);
}
