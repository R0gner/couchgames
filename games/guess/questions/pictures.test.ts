import { readdirSync, readFileSync, statSync } from 'node:fs';
import { expect, test } from 'vitest';
import { ages as firstAges } from './ages';
import { moreAges, morePeople } from './more-people-a';
import { morePlaces } from './more-places';
import { morePlacesA } from './more-places-a';
import { moreThen } from './more-then-1';
import { morePhotoYears } from './more-years-2';
import { places as firstPlaces } from './places';
import { people as firstPeople } from './who';
import { years as firstYears } from './years';

const places = [...firstPlaces, ...morePlaces, ...morePlacesA];
const years = [...firstYears, ...morePhotoYears, ...moreThen];
const ages = [...firstAges, ...moreAges];
const people = [...firstPeople, ...morePeople];
const folder = new URL('../pictures/', import.meta.url);
const all = [...places, ...years, ...ages, ...people].map((q) => ({ ...q, picture: q.picture! }));
const LICENSES = /^(Public domain|CC0|CC BY(-SA)? \d\.\d( [a-z]{2})?)$/;

/** Width and height of a WebP file, and which chunks it has */
function webp(file: string) {
  const b = readFileSync(new URL(file, folder));
  expect(b.toString('latin1', 0, 4) + b.toString('latin1', 8, 12)).toBe('RIFFWEBP');
  const chunks: string[] = [];
  let width = 0;
  for (let at = 12; at + 8 <= b.length; at += 8 + b.readUInt32LE(at + 4) + (b.readUInt32LE(at + 4) % 2)) {
    const kind = b.toString('latin1', at, at + 4);
    chunks.push(kind);
    if (kind === 'VP8 ') width = b.readUInt16LE(at + 14) & 0x3fff;
    if (kind === 'VP8L') width = (b.readUInt16LE(at + 9) & 0x3fff) + 1;
  }
  return { width, chunks };
}

test('every picture has a question, and only an age and a name are asked with the same one', () => {
  const files = readdirSync(folder).filter((f) => !f.startsWith('.')).sort();
  expect(Array.from(new Set(all.map((q) => q.picture.file))).sort()).toEqual(files);
  const others = [...places, ...years, ...ages].map((q) => q.picture!.file);
  expect(new Set(others).size).toBe(others.length);
});

test('pictures are small enough and carry no metadata', () => {
  let sum = 0;
  // Each file once: an age and a name may share one
  for (const file of Array.from(new Set(all.map((q) => q.picture.file)))) {
    const { size } = statSync(new URL(file, folder));
    const { width, chunks } = webp(file);
    sum += size;
    expect(size, file).toBeLessThanOrEqual(250 * 1024);
    expect(width, file).toBeGreaterThan(500);
    expect(width, file).toBeLessThanOrEqual(1600);
    expect(chunks.filter((c) => c === 'EXIF' || c === 'XMP '), file).toEqual([]);
  }
  expect(sum).toBeLessThanOrEqual(45 * 1024 * 1024);
});

test('ids are there once and say what kind they are', () => {
  expect(new Set(all.map((q) => q.id)).size).toBe(all.length);
  for (const q of all) expect(q.id).toMatch(new RegExp(`^${q.kind}-[a-z0-9-]+$`));
});

test('everything is filled in and short enough, with a free licence', () => {
  for (const q of all) {
    for (const text of [q.text, q.fact, q.picture.author]) expect(text.trim(), q.id).not.toBe('');
    expect(q.text.length, q.id).toBeLessThanOrEqual(90);
    expect(q.fact.length, q.id).toBeLessThanOrEqual(140);
    expect(q.source, q.id).toMatch(/^https:\/\//);
    expect(q.picture.origin, q.id).toMatch(/^https:\/\//);
    expect(q.picture.license, q.id).toMatch(LICENSES);
  }
});

test('places are on the map, which ends at 60 degrees south', () => {
  for (const q of places) {
    expect(q.name.trim(), q.id).not.toBe('');
    expect(q.lat, q.id).toBeGreaterThanOrEqual(-60);
    expect(q.lat, q.id).toBeLessThanOrEqual(80);
    expect(Math.abs(q.lon), q.id).toBeLessThanOrEqual(180);
  }
});

test('years are in range, and the question does not say them', () => {
  for (const q of years) {
    expect(Number.isInteger(q.year), q.id).toBe(true);
    expect(q.year, q.id).toBeGreaterThanOrEqual(1000);
    expect(q.year, q.id).toBeLessThanOrEqual(new Date().getFullYear());
    expect(q.text, q.id).not.toMatch(/\d{4}/);
  }
});

test('ages are possible, and the question names the person but no year', () => {
  for (const q of ages) {
    expect(Number.isInteger(q.answer), q.id).toBe(true);
    expect(q.answer, q.id).toBeGreaterThanOrEqual(1);
    expect(q.answer, q.id).toBeLessThanOrEqual(120);
    expect(q.text, q.id).toContain(q.name);
    expect(q.text, q.id).not.toMatch(/\d/);
  }
});
