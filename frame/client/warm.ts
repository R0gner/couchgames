/** While people sit in the lobby it fetches the small files that the pages of our games begin with, so that a game is there soon after the tap. */
import { useEffect } from 'preact/hooks';
import { elsewhere } from '../../lobby/list';

const done = new Set<string>();

async function warm(game: string): Promise<void> {
  const page = await fetch(`/games/${game}/`).then((r) => r.text());
  const files = Array.from(new DOMParser().parseFromString(page, 'text/html').querySelectorAll('script[src], link[href^="/assets/"]'), (e) => e.getAttribute('src') ?? e.getAttribute('href')!);
  // They are kept for ever by their names, most of them are there already
  await Promise.all(files.map((file) => fetch(file).then((r) => r.arrayBuffer())));
}

/** games: joined with commas, those that are played in a frame */
export function useWarm(games: string): void {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      for (const game of games.split(',').filter((g) => g && !done.has(g) && !elsewhere.includes(g))) {
        done.add(game);
        warm(game).catch(() => done.delete(game));
      }
    }, 500);
    return () => window.clearTimeout(timer);
  }, [games]);
}
