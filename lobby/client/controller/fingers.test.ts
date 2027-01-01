import { describe, expect, test } from 'vitest';
import morituri from '../../others/morituri.json';
import sidera from '../../others/sidera.json';
import type { PadLayout } from '../../../sdk/contract';
import { Fingers, REACH } from './fingers';
import { faceOf, STRIP, type Box, type Face } from './layout';

const name = { en: 'x', de: 'x' }, FIGHT: PadLayout = { rows: [[{ button: 6, name, hold: true }, { button: 7, name, hold: true }], [{ button: 2, name }, { button: 0, name }], [{ button: 4, name }, { button: 5, name }]] };
/** A Galaxy S23+ and the smallest phone, both lying on their side, with and without the bar of the browser */
const PHONES = [[780, 360], [560, 360], [780, 290]] as const;
const middle = (face: Face, button: number): [number, number] => { const b = [...face.buttons, ...face.small].find((p) => p.button === button)!; return [b.x + b.width / 2, b.y + b.height / 2]; };

describe.each(PHONES)('%i x %i', (width, height) => {
  test.each<[string, PadLayout | undefined]>([['the usual one', undefined], ['a fight', FIGHT], ['with a second stick', { ...FIGHT, rows: FIGHT.rows.slice(0, 2), look: true }], ['Morituri', (morituri.description as { pad?: PadLayout }).pad], ['Sidera, with a single button', (sidera.description as { pad?: PadLayout }).pad]])('%s: nothing lies on something else, and all of the right half is a button', (_, pad) => {
    const face = faceOf(pad, width, height), boxes: Box[] = [...face.buttons, ...face.small, face.stick, ...(face.look ? [face.look] : [])];
    for (const a of boxes) for (const b of boxes) if (a !== b) expect(a.x + a.width <= b.x + 0.01 || b.x + b.width <= a.x + 0.01 || a.y + a.height <= b.y + 0.01 || b.y + b.height <= a.y + 0.01).toBe(true);
    const area = [...face.buttons, face.stick, ...(face.look ? [face.look] : [])].reduce((n, b) => n + b.width * b.height, 0);
    expect(area).toBeCloseTo(width * (height - STRIP), 3);
    if (!face.look && height >= 360) for (const b of face.buttons) expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(64);
  });
});

const face = faceOf(FIGHT, 780, 360), bits = (...b: number[]) => b.reduce((n, i) => n | (2 ** i), 0);
test('the stick begins where the thumb lands, and comes along', () => {
  const f = new Fingers(face);
  f.touch(1, 100, 200);
  expect(f.state).toEqual({ buttons: 0, axes: [0, 0, 0, 0] });
  f.move(1, 100 + REACH / 2, 200);
  expect(f.state.axes).toEqual([0.5, 0, 0, 0]);
  f.move(1, 100 + REACH * 3, 200);
  expect(f.state.axes).toEqual([1, 0, 0, 0]);
  // Turning around works at once
  f.move(1, 100 + REACH, 200);
  expect(f.state.axes).toEqual([-1, 0, 0, 0]);
  // The palm of the hand does not take it away, and it stays a stick over the buttons
  expect(f.touch(2, 30, 340)).toBe(false);
  f.move(1, ...middle(face, 7));
  expect(f.state.buttons).toBe(0);
  f.up(1);
  expect(f.state.axes).toEqual([0, 0, 0, 0]);
});
test('moving, a shield and a strike at the same time', () => {
  const f = new Fingers(face);
  f.touch(1, 100, 200); f.move(1, 100, 100);
  f.touch(2, ...middle(face, 6)); f.touch(3, ...middle(face, 7));
  expect(f.state).toEqual({ buttons: bits(6, 7), axes: [0, -1, 0, 0] });
  f.up(3);
  expect(f.state.buttons).toBe(bits(6));
});
test('one thumb between the hands presses both, and rolls from one to the other', () => {
  const f = new Fingers(face), left = middle(face, 6), right = middle(face, 7), seam = (left[0] + right[0]) / 2;
  f.touch(1, ...left);
  f.move(1, seam - 5, left[1]);
  expect(f.state.buttons).toBe(bits(6, 7));
  f.move(1, left[0], left[1]);
  expect(f.state.buttons).toBe(bits(6));
  f.move(1, ...right);
  expect(f.state.buttons).toBe(bits(7));
  // Not between the ones that nobody holds
  const g = new Fingers(face), a = middle(face, 2), b = middle(face, 0);
  g.touch(1, (a[0] + b[0]) / 2 - 1, a[1]);
  expect(g.state.buttons).toBe(bits(2));
  g.move(1, (a[0] + b[0]) / 2 + 5, a[1]);
  expect(g.state.buttons).toBe(bits(2));
  g.move(1, (a[0] + b[0]) / 2 + 20, a[1]);
  expect(g.state.buttons).toBe(bits(0));
});
test('the buttons for menus, a second stick, and a phone that is turned', () => {
  const f = new Fingers(face);
  f.touch(1, ...middle(face, 1)); f.touch(2, ...middle(face, 9));
  expect(f.state.buttons).toBe(bits(1, 9));
  const both = faceOf({ ...FIGHT, look: true }, 780, 360);
  f.turn(both);
  expect(f.state.buttons).toBe(0);
  f.touch(1, both.look!.x + 100, both.look!.y + 60);
  f.move(1, both.look!.x + 100, both.look!.y + 60 + REACH);
  expect(f.state.axes).toEqual([0, 0, 0, 1]);
});
