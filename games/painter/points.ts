/** Ratings become points. No state, so that a simulation can use it too. */
import { ROUND_POINTS, type PlayerId } from '../../frame/game';

export const MOST_RATING = 10;
/** Painter, then who has rated */
export type Ratings = Record<PlayerId, Record<PlayerId, number>>;

/** So many steps better than the others: 88 points. Nobody can push a picture further than MOST. */
const STEP = 3, MOST = 5;

/** What everybody understands: the average of the others. Their own number does not count. */
export function average(ratings: Ratings, painter: PlayerId): number | null {
  const all = Object.entries(ratings[painter] ?? {}).filter(([who]) => who !== painter).map(([, n]) => n);
  return all.length ? all.reduce((a, b) => a + b, 0) / all.length : null;
}

/**
 * What counts is how a picture does compared with what the same person has given to the others.
 * Whoever gives everybody the same has no opinion, and changes nothing for anybody.
 */
export function award(painters: readonly PlayerId[], ratings: Ratings): Record<PlayerId, number> {
  const opinions = new Map<PlayerId, number[]>(painters.map((p) => [p, []]));
  const raters = new Set(painters.flatMap((p) => Object.keys(ratings[p] ?? {})));
  for (const rater of raters) {
    const given = painters.filter((p) => p !== rater && rater in (ratings[p] ?? {})).map((p) => [p, ratings[p]![rater]!] as const);
    const sum = given.reduce((a, [, n]) => a + n, 0);
    if (given.length < 2) continue;
    const better = given.map(([p, n]) => [p, n - (sum - n) / (given.length - 1)] as const);
    const widest = Math.max(...better.map(([, d]) => Math.abs(d)));
    if (widest < 1e-9) continue;
    const scale = Math.min(1, MOST / widest);
    for (const [p, d] of better) opinions.get(p)!.push(d * scale);
  }
  return Object.fromEntries(painters.map((p) => {
    const all = opinions.get(p)!, mean = all.length ? all.reduce((a, b) => a + b, 0) / all.length : 0;
    return [p, Math.round((ROUND_POINTS / 2) * (1 + Math.tanh(mean / STEP)))];
  }));
}
