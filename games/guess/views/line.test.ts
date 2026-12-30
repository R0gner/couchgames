import { expect, test } from 'vitest';
import { labels, rows, scale } from './line';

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

test('labels are as large as there is room for them, with the whole name', () => {
  const people = (count: number, name: string) => Array.from({ length: count }, (_, i) => ({ name, value: '1912', at: i / count }));
  expect(labels(people(3, 'Ada'), 92)).toMatchObject({ size: 2.5, count: 1 });
  expect(labels(people(3, 'Maximiliane1'), 51).size).toBe(1.7);
  // All on one spot
  const full = labels(people(8, 'Maximiliane1').map((g) => ({ ...g, at: 0.5 })), 92);
  expect(full).toMatchObject({ size: 1.7, count: 8, row: [0, 1, 2, 3, 4, 5, 6, 7] });
  expect(full.count * full.pitch).toBeLessThanOrEqual(17.6);
});
