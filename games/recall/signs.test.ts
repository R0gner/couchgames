import { expect, test } from 'vitest';
import { gridOf, type Op } from './grid';
import { compared, keyOf, originalOf, type Packed } from './original';
import { content } from './questions/index';
import { score } from './score';
import type { Sign } from './types';

const pictures = import.meta.glob<string>('./signs/*.svg', { eager: true, query: '?raw', import: 'default' });
const packed = Object.assign({}, ...Object.values(import.meta.glob<Record<string, Packed>>('./originals/*.json', { eager: true, import: 'default' }))) as Record<string, Packed>;
const signs: readonly Sign[] = [...content.draft('de'), ...content.draft('en').filter((s) => !content.draft('de').some((g) => g.id === s.id))];

test('every sign has its picture, its grid and nothing that does not belong to one', () => {
  for (const s of signs) {
    const svg = pictures[`./signs/${s.id}.svg`];
    expect(svg, `${s.id}: the SVG`).toBeTruthy();
    expect(packed[s.id]?.hash, `${s.id}: run node tools/signs.mjs`).toBe(keyOf(s, svg!));
  }
  const ids = signs.map((s) => s.id).sort();
  expect(new Set(ids).size).toBe(ids.length);
  expect(Object.keys(packed).sort()).toEqual(ids);
  expect(Object.keys(pictures).map((p) => p.slice(8, -4)).sort()).toEqual(ids);
});

test('every sign is written down as it should be', () => {
  for (const s of signs) {
    expect(s.id, s.id).toMatch(new RegExp(`^${s.kind}-[a-z0-9-]+$`));
    expect(s.paints.length, s.id).toBeGreaterThan(0);
    expect(s.paints.length, s.id).toBeLessThanOrEqual(5);
    for (const p of s.paints) expect(p, s.id).toMatch(/^#[0-9a-f]{6}$/);
    expect(new Set(s.paints).size, s.id).toBe(s.paints.length);
    expect(s.paints, s.id).not.toContain('#ffffff');
    expect(s.text.length, s.text).toBeLessThanOrEqual(48);
    expect(s.text, s.id).not.toMatch(/[.!?]$/);
    expect(s.from.page, s.id).toMatch(/^https:\/\//);
    if (s.fact) { expect(s.fact.text.length, s.fact.text).toBeLessThanOrEqual(150); expect(s.fact.source, s.id).toMatch(/^https:\/\//); }
    expect(!!s.paper, s.id).toBe(s.kind === 'flag');
  }
});

const circle = (x: number, y: number, r: number): number[] => Array.from({ length: 41 }, (_, i) => [Math.round(x + r * Math.cos(i / 6.4)), Math.round(y + r * Math.sin(i / 6.4))]).flat();
const points = (id: string, ops: Op[]): number => { const s = signs.find((q) => q.id === id)!; return score(originalOf(s, packed[id]!), compared(s, gridOf(ops))).points; };

test('a good drawing gets a lot, a poor one something, nothing for nothing', () => {
  const rings = [170, 390, 610, 830].map((x): Op => ({ c: 1, b: 1, p: circle(x, 500, 140) }));
  expect(points('logo-audi', rings)).toBeGreaterThan(75);
  expect(points('logo-audi', rings.slice(1))).toBeLessThan(points('logo-audi', rings));
  expect(points('logo-audi', [{ c: 1, b: 1, p: circle(500, 500, 300) }])).toBeLessThan(30);
  expect(points('logo-audi', [])).toBe(0);
});

const scribble: Op = { c: 1, b: 1, p: Array.from({ length: 160 }, (_, i) => [Math.round(500 + 400 * Math.sin(i * 0.31) * Math.cos(i * 0.07)), Math.round(500 + 370 * Math.sin(i * 0.43 + 1))]).flat() };
// Each comparison takes a tenth of a second and there are many signs, so one kind after the other
test.each(['logo', 'road', 'flag', 'symbol'] as const)('a scribble is next to nothing, whatever it should have been: %s', (kind) => {
  const some = signs.filter((s) => s.kind === kind);
  expect(some.length).toBeGreaterThan(20);
  for (const s of some) expect(points(s.id, [scribble]), s.id).toBeLessThan(40);
});

test('where and how big somebody draws makes no difference', () => {
  const at = (x: number, r: number): Op[] => [0, 1, 2, 3].map((i): Op => ({ c: 1, b: 0, p: circle(x + i * 1.55 * r, 300 + r, r) }));
  expect(Math.abs(points('logo-audi', at(160, 80)) - points('logo-audi', at(190, 120)))).toBeLessThan(15);
});

test('poured paint stays inside of a line with a small gap, and outside it goes everywhere', () => {
  const ring: Op = { c: 1, b: 0, p: circle(500, 500, 250).slice(0, -2) }, full = gridOf([ring, { c: 2, x: 500, y: 500 }]).c, out = gridOf([ring, { c: 2, x: 20, y: 20 }]).c;
  expect(full[100 * 200 + 100]).toBe(2);
  expect(full[0]).toBe(0);
  expect(out[0]).toBe(2);
});

test('on the paper of a flag the edge is no line, and one colour all over is nothing', () => {
  const whole = (c: number): Op => ({ c, x: 500, y: 300 }), stripe = (y: number, c: number): Op => ({ c, b: 1, p: [0, y, 1000, y] });
  expect(points('flag-turkey', [])).toBe(0);
  expect(points('flag-turkey', [whole(1)])).toBe(0);
  expect(points('flag-turkey', [whole(1), { c: 0, b: 1, p: circle(420, 333, 90) }])).toBeGreaterThan(25);
  expect(points('flag-austria', [stripe(222, 1), stripe(444, 1), { c: 1, x: 500, y: 50 }, { c: 1, x: 500, y: 600 }])).toBeGreaterThan(80);
  expect(points('flag-austria', [stripe(333, 1), whole(1)])).toBeLessThan(30);
});
