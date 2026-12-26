import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { countryBox, countryName, isCountry } from '../map/countries';
import { countries } from './countries';

it('has enough flags and outlines', () => {
  expect(countries.filter(q => q.show === 'flag').length).toBeGreaterThanOrEqual(45);
  expect(countries.filter(q => q.show === 'outline').length).toBeGreaterThanOrEqual(30);
});

it('asks only for countries that can be hit, and has their flags', () => {
  for (const q of countries) {
    expect(isCountry(q.country)).toBe(true);
    expect(q.name).toBe(countryName(q.country));
    const box = countryBox(q.country);
    expect(Math.max(box.right - box.left, box.bottom - box.top) * 360, q.name).toBeGreaterThan(2);
    expect(q.fact.length).toBeLessThanOrEqual(140);
    expect(q.id).toBe(`${q.show}-${q.country.toLowerCase()}`);
    if (q.show === 'flag') expect(existsSync(new URL(`../flags/${q.country.toLowerCase()}.svg`, import.meta.url)), q.name).toBe(true);
  }
});
