import { useEffect, useState } from 'preact/hooks';

interface Lock { release(): Promise<void>; addEventListener(type: 'release', done: () => void): void }
interface WakeLock { request(kind: 'screen'): Promise<Lock> }

const AGAIN_MS = 15_000;

/**
 * Keeps the screen on as long as this is on the page, where the browser can do that. The browser takes the lock away whenever
 * the page is hidden or the battery is low, so it is asked for again and again. Says whether the browser refuses at the moment.
 */
export function useAwake(on: boolean): boolean {
  const [refused, setRefused] = useState(false);
  useEffect(() => {
    const wake = (navigator as unknown as { wakeLock?: WakeLock }).wakeLock;
    if (!on || !wake) return;
    let lock: Lock | null = null, asking = false, over = false;
    const ask = (): void => {
      if (over || lock || asking || document.visibilityState !== 'visible') return;
      asking = true;
      wake.request('screen').then((got) => {
        asking = false;
        if (over) { void got.release(); return; }
        lock = got;
        const since = Date.now();
        setRefused(false);
        got.addEventListener('release', () => {
          lock = null;
          // Taken away right after it was given: the timer asks again, not a loop
          if (Date.now() - since > 1000) ask();
        });
      }, () => {
        asking = false;
        // Hidden in the meantime is no reason to worry
        if (!over && document.visibilityState === 'visible') setRefused(true);
      });
    };
    ask();
    // Once the charger is plugged in it works, without anybody touching the page
    const timer = window.setInterval(ask, AGAIN_MS);
    const events = ['visibilitychange', 'fullscreenchange', 'click'] as const;
    events.forEach((e) => document.addEventListener(e, ask));
    return () => {
      over = true;
      window.clearInterval(timer);
      events.forEach((e) => document.removeEventListener(e, ask));
      void lock?.release();
      setRefused(false);
    };
  }, [on]);
  return refused;
}
