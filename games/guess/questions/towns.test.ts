import { expect, it } from 'vitest';
import { distance, onMap, project, REGIONS, townPoints } from '../map/geo';
import { towns } from './towns';

it('asks for at least 45 towns, all of them on the map of Germany', () => {
  expect(towns.length).toBeGreaterThanOrEqual(45);
  for (const t of towns) {
    expect(t.map).toBe('germany');
    expect(onMap(project(t), REGIONS.germany), t.name).toBe(true);
    expect(t.id).toMatch(/^town-[a-z-]+$/);
    expect(t.text.length).toBeLessThanOrEqual(90);
    expect(t.fact.length, t.name).toBeLessThanOrEqual(140);
    expect(t.source).toMatch(/^https:\/\//);
  }
});

it('knows no place twice', () => {
  towns.forEach((a, i) => towns.slice(i + 1).forEach(b => expect(distance(a, b), `${a.name} ${b.name}`).toBeGreaterThan(5)));
});

it('gives points for shorter distances than on the map of the world', () => {
  expect(townPoints(0)).toBe(100);
  expect(townPoints(50)).toBeCloseTo(75.7, 0);
  expect(townPoints(150)).toBeCloseTo(43.5, 0);
  expect(townPoints(400)).toBeCloseTo(10.8, 0);
});
