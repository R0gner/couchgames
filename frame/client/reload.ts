import { BUILD } from './line';

/**
 * A page older than the server loads itself again, but only once for each version. The new server is there some seconds before
 * the new pages are, so it waits for them: otherwise it would get the old one again.
 */
export function reloadFor(build: string | undefined): boolean {
  try {
    const key = `${BUILD}-${build ?? ''}`;
    if (sessionStorage.getItem('couch.reloaded') === key) return false;
    sessionStorage.setItem('couch.reloaded', key);
  } catch { return false; }
  const until = Date.now() + 40_000;
  const look = async (): Promise<void> => {
    const there = await fetch('/version.json', { cache: 'no-store' }).then((r) => r.json() as Promise<{ build: string }>).then((v) => v.build !== BUILD, () => false);
    // index.html is replaced last, right after version.json
    window.setTimeout(() => { if (there || Date.now() > until) location.reload(); else void look(); }, 1000);
  };
  void look();
  return true;
}
