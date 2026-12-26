import { expect, test } from 'vitest';
import { distance, onMap, project, REGIONS } from '../map/geo';
import { places } from './places';
import { riddles } from './riddles';

test('there are enough, about half of them in Germany', () => {
  expect(riddles.length).toBeGreaterThanOrEqual(30);
  const home = riddles.filter((q) => q.map === 'germany').length;
  expect(Math.abs(home - riddles.length / 2)).toBeLessThan(3);
  for (const of of ['id', 'text', 'name', 'fact'] as const) expect(new Set(riddles.map((q) => q[of])).size, of).toBe(riddles.length);
});

test.each(riddles.map((q) => [q.id, q] as const))('%s can be read and found', (_id, q) => {
  expect(q.id).toMatch(/^riddle-[a-z-]+$/);
  expect(q.picture).toBeUndefined();
  expect(q.text.length).toBeLessThanOrEqual(140);
  expect(q.text).toMatch(/\?$/);
  expect(q.fact.length).toBeLessThanOrEqual(140);
  expect(q.fact).toMatch(/[.!]$/);
  expect(new URL(q.source).protocol).toBe('https:');
  if (q.map === 'germany') expect(onMap(project(q), REGIONS.germany)).toBe(true);
  // Not what the photos already ask for
  for (const p of places) expect(distance(p, q), p.name).toBeGreaterThan(5);
});

test('the riddle does not say the answer', () => {
  for (const q of riddles) for (const word of q.name.split(/[^\p{L}]+/u).filter((w) => w.length > 5 && /^\p{Lu}/u.test(w))) expect(q.text, q.id).not.toContain(word);
});
