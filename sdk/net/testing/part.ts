import { expect, test, vi } from 'vitest';
import { evening } from './evening';

/** EVENINGS=20000 for more, SEED=5 for a single one */
const SEED = Number(process.env.SEED) || 0, MOST = Number(process.env.EVENINGS) || 2000, PARTS = 4;

/** Every fourth of all evenings, so that four files share them */
export function evenings(part: number): void {
  test('whatever happens in an evening: one computes, and nobody loses anything', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined); // some pages cannot load a state, on purpose
    const failed: string[] = [];
    let pages = 0, sent = 0, count = 0;
    for (let seed = SEED || part; seed <= (SEED || MOST) && failed.length < 3; seed += PARTS) {
      count++;
      try { const told = evening(seed); pages += told.pages; sent += told.sent; } catch (e) { failed.push(SEED ? (e as Error).stack! : (e as Error).message); }
    }
    expect(failed).toEqual([]);
    // It was about something
    if (!SEED) expect(Math.min(pages, sent) / count).toBeGreaterThan(0.5);
  }, 600_000);
}
