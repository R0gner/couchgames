import { expect, test } from 'vitest';
import { asStandard, kindOfPad } from './controllers';

const PRO = '057e-2009-Pro Controller';
const pad = (id: string, mapping: string, down: number[], axes = [0, 0, 0, 0, 0, 0]) => ({ id, mapping, index: 3, axes, buttons: Array.from({ length: 14 }, (_, i) => ({ pressed: down.includes(i), value: down.includes(i) ? 1 : 0 })) });
const pressed = (p: { buttons: readonly { pressed: boolean }[] }) => p.buttons.flatMap((b, i) => (b.pressed ? [i] : []));

test('whose buttons are the other way round', () => {
  expect(['Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)', PRO, 'Joy-Con (L)', 'Pro Controller Extended Gamepad'].map(kindOfPad)).toEqual(Array(4).fill('nintendo'));
  expect(['Xbox 360 Controller (XInput STANDARD GAMEPAD)', 'DualSense Wireless Controller', ''].map(kindOfPad)).toEqual(['', '', '']);
});
test('a Pro Controller without the standard mapping has everything in the standard places', () => {
  // Lower, right, upper, left, L, R, ZL, ZR, minus, plus, home, both sticks
  expect([0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((b) => pressed(asStandard(pad(PRO, '', [b])))[0])).toEqual([0, 1, 3, 2, 4, 5, 6, 7, 8, 9, 16, 10, 11]);
  expect(pressed(asStandard(pad(PRO, '', [], [0, 0, 0, 0, -1, 1])))).toEqual([13, 14]);
  expect(asStandard(pad(PRO, '', [], [0.1, 0.2, 0.3, 0.4, 0, 0]))).toMatchObject({ mapping: 'standard', index: 3, id: PRO, axes: [0.1, 0.2, 0.3, 0.4] });
});
test('everything else stays as it is', () => {
  for (const p of [pad(PRO, 'standard', [2]), pad('Some old thing', '', [2]), pad('Pro Controller Extended Gamepad', '', [2])]) expect(asStandard(p)).toBe(p);
});
