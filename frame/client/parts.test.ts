import { expect, test } from 'vitest';
import { tightRow } from './parts';

test('five short names fit beside their figures, five long ones and six people do not', () => {
  expect(tightRow(Array<string>(4).fill('Maximiliane1'))).toBe(false);
  expect(tightRow(Array<string>(5).fill('Opa Kurt'))).toBe(false);
  expect(tightRow(Array<string>(5).fill('Maximiliane1'))).toBe(true);
  expect(tightRow(Array<string>(6).fill('Ada'))).toBe(true);
});
