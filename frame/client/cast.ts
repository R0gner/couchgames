/** What only a computer can do for the big screen. Both are missing where the browser does not know them. */
import { useEffect, useState } from 'preact/hooks';
import { allowSound } from './sound';

interface Request { start(): Promise<unknown>; getAvailability(): Promise<{ value: boolean; onchange: (() => void) | null }> }

/** Puts the picture on a TV in the same network. null: there is none. */
export function useCast(code: string | undefined): (() => void) | null {
  const [cast, setCast] = useState<(() => void) | null>(null);
  useEffect(() => {
    const Presentation = (window as unknown as { PresentationRequest?: new (urls: string[]) => Request }).PresentationRequest;
    if (!Presentation || !code || !window.isSecureContext) return;
    let over = false;
    try {
      const request = new Presentation([`${location.origin}${location.pathname}#tv-${code}`]);
      request.getAvailability().then((a) => {
        const show = (): void => { if (!over) setCast(a.value ? () => () => { request.start().catch(() => { /* changed their mind */ }); } : null); };
        a.onchange = show;
        show();
      }, () => { /* there is none */ });
    } catch { /* not possible here */ }
    return () => { over = true; };
  }, [code]);
  return cast;
}

/** null: it is full already, or cannot be. The button of a controller may not do it in every browser: then nothing happens. */
export function useFull(): (() => void) | null {
  const [full, setFull] = useState(() => !!document.fullscreenElement), root = document.documentElement;
  useEffect(() => {
    const changed = (): void => setFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', changed);
    return () => document.removeEventListener('fullscreenchange', changed);
  }, []);
  return full || !root.requestFullscreen ? null : () => { allowSound(); root.requestFullscreen().catch(() => { /* not allowed */ }); };
}
