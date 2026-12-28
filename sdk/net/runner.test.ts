import { expect, test } from 'vitest';
import { Runner } from './runner';
import { Counting, STEP, rulesOf } from './testing/world';

const runner = (): Runner => new Runner(rulesOf(), { send: () => undefined, backlog: () => 0 });

test('after a short stop at the last tick it may do the time is made up for, a long one is lost', () => {
  const r = runner();
  let lost = 0;
  const turn = (from: number, to: number, until = Infinity): void => { for (let now = from; now <= to; now += 10) lost += r.turn(now, until); };
  turn(0, 1000);
  expect((r.game as Counting).time).toBe(1000 / STEP + 1);
  // It stands still for 180 ms: afterwards it is where it would have been
  turn(1010, 1180, r.time);
  expect([r.time, lost]).toEqual([21, 0]);
  turn(1190, 2000);
  expect([r.time, lost]).toEqual([41, 0]);
  // For a whole second: nobody wants to see all of that at once
  turn(2010, 3000, r.time);
  expect(r.time).toBe(41);
  turn(3010, 4000);
  expect(r.time).toBeGreaterThan(41 + 20);
  expect(r.time).toBeLessThanOrEqual(41 + 20 + 5);
  expect(lost).toBeGreaterThan(700);
});
