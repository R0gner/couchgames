import { expect, test } from 'vitest';
import { numbers } from './numbers';

test('there are enough, and many about old prices', () => {
  expect(numbers.length).toBeGreaterThanOrEqual(60);
  expect(numbers.filter((q) => q.id.startsWith('price-')).length).toBeGreaterThanOrEqual(12);
});

test('every id and every question is there only once', () => {
  expect(new Set(numbers.map((q) => q.id)).size).toBe(numbers.length);
  expect(new Set(numbers.map((q) => q.text)).size).toBe(numbers.length);
});

test.each(numbers.map((q) => [q.id, q] as const))('%s fits on the screen and can be typed in', (_id, q) => {
  expect(q.id).toMatch(/^[a-z0-9-]+$/);
  expect(q.text.length).toBeLessThanOrEqual(90);
  expect(q.text).toMatch(/\?$/);
  expect(q.fact.length).toBeLessThanOrEqual(140);
  expect(q.fact).toMatch(/[.!]$/);
  expect(q.unit.length).toBeGreaterThan(0);
  expect(Number.isInteger(q.answer) && q.answer >= 1 && q.answer <= 999999).toBe(true);
  expect(new URL(q.source).protocol).toBe('https:');
  // The question must not say the answer
  expect(q.text.replace(/\./g, '').match(/\d+/g) ?? []).not.toContain(String(q.answer));
});

test('percentages count by distance, everything else by ratio', () => {
  for (const q of numbers) expect(typeof q.scale === 'object', q.id).toBe(q.unit === 'Prozent');
});
