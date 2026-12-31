import { expect, test } from 'vitest';
import { asStandard, kindOfPad, menuButtons, menuSign } from './controllers';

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

const XBOX = 'Xbox 360 Controller (XInput STANDARD GAMEPAD)', SWITCH = 'Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)', SONY = 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', SAFARI = 'Pro Controller Extended Gamepad';
test('in menus the lower button confirms and the left one goes back, on every controller', () => {
  // The first one is what a hint names, the right one is what people are used to
  expect([XBOX, SONY, SWITCH, PRO].map((id) => [menuButtons(id).confirm, menuButtons(id).back])).toEqual([[[0], [2, 1]], [[0], [2, 1]], [[0, 1], [2]], [[0, 1], [2]]]);
  // By letter: A 0, B 1, X 2, Y 3
  expect(menuButtons(SAFARI)).toMatchObject({ confirm: [1, 0], back: [3], special: [2] });
  // OK and Back of a phone
  expect(menuButtons('')).toMatchObject({ confirm: [0], back: [1], menu: [9] });
});
test('no button of a controller means two things in a menu', () => {
  for (const id of [XBOX, SONY, SWITCH, PRO, SAFARI, '']) { const all = Object.values(menuButtons(id)).flat(); expect(new Set(all).size, id).toBe(all.length); }
});
test('a hint shows the place and what is printed there', () => {
  expect((['confirm', 'back', 'special'] as const).map((p) => menuSign(SWITCH, p))).toEqual([{ place: 'lower', letter: 'B' }, { place: 'left', letter: 'Y' }, { place: 'upper', letter: 'X' }]);
  expect((['confirm', 'back', 'special'] as const).map((p) => menuSign(XBOX, p).letter)).toEqual(['A', 'X', 'Y']);
  expect([SONY, 'Some USB pad', ''].map((id) => menuSign(id, 'confirm'))).toEqual(Array(3).fill({ place: 'lower', letter: '' }));
});
