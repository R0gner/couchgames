import { expect, test } from 'vitest';
import { PadReader, pressOfKey, isChoosing, type RawPad } from './pads';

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
  expect(play(pad(), pad([2]), pad(), pad([3]), pad(), pad([9]))).toEqual(['back', 'wish', 'menu']);
});
test('what was held when it was first seen does nothing, it only says that somebody is there', () => {
  expect(play(pad([0]), pad([0]), pad(), pad([0]))).toEqual(['other', 'choose']);
  expect(play(pad(), null, pad([0]), pad([0]))).toEqual(['other']);
  expect(play(pad([12]), 3000, pad([12]))).toEqual(['other']);
});
test('every other button only says that somebody is there', () => {
  expect(play(pad(), pad([8]), pad([8]), pad(), pad([4, 5]))).toEqual(['other', 'other']);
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
test('the lower button chooses and the left one goes back, whatever is printed on them; the right one does what people are used to', () => {
  const each = (id: string) => [0, 1, 2, 3].map((b) => play(pad([], [], id), pad([b], [], id))[0]);
  expect(each(SWITCH)).toEqual(['choose', 'choose', 'back', 'wish']);
  expect(each(XBOX)).toEqual(['choose', 'back', 'back', 'wish']);
  // Safari passes the letters on: A 0, B 1, X 2, Y 3
  expect(each('Pro Controller Extended Gamepad')).toEqual(['choose', 'choose', 'wish', 'back']);
  // A phone: "OK" and "Back", and one of the game
  expect(each('')).toEqual(['choose', 'back', 'other', 'wish']);
});
test('to begin something either button that chooses can be held', () => {
  expect([0, 1, 2].map((b) => isChoosing([null, pad([b], [], SWITCH)], 1))).toEqual([true, true, false]);
  expect([0, 1, 2].map((b) => isChoosing([null, pad([b])], 1))).toEqual([true, false, false]);
});
test('an older Firefox on Linux: the upper button is the third, the cross is two axes', () => {
  const OLD = '057e-2009-Pro Controller', old = (down: number[], axes = [0, 0, 0, 0, 0, 0]) => pad(down, axes, OLD, '');
  expect(play(old([]), old([3]), old([]), old([2]), old([]), old([], [0, 0, 0, 0, 0, 1]))).toEqual(['back', 'wish', 'down']);
});
test('keys', () => {
  expect(['Enter', 'ArrowLeft', 'KeyW', 'Escape', 'KeyQ', 'toString'].map(pressOfKey)).toEqual(['choose', 'left', 'wish', 'back', null, null]);
});
