/** Does everybody get their share? With all questions there are. SHARES=1 prints the tables. */
import { expect, test } from 'vitest';
import type { Context } from '../../frame/game';
import { FIGURES } from '../../frame/look';
import { number, word, year } from './questions/examples';
import { newest, questions } from './questions/index';
import { LENGTHS, pick, sortOf, type Sort } from './pick';
import { makersFor } from './rules';
import { PERIODS, eraOf, periodOf, sharing, timeOf } from './shares';
import type { Question } from './types';

const NOW = Date.UTC(2026, 11, 26), TODAY = 2026;
function context(born: (number | undefined)[]): Context {
  let seed = 11;
  const seen = new Set<string>();
  return {
    now: NOW, random: () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, host: 'p0', seen,
    use: (id) => { seen.delete(id); seen.add(id); },
    players: born.map((_, i) => ({ id: `p${i}`, name: `P${i}`, color: i, look: FIGURES[i]!, here: true })),
    born: new Map(born.flatMap((b, i) => (b === undefined ? [] : [[`p${i}`, b] as const]))),
  };
}
const inTime = (born: number, era: number): boolean => { const t = timeOf(born, TODAY); return era >= t.from && era <= t.to; };

interface Shares { timed: number; longAgo: number; periods: number[]; each: number[]; /** Games in which somebody had two more than somebody else */ unfair: number }
/** Everybody plays for the first time, or the same group evening after evening */
function play(born: (number | undefined)[], games: number, again = 1): Shares {
  const known = born.filter((b): b is number => b !== undefined), first = Math.min(...known);
  const sum: Shares = { timed: 0, longAgo: 0, periods: PERIODS.map(() => 0), each: born.map(() => 0), unfair: 0 };
  const ctx = context(born);
  for (let game = 0; game < games; game++) {
    if (game % again === 0) (ctx.seen as Set<string>).clear();
    const eras = pick(ctx, 15, makersFor(ctx)).map((q) => { ctx.use(q.id); return eraOf(q); }).filter((e): e is number => e !== undefined);
    sum.timed += eras.length / games;
    sum.longAgo += eras.filter((e) => known.length && e < first).length / games;
    for (const e of eras) sum.periods[periodOf(e)]! += 1 / games;
    const each = born.map((b) => (b === undefined ? 0 : eras.filter((e) => inTime(b, e)).length));
    each.forEach((n, i) => { sum.each[i]! += n / games; });
    if (known.length === born.length && Math.max(...each) - Math.min(...each) > 1) sum.unfair += 1 / games;
  }
  return sum;
}

const GROUPS: Record<string, (number | undefined)[]> = {
  'four with 45 years between them': [1945, 1960, 1975, 1990],
  'four of the same age, old': [1948, 1949, 1951, 1953],
  'four of the same age, young': [1995, 1996, 1998, 2000],
  'two people': [1950, 1985],
  'eight people': [1940, 1948, 1957, 1965, 1974, 1983, 1992, 2001],
  'one of four has not said it': [1950, 1970, 1990, undefined],
  'nobody has said it': [undefined, undefined, undefined, undefined],
};

test.each(Object.entries(GROUPS))('%s: everybody gets their share', (name, born) => {
  const games = process.env.SHARES ? 1000 : 250, s = play(born, games), evening = play(born, games, 5), known = born.filter((b) => b !== undefined);
  if (process.env.SHARES) {
    const row = (what: string, x: Shares) => console.log([name, what, x.timed.toFixed(1), `${Math.round((100 * x.longAgo) / x.timed)} %`, x.periods.map((p) => `${Math.round((100 * p) / x.timed)} %`).join(' '), x.each.map((e) => e.toFixed(1)).join(' '), `${(100 * x.unfair).toFixed(1)} %`].join(' | '));
    row('1 game', s);
    row('5 games', evening);
  }
  if (known.length) {
    expect(evening.longAgo / evening.timed).toBeGreaterThan(0.12);
    expect(s.longAgo / s.timed).toBeGreaterThan(0.15);
    expect(s.longAgo / s.timed).toBeLessThan(0.35);
    const each = s.each.filter((_, i) => born[i] !== undefined);
    expect(Math.min(...each)).toBeGreaterThan(0.5);
    expect(Math.max(...each) - Math.min(...each)).toBeLessThan(0.8);
    // Only when there was nothing left from the time of somebody, among eight people
    expect(s.unfair).toBeLessThan(0.1);
    return;
  }
  for (const p of s.periods) expect(p / s.timed).toBeGreaterThan(0.08);
  for (const p of s.periods) expect(p / s.timed).toBeLessThan(0.27);
});

