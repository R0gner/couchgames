import { describe, expect, it } from 'vitest';
import { borderDistance, countryAt, countryBox, countryName, countryPoints, isCountry, outline } from './countries';
import { project } from './geo';

const at = (lat: number, lon: number, degrees = 0) => countryAt(project({ lat, lon }), degrees / 360);

describe('countryAt', () => {
  it('finds the country below the finger', () => {
    const places: [number, number, string][] = [
      [51, 10, 'DE'], [46.5, 2.5, 'FR'], [-10, -75, 'PE'], [62, 100, 'RU'], [68, -178, 'RU'], [64, -150, 'US'], [40, -100, 'US'],
      [45.2, 34.3, 'UA'], [-29.5, 28.3, 'LS'], [-29, 24, 'ZA'], [43.93, 12.46, 'SM'], [36, 138, 'JP'], [72, -40, 'GL'], [9.5, 46, 'SO'], [35.25, 33.5, 'CY'],
    ];
    for (const [lat, lon, code] of places) expect(at(lat, lon), code).toBe(code);
  });
  it('is generous at the coast and with small countries, but not in the middle of the sea', () => {
    expect(at(35.9, 14.9, 3)).toBe('MT');
    expect(at(49.6, 5.5, 2.5)).not.toBeNull();
    expect(at(49.4, 6.2, 2.5)).toBe('LU');
    expect(at(65, -26, 3)).toBe('IS');
    expect(at(30, -45, 4)).toBeNull();
    expect(at(30, -45)).toBeNull();
  });
});

describe('distance between borders', () => {
  it('is nothing for neighbours', () => {
    for (const [a, b] of [['DE', 'FR'], ['DE', 'DK'], ['ES', 'PT'], ['US', 'CA'], ['CN', 'RU'], ['ZA', 'LS'], ['IT', 'SM'], ['UA', 'RU']] as const) {
      expect(borderDistance(a, b), a + b).toBe(0);
      expect(borderDistance(b, a), b + a).toBe(0);
    }
  });
  it('counts only the main part: France is no neighbour of Brazil', () => {
    expect(borderDistance('FR', 'BR')).toBeGreaterThan(3000);
    expect(borderDistance('ES', 'MA')).toBeLessThan(50);
    expect(borderDistance('DE', 'IT')).toBeGreaterThan(40);
    expect(borderDistance('DE', 'IT')).toBeLessThan(150);
    expect(borderDistance('NZ', 'AU')).toBeGreaterThan(1200);
  });
  it('gives points', () => {
    expect(countryPoints('PE', 'PE')).toBe(100);
    expect(countryPoints('PE', 'BR')).toBe(60);
    expect(countryPoints('PE', 'AR')).toBeGreaterThan(30);
    expect(countryPoints('PE', 'JP')).toBeLessThan(2);
  });
});

it('knows names, and what is no country', () => {
  expect(countryName('CN')).toBe('China');
  expect(countryName('US')).toBe('USA');
  expect(countryName('SO')).toBe('Somalia');
  expect(countryName('CY')).toBe('Zypern');
  for (const nonsense of ['', 'de', '-99', 'XX', '__proto__', null, 5, {}, ['DE']]) expect(isCountry(nonsense)).toBe(false);
});

it('leaves out of the outline what is far away', () => {
  const usa = countryBox('US'), france = countryBox('FR');
  expect(usa.bottom).toBeLessThan(project({ lat: 24, lon: 0 }).y);
  expect(usa.left).toBeGreaterThan(project({ lat: 0, lon: -126 }).x);
  expect(france.right - france.left).toBeLessThan(16 / 360);
  expect(outline('IT').path).toMatch(/^M[\d.]+ [\d.]+L.+Z$/);
});
