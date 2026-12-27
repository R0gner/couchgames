/** The whole screen for the controller, and lying on its side, as soon as somebody has touched it. Where a browser cannot do that nothing happens. */
import type { RefObject } from 'preact';
import { useEffect } from 'preact/hooks';

type Turning = ScreenOrientation & { lock?(to: 'landscape'): Promise<void> };

export function useFullOnTouch(within: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const root = document.documentElement, page = within.current!;
    let mine = false, over = false;
    const lie = (): void => { (screen.orientation as Turning | undefined)?.lock?.('landscape').catch(() => { /* not on this device */ }); };
    // Only the first time: whoever leaves the full screen wants that. After the phone was locked frame/client/full.ts brings it back.
    const ask = (): void => {
      page.removeEventListener('pointerup', ask);
      if (document.fullscreenElement) { lie(); return; }
      if (!root.requestFullscreen) return;
      root.requestFullscreen({ navigationUI: 'hide' }).then(() => { if (over) { void document.exitFullscreen(); return; } mine = true; lie(); }, () => { /* not allowed */ });
    };
    page.addEventListener('pointerup', ask);
    return () => {
      over = true;
      page.removeEventListener('pointerup', ask);
      try { screen.orientation?.unlock?.(); } catch { /* was never locked */ }
      if (mine && document.fullscreenElement) document.exitFullscreen().catch(() => { /* is over already */ });
    };
  }, []);
}
