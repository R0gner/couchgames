import { expect, test } from 'vitest';
import { PadReader, pressOfKey, signOf, type RawPad } from './pads';

const XBOX = 'Xbox 360 Controller (XInput STANDARD GAMEPAD)', SWITCH = 'Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)';
const pad = (down: number[] = [], axes: number[] = [0, 0, 0, 0], id = XBOX, mapping = 'standard'): RawPad => ({ index: 1, id, mapping, axes, buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: down.includes(i) })) });
/** What comes out for one picture after the other, 10 ms apart unless a time is given */
function play(...steps: (RawPad | null | number)[]): string[] {
  const reader = new PadReader(), out: string[] = [];
  let now = 0;
  for (const s of steps) {
    if (typeof s === 'number') { now += s; continue; }
    out.push(...reader.read([null, s], now += 10).map((p) => p.press));
  }
  return out;
}

test('a button counts once, however long it is held', () => {
  expect(play(pad(), pad([0]), pad([0]), 2000, pad([0]), pad(), pad([0]))).toEqual(['choose', 'choose']);
  expect(play(pad(), pad([1]), pad(), pad([3]))).toEqual(['back', 'wish']);
});
test('what was held when it was first seen does nothing, it only says that somebody is there', () => {
  expect(play(pad([0]), pad([0]), pad(), pad([0]))).toEqual(['other', 'choose']);
  expect(play(pad(), null, pad([0]), pad([0]))).toEqual(['other']);
  expect(play(pad([12]), 3000, pad([12]))).toEqual(['other']);
});
test('every other button only says that somebody is there', () => {
  expect(play(pad(), pad([9]), pad([9]), pad(), pad([4, 5]))).toEqual(['other', 'other']);
  expect(play(pad(), pad([], [0.3, 0]))).toEqual([]);
});
test('directions repeat, from the cross and from the stick', () => {
  expect(play(pad(), pad([13]), 100, pad([13]), 400, pad([13]), 50, pad([13]), 140, pad([13]))).toEqual(['down', 'down', 'down']);
  expect(play(pad(), pad([], [0.9, 0.2]), pad([], [0.45, 0]), pad([], [0.1, 0]), pad([], [0.45, 0]), pad([], [0, -1]))).toEqual(['right', 'up']);
});
test('what comes again because it is held says so, also with pictures that take 0.35 s', () => {
  for (const [picture, count] of [[16, 5], [350, 1]] as const) for (const down of [pad([13]), pad([], [0, 1])]) {
    const reader = new PadReader(), out: (true | undefined)[] = [];
    let now = 0;
    const see = (p: RawPad): void => { out.push(...reader.read([p], now += picture).filter((x) => x.press === 'down').map((x) => x.held)); };
    see(pad());
    for (const end = now + 1000; now < end;) see(down);
    see(pad()); see(down);
    expect(out, `${picture} ms`).toEqual([undefined, ...Array<true>(count).fill(true), undefined]);
  }
});
test('on a Nintendo controller A is the right one, and the sign shows it there', () => {
  expect(play(pad([], [], SWITCH), pad([1], [], SWITCH), pad([], [], SWITCH), pad([0], [], SWITCH))).toEqual(['choose', 'back']);
  expect([signOf(SWITCH, 'choose'), signOf(XBOX, 'choose'), signOf('', 'choose')]).toEqual(['right', 'lower', 'lower']);
  // Safari passes the letters on: A is 0
  const SAFARI = 'Pro Controller Extended Gamepad';
  expect(play(pad([], [], SAFARI), pad([0], [], SAFARI))).toEqual(['choose']);
  expect(signOf(SAFARI, 'choose')).toBe('right');
});
test('an older Firefox on Linux: the upper button is the third, the cross is two axes', () => {
  const OLD = '057e-2009-Pro Controller', old = (down: number[], axes = [0, 0, 0, 0, 0, 0]) => pad(down, axes, OLD, '');
  expect(play(old([]), old([2]), old([]), old([], [0, 0, 0, 0, 0, 1]))).toEqual(['wish', 'down']);
});
test('keys', () => {
  expect(['Enter', 'ArrowLeft', 'KeyW', 'Escape', 'KeyQ', 'toString'].map(pressOfKey)).toEqual(['choose', 'left', 'wish', 'back', null, null]);
});
