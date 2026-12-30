/** Does everything that belongs to a time come from all times? With all questions there are. SHARES=1 prints the tables. */
import { expect, test } from 'vitest';
import type { Context } from '../../frame/game';
import { number, word, year } from './questions/examples';
import { newest, questions } from './questions/index';
import { LENGTHS, PLAN, pick, sortOf, type Sort } from './pick';
import { makersFor } from './rules';
import { PERIODS, decadeOf, eraOf, periodOf, spreading } from './shares';
import type { Question } from './types';

function context(): Context & { seen: Set<string> } {
  let seed = 11;
  const seen = new Set<string>();
  return {
    language: 'de',
    now: Date.UTC(2026, 11, 26), random: () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, host: 'p0', seen,
    use: (id) => { seen.delete(id); seen.add(id); }, players: [],
  };
}

interface Shares { timed: number; periods: number[]; /** Decades that came again although another one of their period had something new */ again: number }
/** Everybody plays for the first time, or the same group several games in a row */
function play(games: number, inRow: number, sorts?: Sort[]): Shares {
  const ctx = context(), sum: Shares = { timed: 0, periods: PERIODS.map(() => 0), again: 0 };
  for (let game = 0; game < games; game++) {
    if (game % inRow === 0) ctx.seen.clear();
    const game15 = pick(ctx, 15, makersFor(ctx), questions, sorts && new Set(sorts)), used = new Set(game15.map((q) => q.id));
    const timed = game15.filter((q) => eraOf(q) !== undefined), decades = new Set(timed.map((q) => decadeOf(eraOf(q)!)));
    // What is left once the game is chosen was there all the time
    const left = questions.filter((q) => eraOf(q) !== undefined && !ctx.seen.has(q.id) && !used.has(q.id) && !decades.has(decadeOf(eraOf(q)!)));
    timed.forEach((q, n) => {
      sum.timed++;
      sum.periods[periodOf(eraOf(q)!)]!++;
      const same = timed.some((o, m) => m < n && o.kind === q.kind && decadeOf(eraOf(o)!) === decadeOf(eraOf(q)!));
      if (same && left.some((o) => o.kind === q.kind && periodOf(eraOf(o)!) === periodOf(eraOf(q)!))) sum.again++;
    });
    for (const q of game15) ctx.use(q.id);
  }
  return { timed: sum.timed / games, periods: sum.periods.map((p) => p / sum.timed), again: sum.again };
}

const GAMES = process.env.SHARES ? 1000 : 250;
const print = (what: string, s: Shares): void => {
  if (process.env.SHARES) console.log([what, s.timed.toFixed(1), ...s.periods.map((p) => `${(100 * p).toFixed(1)} %`), s.again].join(' | '));
};

test.each([1, 5])('all times come evenly, and no decade again while there is another one, %i in a row', (inRow) => {
  const s = play(GAMES, inRow);
  print(`all kinds, ${inRow} in a row`, s);
  expect(s.timed).toBeGreaterThan(4);
  for (const p of s.periods) expect(p).toBeGreaterThan(0.12);
  for (const p of s.periods) expect(p).toBeLessThan(0.22);
  expect(s.again).toBe(0);
});

/** Only a few kinds: evenly in the first game, and with years among them later as well. There are few new numbers since 2010, and only 23 ages, none before 1950. */
const FEW: Sort[][] = [['year'], ['word'], ['number'], ['year', 'word'], ['year', 'number'], ['number', 'word'], ['age', 'year'], ['year', 'photo', 'town', 'riddle'], ['age']];
test.each(FEW.map((sorts) => [sorts.join(', '), sorts] as const))('only %s', (name, sorts) => {
  for (const inRow of [1, 5]) {
    const s = play(process.env.SHARES ? GAMES : 100, inRow, sorts.slice());
    print(`${name}, ${inRow} in a row`, s);
    expect(s.again).toBe(0);
    if (name === 'age' || (inRow > 1 && !sorts.includes('year'))) continue;
    for (const p of s.periods) expect(p).toBeGreaterThan(0.1);
    for (const p of s.periods) expect(p).toBeLessThan(0.24);
  }
});

const years = (...list: number[]): Question[] => list.map((y) => ({ ...year, id: `y${y}`, year: y }));

test('one of each period, then another decade, and something seen only when nothing is new', () => {
  const ctx = context(), next = spreading(ctx);
  let pile = years(1955, 1956, 1957, 1961, 1890, 1920, 1975, 1995, 2015);
  ctx.use('y1955');
  const take = (): number => { const q = next(pile)!; pile = pile.filter((o) => o !== q); return eraOf(q)!; };
  const first = Array.from({ length: 6 }, take);
  expect(first.map(periodOf).sort()).toEqual([0, 1, 2, 3, 4, 5]);
  const second = [first[first.findIndex((y) => periodOf(y) === 2)]!, take()];
  expect(second.map(decadeOf).sort()).toEqual([195, 196]);
  expect([1956, 1957]).toContain(take());
  expect(take()).toBe(1955);
  expect(next([])).toBeUndefined();
});

test('timeless ones come as often as there are among those that are new', () => {
  const ctx = context(), pile = years(1890, 1955, 1995).concat({ ...number, id: 'always' });
  const got = Array.from({ length: 1000 }, () => eraOf(spreading(ctx)(pile)!)).filter((e) => e === undefined).length;
  expect(Math.abs(got / 1000 - 0.25)).toBeLessThan(0.05);
});

test('the newest ones only come first among those of the same time', () => {
  expect(newest.size).toBeGreaterThan(0);
  const pool = years(...Array.from({ length: 15 }, (_, i) => 1995 + i), 1890, 1920, 1956, 1975, 2015);
  expect(new Set(pick(context(), 6, {}, pool).map((q) => periodOf(eraOf(q)!))).size).toBe(6);
});

test('only the kinds that were chosen come, and with few of them the rules give way', () => {
  const ctx = context(), makers = makersFor(ctx), all = ([...new Set(questions.map(sortOf)), 'draw', 'seconds', 'amount'] as Sort[]).filter((sort) => PLAN[sort].on);
  const game = (count: number, ...sorts: Sort[]) => pick(ctx, count, makers, questions, new Set(sorts));
  for (const count of LENGTHS) for (const sort of all) {
    const got = game(count, sort), there = questions.filter((q) => sortOf(q) === sort);
    // A small kind gives a shorter game: never the same thing twice, whatever is asked about it
    const things = there.length ? new Set(there.map((q) => ('about' in q && q.about) || (q.kind === 'country' ? q.country : q.id))).size : count;
    expect(got, sort).toHaveLength(Math.min(count, things));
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
