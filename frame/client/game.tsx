import { useEffect, useState } from 'preact/hooks';
import { entries, type GameViews } from '../../games/views';

/** The views of a game, loaded once they are needed. Tries again, the network may be gone for a moment. */
export function useGame(id: string | null): GameViews | null {
  const [views, setViews] = useState<{ id: string; views: GameViews } | null>(null);
  useEffect(() => {
    const entry = entries.find((e) => e.id === id);
    if (!entry?.load) return;
    let gone = false;
    const load = entry.load;
    const go = (): void => { load().then((v) => { if (!gone) setViews({ id: entry.id, views: v }); }, () => { if (!gone) window.setTimeout(go, 1500); }); };
    go();
    return () => { gone = true; };
  }, [id]);
  return views && views.id === id ? views.views : null;
}
