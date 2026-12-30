import { expect, test } from 'vitest';
import { Allowance } from './allowance';

test('so many at once, then so many per second, for each address', () => {
  const all = new Allowance(3, 2);
  expect(Array.from({ length: 4 }, () => all.take('a', 1000))).toEqual([true, true, true, false]);
  expect([all.take('b', 1000), all.take('a', 1400), all.take('a', 1500), all.take('a', 1500)]).toEqual([true, false, true, false]);
  // A clock that is put back gives nothing and takes nothing
  expect([all.take('a', 0), all.take('b', 0)]).toEqual([false, true]);
});

test('somebody with very many addresses does not fill the memory', () => {
  const all = new Allowance(300, 2);
  for (let i = 0; i < 100_000; i++) all.take(`2a01:${i}`, 1_000_000 + i * 10);
  expect(all.size).toBeLessThan(10_000);
});
