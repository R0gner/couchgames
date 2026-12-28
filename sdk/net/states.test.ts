import { expect, test } from 'vitest';
import type { Runner } from './runner';
import { Device, STEP, World } from './testing/world';

/** A page computes for two, with a state of this size and this much to the server, in Mbit/s. MEASURE=1 prints all numbers. */
function played(size: number, mbit: number) {
  const world = new World(3, {}, size), a = new Device('a', true, 50, 20), b = new Device('b', true, 0, 20);
  a.upload = mbit * 125;
  world.add(a);
  world.run(300);
  world.add(b);
  const runner = (): Runner | null => (a.session as unknown as { runner: Runner | null }).runner;
  while (!runner() && world.now < 30_000) world.step();
  // Over ten seconds: what goes out, for how long the time stands still, how long a word to the server needs
  const from = a.uploaded, began = world.now;
  let last = -1, still = 0, longest = 0, hosted = 0, way = 0;
  world.run(10_000, () => {
    const now = runner();
    if (!now) return;
    hosted = world.now - began;
    still = now.time === last ? still + 10 : 0;
    last = now.time;
    longest = Math.max(longest, still - STEP);
    way = Math.max(way, (a.session as unknown as { wayServer: number }).wayServer);
  });
  const stays = a.session!.computes === 'me', out = (a.uploaded - from) / hosted / 125;
  // Hidden, in the middle of a state
  const time = runner()?.time ?? 0, hides = world.now;
  if (stays) { a.hidden = true; a.session!.setHidden(true); }
  while (world.room!.host) world.step();
  const took = world.now - hides, back = stays ? (time - (world.room as unknown as { runner: Runner }).runner.time) * STEP : 0;
  return { stays, out: Math.round(out * 10) / 10, stood: longest, way: Math.round(way), last: stays ? took : 0, back, hosted };
}

test('a state of 150 KB goes out over 10 Mbit/s without anybody noticing, and the last word is quick', () => {
  const p = played(150_000, 10);
  expect(p).toMatchObject({ stays: true, stood: 0 });
  expect(p.way).toBeLessThan(200);
  expect(p.last).toBeLessThanOrEqual(400);
  expect(p.back).toBeLessThanOrEqual(500);
});
test('a line that is too slow for the state is noticed within two seconds, and the server computes', () => {
  for (const [size, mbit] of [[150_000, 1], [400_000, 5]] as const) {
    const p = played(size, mbit);
    expect(p.stays).toBe(false);
    expect(p.hosted).toBeLessThan(size / (mbit * 125) + 2000);
  }
});
test.runIf(process.env.MEASURE)('all numbers', () => {
  const rows = [5000, 50_000, 100_000, 150_000, 250_000, 400_000].flatMap((size) => [1, 2, 5, 10, 20, 40].map((mbit) => ({ size, mbit, ...played(size, mbit) })));
  console.table(rows);
});
