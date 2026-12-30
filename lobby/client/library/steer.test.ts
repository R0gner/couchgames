import { describe, expect, test } from 'vitest';
import { moveOn } from './crew';
import type { Company } from './data';
import { find, keep, move, step, type Direction, type Plan, type Where } from './steer';
import { stateOf } from './trial/groups';
import { whoPressed } from './who';

const PLAN: Plan = { pages: [[['a', 'b', 'c'], ['d']], [['e', 'f']]], side: ['mode', 'go'], people: ['ada', 'ben', 'cem'] };
const at = (game: string): Where => ({ game, spot: { at: 'game' } });
const walk = (from: Where, ...to: Direction[]): Where => to.reduce((w, d) => move(PLAN, w, d), from);

describe('four directions', () => {
  test('through the rows, and on to the next page', () => {
    expect(walk(at('a'), 'right', 'right')).toEqual(at('c'));
    expect(walk(at('c'), 'down')).toEqual(at('d'));
    expect(walk(at('d'), 'down')).toEqual(at('e'));
    expect(walk(at('e'), 'up', 'up')).toEqual(at('a'));
    expect(walk(at('a'), 'left', 'up')).toEqual(at('a'));
  });
  test('to what is next to the games, and back to the same one', () => {
    const side = walk(at('c'), 'right');
    expect(side).toEqual({ game: 'c', spot: { at: 'side', what: 'mode' } });
    expect(walk(side, 'up', 'down')).toEqual({ game: 'c', spot: { at: 'side', what: 'go' } });
    expect(walk(side, 'left')).toEqual(at('c'));
    expect(move({ ...PLAN, side: [] }, at('c'), 'right')).toEqual(at('c'));
  });
  test('who plays is beside the settings, both above what belongs to the open game', () => {
    const plan: Plan = { ...PLAN, side: ['who', 'more', 'mode', 'go'] }, spot = (...to: Direction[]) => to.reduce((w, d) => move(plan, w, d), at('c')).spot;
    expect(spot('right', 'up')).toEqual({ at: 'side', what: 'more' });
    expect(spot('right', 'up', 'left')).toEqual({ at: 'side', what: 'who' });
    expect(spot('right', 'up', 'left', 'right')).toEqual({ at: 'side', what: 'more' });
    expect(spot('right', 'up', 'left', 'down')).toEqual({ at: 'side', what: 'mode' });
    expect(spot('right', 'up', 'left', 'left')).toEqual({ at: 'game' });
  });
  test('through the cards with everybody, for every number of them, to the button below and back', () => {
    for (let n = 1; n <= 8; n++) {
      const seen = new Set([0]);
      for (const i of seen) for (const d of ['up', 'down', 'left', 'right'] as const) { const next = moveOn(n, i, d, false); expect(next).toBeGreaterThanOrEqual(0); expect(next).toBeLessThanOrEqual(n); seen.add(next); }
      expect(seen.size).toBe(n + 1);
    }
  });
  test('to the people below, and back', () => {
    const below = walk(at('f'), 'down');
    expect(below.spot).toEqual({ at: 'person', id: 'cem' });
    expect(walk(below, 'left', 'left', 'left').spot).toEqual({ at: 'person', id: 'ada' });
    expect(walk(below, 'up')).toEqual(at('f'));
  });
  test('everything can be reached from everywhere', () => {
    const key = (w: Where) => JSON.stringify(w), seen = new Map([[key(at('a')), at('a')]]);
    for (const w of seen.values()) for (const d of ['up', 'down', 'left', 'right'] as const) { const next = move(PLAN, w, d); if (!seen.has(key(next))) seen.set(key(next), next); }
    const spots = Array.from(seen.values());
    for (const g of ['a', 'b', 'c', 'd', 'e', 'f']) expect(spots.some((w) => w.game === g && w.spot.at === 'game'), g).toBe(true);
    for (const p of PLAN.people) expect(spots.some((w) => w.spot.at === 'person' && w.spot.id === p), p).toBe(true);
    for (const s of PLAN.side) expect(spots.some((w) => w.spot.at === 'side' && w.spot.what === s), s).toBe(true);
  });
});

test('the focus survives changes', () => {
  expect(keep(PLAN, null, null)).toEqual(at('a'));
  expect(keep(PLAN, at('b'), null)).toEqual(at('b'));
  expect(keep(PLAN, at('gone'), null)).toEqual(at('a'));
  expect(keep(PLAN, at('b'), 'e')).toEqual(at('e'));
  expect(keep(PLAN, { game: 'b', spot: { at: 'person', id: 'gone' } }, null)).toEqual(at('b'));
  expect(keep({ ...PLAN, side: ['go'] }, { game: 'b', spot: { at: 'side', what: 'mode' } }, null)).toEqual(at('b'));
  expect(keep({ pages: [], side: [], people: [] }, at('a'), 'a')).toBeNull();
  expect(find(PLAN, 'f')).toEqual({ page: 1, row: 0, column: 1 });
});

describe('whose hand it was', () => {
  const mixed: Company = stateOf('mixed', 4).company, id = (...a: Parameters<typeof whoPressed>) => whoPressed(...a)?.id;
  test('a controller belongs to one person, at one device', () => {
    expect(id(mixed, 'tv', { from: 'pad', pad: 101 })).toBe('ben');
    expect(id(mixed, 'laptop', { from: 'pad', pad: 101 })).toBeUndefined();
    expect(id(mixed, 'tv', { from: 'pad', pad: 7 })).toBeUndefined();
  });
  test('a keyboard that is nobody’s is for the host, but only in the same room', () => {
    expect(id(mixed, 'tv', { from: 'keyboard' })).toBe('ada');
    expect(id(mixed, 'laptop', { from: 'mouse' })).toBe('cem');
    expect(id({ ...mixed, host: 'dora' }, 'tv', { from: 'mouse' })).toBeUndefined();
  });
});

test('a new press goes around at the ends of a list, a direction that is held stops there', () => {
  /** The first press is a new one */
  const walk = (from: number, by: 1 | -1, length: number, held: boolean): number[] => { const out = [from]; for (let i = 0; i < 4; i++) out.push(step(out[i]!, by, length, held && i > 0)); return out; };
  expect([walk(0, 1, 4, true), walk(2, -1, 4, true)]).toEqual([[0, 1, 2, 3, 3], [2, 1, 0, 0, 0]]);
  // Two answers: once, in whatever direction
  expect([walk(0, 1, 2, true), walk(1, -1, 2, true), walk(0, -1, 2, true), walk(1, 1, 2, true)]).toEqual([[0, 1, 1, 1, 1], [1, 0, 0, 0, 0], [0, 1, 1, 1, 1], [1, 0, 0, 0, 0]]);
  expect([walk(0, 1, 2, false), walk(0, -1, 3, false)]).toEqual([[0, 1, 0, 1, 0], [0, 2, 1, 0, 2]]);
  expect(step(0, 1, 1, true)).toBe(0);
});
test('held in the shelf nothing goes in circles', () => {
  for (const to of ['up', 'down', 'left', 'right'] as const) {
    let now = at('b');
    for (let i = 0; i < 20; i++) now = move(PLAN, now, to);
    expect(move(PLAN, now, to), to).toEqual(now);
  }
});
