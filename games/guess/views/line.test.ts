import { expect, test } from 'vitest';
import { rows, scale } from './line';

test('values are spread over the whole line, very different ones by ratio', () => {
  const near = scale([100, 200, 150], true);
  expect([near(100), near(150), near(200)]).toEqual([0, 0.5, 1]);
  const far = scale([10, 100_000], true);
  expect(far(1000)).toBeCloseTo(0.5);
  expect(scale([7, 7], true)(7)).toBe(0.5);
});

test('labels that would cover each other get rows of their own', () => {
  expect(rows([10, 50, 90], 19)).toEqual([0, 0, 0]);
  expect(rows([50, 50, 50], 19)).toEqual([0, 1, 2]);
  expect(rows([90, 10, 20, 35], 19)).toEqual([0, 0, 1, 0]);
});
