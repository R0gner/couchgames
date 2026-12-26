import { expect, test } from 'vitest';
import { numberPoints, placePoints, ratioPoints, yearPoints } from './points';

test('numbers count by ratio: twice or half as much is 50, four times is nothing', () => {
  expect(ratioPoints(533, 533)).toBe(100);
  expect(ratioPoints(500, 1000)).toBe(50);
  expect(ratioPoints(500, 250)).toBe(50);
  expect(ratioPoints(500, 2000)).toBe(0);
  expect(ratioPoints(500, 999_999)).toBe(0);
  expect(ratioPoints(500, 0)).toBe(0);
});

test('or by a span', () => {
  expect(numberPoints({ span: 40 }, 71, 71)).toBe(100);
  expect(numberPoints({ span: 40 }, 71, 51)).toBe(50);
  expect(numberPoints({ span: 40 }, 71, 5)).toBe(0);
});

test('years are the more generous, the older they are', () => {
  expect(yearPoints(1985, 1985, 2026)).toBe(100);
  expect(Math.abs(yearPoints(1985, 1995, 2026) - 60)).toBeLessThan(6);
  expect(Math.abs(yearPoints(1783, 1833, 2026) - 50)).toBeLessThan(6);
});

test('places count by distance', () => {
  expect(placePoints(0)).toBe(100);
  expect(placePoints(500)).toBe(78);
  expect(placePoints(2000)).toBe(37);
  expect(placePoints(20_000)).toBe(0);
});
