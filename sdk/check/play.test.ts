/** Recording, playing again, and the first difference between two versions */
import { expect, test } from 'vitest';
import { rulesOf } from '../net/testing/world';
import { compare, ofRules, read, record, textOfDifference, write, type Subject } from './index';
import { changes } from './play';

interface World { step: number; units: { x: number; speed: number }[]; seen: Map<string, number> }
const START = { game: 'walk', version: 'a', seed: 3, steps: 50, inputs: [] };
/** gain: a number of the rules that somebody has changed */
const walk = (gain = 0.1, from = 0): Subject<number> => ({
  name: 'walk', step: 20, kinds: { unit: {} }, plays: {},
  begin({ seed }) {
    const world: World = { step: 0, units: [{ x: seed, speed: 0 }, { x: 0, speed: 0 }], seen: new Map([['a', 0]]) };
    let push = 0;
    return { input: (v) => { push = v; }, state: () => world, step() { world.step++; const u = world.units[1]!; u.speed += push * (world.step > from ? gain : 0.1); u.x += u.speed; world.seen.set('a', world.step); } };
  },
});

test('a recording is a small file and plays the same again', async () => {
  const recording = await record(walk(), { seed: 3, steps: 50, version: 'a', input: (step) => (step % 20 === 5 ? step : undefined) }), file = write(recording);
  expect(recording.inputs).toEqual([[5, 5], [25, 25], [45, 45]]);
  expect(read(file)).toEqual(recording);
  expect(file.split('\n').length).toBe(6);
  expect(await compare(walk(), walk(), recording)).toBeNull();
});
test('the first difference: step, field, before and after', async () => {
  const recording = await record(walk(), { seed: 3, steps: 50, version: 'a', input: (step) => (step === 5 ? 1 : undefined) }), found = await compare(walk(), walk(0.1000001, 30), recording);
  expect(found).toEqual({ step: 31, changes: [{ path: 'units[1].x', before: expect.closeTo(35.1, 5), after: expect.closeTo(35.1, 5) }, { path: 'units[1].speed', before: expect.closeTo(2.6, 5), after: expect.closeTo(2.6, 5) }] });
  expect(textOfDifference('one', found, 50, 'origin/main', 'here')).toMatch(/after step 31\. origin\/main -> here\n {2}units\[1\]\.x: 35\.10\d* -> 35\.10\d*/);
});
test('everything plain is compared exactly', () => {
  expect(changes({ a: [1, 2], m: new Map([['k', { v: 1 }]]) }, { a: [1, 2], m: new Map([['k', { v: 1 }]]) })).toEqual([]);
  expect(changes({ a: 0.1 + 0.2 }, { a: 0.3 }).length).toBe(1);
  expect(changes([0, NaN], [-0, NaN])).toEqual([{ path: '[0]', before: 0, after: -0 }]);
  expect(changes({ a: 1 }, { b: 1 }).map((c) => c.path)).toEqual(['a', 'b']);
  expect(changes({ m: new Map([['k', { v: 1 }]]), f: new Float32Array([1]) }, { m: new Map([['k', { v: 2 }]]), f: new Float32Array([1, 2]) }).map((c) => c.path)).toEqual(['m.get("k").v', 'f[1]']);
  expect(changes({ a: null }, { a: {} }).length).toBe(1);
});
test('what is no recording is refused, and so is a comparison of nothing', async () => {
  for (const [file, why] of [['{', /no recording/], ['{"game":"x"}', /needs game/], [JSON.stringify({ ...START, inputs: [[60, 1]] }), /before step 50/], [JSON.stringify({ ...START, inputs: [[6, 1], [5, 1]] }), /in order/]] as const) expect(() => read(file)).toThrow(why);
  const same = {}, shared: Subject<number> = { ...walk(), begin: () => ({ step() {}, state: () => same }) };
  await expect(compare(shared, shared, START)).rejects.toThrow(/the very same state/);
  await expect(compare({ ...shared, begin: () => ({ step() {}, state: () => null }) }, shared, START)).rejects.toThrow(/nothing to compare/);
});
test('a game with the Rules of couchgames-sdk/net needs nothing else to be played and compared', async () => {
  const subject = (size: number): Subject<import('./index').Said> => ({ name: 'counting', kinds: {}, plays: {}, ...ofRules(() => rulesOf(undefined, size), (state) => JSON.parse(new TextDecoder().decode(state.subarray(0, state.indexOf(0)))) as unknown) });
  const recording = await record(subject(0), { seed: 1, steps: 20, version: 'a', input: (step) => ([{ place: 1, does: 'join' }, { place: 1, does: 'say', data: 'p:1' }, { place: 1, does: 'say', data: 'p:2' }] as const)[step] });
  expect(subject(0).step).toBe(50);
  expect(await compare(subject(0), subject(500), recording)).toBeNull();
  const quiet = subject(0), other: typeof quiet = { ...quiet, async begin(start) { const play = await quiet.begin(start); return { ...play, input: (said) => play.input!(said.does === 'say' && said.data === 'p:2' ? { ...said, data: 'p:3' } : said) }; } };
  expect(await compare(quiet, other, recording)).toMatchObject({ step: 3, changes: [{ path: 'counts.p', before: 2, after: 3 }, { path: 'faults[0]' }] });
});