const years = (...list: number[]): Question[] => list.map((y) => ({ ...year, id: `y${y}`, year: y }));

test('something new from the nearest time comes before something seen, and what is timeless before both', () => {
  // Nothing from long ago is due yet with this chance
  const ctx = { ...context([1990]), random: () => 0.99 }, next = (pile: Question[]) => sharing(ctx)(pile)!.id;
  ctx.use('y2000');
  const pile = years(2000, 1950, 1890, 1985);
  expect(next(pile)).toBe('y1985');
  expect(next(pile.concat({ ...number, id: 'always' }))).toBe('always');
  expect(next(years(2000))).toBe('y2000');
  // And now it is
  expect(['y1950', 'y1890', 'y1985']).toContain(sharing({ ...ctx, random: () => 0 })(pile.concat(years(2005)))!.id);
});

test('the newest ones only come first among those of the same time', () => {
  expect(newest.size).toBeGreaterThan(0);
  const ctx = context([1950]), pool = years(...Array.from({ length: 25 }, (_, i) => 1995 + i), 1956, 1960, 1965, 1970, 1975, 1980);
  const eras = pick(ctx, 4, {}, pool).map((q) => eraOf(q)!);
  expect(eras.filter((e) => inTime(1950, e)).length).toBeGreaterThanOrEqual(3);
});

test('somebody very small or very old at the table keeps nobody from getting their share', () => {
  for (const born of [[2024, 1960], [1900, 2000], [2026], [1900]]) {
    const s = play(born, 100);
    expect(s.timed, String(born)).toBeGreaterThan(3);
    expect(s.each[born.length - 1], String(born)).toBeGreaterThan(born[born.length - 1]! > 2020 ? -1 : 0.5);
  }
});

test('only the kinds that were chosen come, and with few of them the rules give way', () => {
  const ctx = context([1950, 1980]), makers = makersFor(ctx), all = [...new Set(questions.map(sortOf)), 'draw', 'seconds', 'amount'] as Sort[];
  const game = (count: number, ...sorts: Sort[]) => pick(ctx, count, makers, questions, new Set(sorts));
  for (const count of LENGTHS) for (const sort of all) {
    const got = game(count, sort);
    expect(got, sort).toHaveLength(count);
    expect(new Set(got.map(sortOf))).toEqual(new Set([sort]));
  }
  for (let i = 0; i < 100; i++) {
    const two = game(15, 'number', 'year');
    expect(two).toHaveLength(15);
    two.slice(1).forEach((q, n) => expect(q.kind).not.toBe(two[n]!.kind));
    // What is seldom otherwise comes more often, but less than the rest
    const drawn = game(15, 'number', 'draw').filter((q) => q.kind === 'draw').length;
    expect(drawn).toBeGreaterThan(1);
    expect(drawn).toBeLessThan(8);
    expect(game(15, 'year', 'draw', 'seconds', 'amount').length).toBe(15);
    expect(game(10, 'word', 'country').length).toBe(10);
  }
  // Nothing chosen is like everything
  expect(new Set(game(20).map((q) => q.kind)).size).toBeGreaterThan(5);
  expect(eraOf(word)).toBeUndefined();
});
