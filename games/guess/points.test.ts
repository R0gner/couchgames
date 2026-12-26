import { expect, test } from 'vitest';
import { award, numberPoints, placePoints, ratioPoints, yearPoints } from './points';

const near = (points: number, about: number, by = 1) => expect(Math.abs(points - about)).toBeLessThanOrEqual(by);

test('numbers count by ratio, too much and too little are the same mistake', () => {
  expect(ratioPoints(533, 533)).toBe(100);
  near(ratioPoints(500, 550), 90);
  near(ratioPoints(500, 750), 64);
  near(ratioPoints(500, 1000), 46);
  near(ratioPoints(500, 250), 46);
  near(ratioPoints(500, 2000), 21);
  expect(ratioPoints(500, 999_999)).toBeGreaterThan(0);
  expect(ratioPoints(500, 0)).toBe(0);
});

test('or by a span', () => {
  expect(numberPoints({ span: 40 }, 71, 71)).toBe(100);
  near(numberPoints({ span: 40 }, 71, 51), 50);
  near(numberPoints({ span: 40 }, 71, 31), 25);
});

test('years are the more generous, the older they are', () => {
  expect(yearPoints(1985, 1985, 2026)).toBe(100);
  near(yearPoints(1985, 1995, 2026), 60, 5);
  near(yearPoints(1783, 1833, 2026), 50, 5);
});

test('places count by distance', () => {
  expect(placePoints(0)).toBe(100);
  near(placePoints(500), 78);
  near(placePoints(2000), 37);
});

test('the closest one gets at least 20, nobody more than 100', () => {
  expect(award({ a: 3.2, b: 1, c: 0.2 })).toEqual({ a: 20, b: 1, c: 0 });
  expect(award({ a: 3.2, b: 3.2 })).toEqual({ a: 20, b: 20 });
  expect(award({ a: 63.7, b: 19 })).toEqual({ a: 64, b: 19 });
  expect(award({ a: 0, b: 0 })).toEqual({ a: 0, b: 0 });
  expect(award({ a: 100 })).toEqual({ a: 100 });
  expect(award({})).toEqual({});
});
