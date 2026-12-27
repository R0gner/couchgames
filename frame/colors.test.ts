import { expect, test } from 'vitest';
import { COLORS as SDK_COLORS } from '../sdk/lobby/figures';
import { ciede2000, contrast, evaluate, oklabDistance, simulateCvd } from '../tools/colors';
import { COLORS } from './colors';

test('frame and sdk share the same eight player colours', () => {
  expect(COLORS).toHaveLength(8);
  expect(SDK_COLORS).toEqual(COLORS);
  expect(new Set(COLORS).size).toBe(8);
  for (const hex of COLORS) expect(hex).toMatch(/^#[0-9a-f]{6}$/);
});

test('all eight colours carry white text (WCAG AA) and stand out from both Morituri sands', () => {
  const report = evaluate(COLORS);
  expect(report.minWhiteContrast).toBeGreaterThanOrEqual(4.5);
  expect(report.lightnessSpread).toBeGreaterThanOrEqual(0.30);
  expect(report.minSandLightOk).toBeGreaterThanOrEqual(0.30);
  expect(report.minSandLightDe).toBeGreaterThanOrEqual(38);
  expect(report.minSandRedOk).toBeGreaterThanOrEqual(0.15);
  expect(report.minSandRedDe).toBeGreaterThanOrEqual(18);
});

test('all eight colours stay apart in normal vision and under Machado (2009) colour blindness', () => {
  const report = evaluate(COLORS);
  expect(report.oklab.min).toBeGreaterThanOrEqual(0.16);
  expect(report.de00.min).toBeGreaterThanOrEqual(21);
  expect(report.protanopia.oklab.min).toBeGreaterThanOrEqual(0.09);
  expect(report.protanopia.de00.min).toBeGreaterThanOrEqual(12);
  expect(report.deuteranopia.oklab.min).toBeGreaterThanOrEqual(0.08);
  expect(report.deuteranopia.de00.min).toBeGreaterThanOrEqual(11.5);
  expect(report.tritanopia.oklab.min).toBeGreaterThanOrEqual(0.08);
  expect(report.tritanopia.de00.min).toBeGreaterThanOrEqual(11.5);
});

test('the first two, three and four colours are the furthest apart', () => {
  const { prefixes } = evaluate(COLORS);
  expect(prefixes[2].de00.min).toBeGreaterThanOrEqual(45);
  expect(prefixes[2].oklab.min).toBeGreaterThanOrEqual(0.40);
  expect(prefixes[3].de00.min).toBeGreaterThanOrEqual(45);
  expect(prefixes[3].oklab.min).toBeGreaterThanOrEqual(0.30);
  expect(prefixes[4].de00.min).toBeGreaterThanOrEqual(32);
  expect(prefixes[4].oklab.min).toBeGreaterThanOrEqual(0.29);
  expect(prefixes[4].protanDe).toBeGreaterThanOrEqual(13);
  expect(prefixes[4].deutanDe).toBeGreaterThanOrEqual(13);
  expect(prefixes[4].tritanDe).toBeGreaterThanOrEqual(17);
});

test('colour measurement helpers obey basic invariants', () => {
  expect(contrast('#ffffff', '#000000')).toBeCloseTo(21, 5);
  expect(contrast('#ffffff', '#ffffff')).toBeCloseTo(1, 5);
  expect(ciede2000('#123456', '#123456')).toBeCloseTo(0, 6);
  expect(oklabDistance('#e20018', '#2366ff')).toBeCloseTo(oklabDistance('#2366ff', '#e20018'), 6);
  // Neutral grey stays neutral under dichromacy matrices whose rows sum to 1
  for (const kind of ['protanopia', 'deuteranopia', 'tritanopia'] as const) {
    expect(simulateCvd('#808080', kind)).toBe('#808080');
  }
});
