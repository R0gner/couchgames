import { expect, test } from 'vitest';
import { begin, join, leave, points, step, type Move } from '../src/rules';

/** Always the same chance */
const dice = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

test('whoever runs to the coins wins, and has all points', () => {
  const random = dice(), match = begin(['p1', 'p2'], random);
  for (let i = 0; i < 6000 && !match.winner; i++) {
    const [p] = match.players, moves = new Map<string, Move>([['p1', { x: match.coin.x - p!.x, y: match.coin.y - p!.y }]]);
    step(match, moves, 1 / 60, random);
  }
  expect(match.winner).toBe('p1');
  expect(points(match).p1).toBe(100);
  expect(points(match).p2).toBeLessThan(100);
});

test('people come and leave in the middle of a match', () => {
  const random = dice(2), match = begin(['p1', 'p2'], random);
  join(match, 'p3', random);
  leave(match, 'p1');
  expect(match.players.map((p) => p.id)).toEqual(['p2', 'p3']);
});
