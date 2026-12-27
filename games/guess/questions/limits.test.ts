/** The limits of everything that is written down, in every language. A new file with questions needs no test of its own. */
import { existsSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import type { Language } from '../../../frame/content';
import { countryBox, countryName, isCountry } from '../map/countries';
import { REGIONS, distance, onMap, project } from '../map/geo';
import { sortOf, type Sort } from '../pick';
import type { PlaceQuestion, WrittenQuestion } from '../types';
import { RIGHT, SHOWN, wordPoints } from '../words/match';
import { content } from './index';

const LICENSES = /^(Public domain|CC0|CC BY(-SA)? \d\.\d( [a-z]{2})?)$/;
/** What a file of questions/ exports, tested for real although the types say so already: nothing may be undefined */
const there = (folder: string, file: string): boolean => existsSync(new URL(`../${folder}/${file}`, import.meta.url));
const LANGUAGES: readonly Language[] = ['de', 'en'];
const languageOf = (q: WrittenQuestion): Language => q.language ?? 'de';
const PERCENT: Readonly<Record<Language, string>> = { de: 'Prozent', en: 'percent' };
/** 160.000 in German, 160,000 in English */
const numbersIn = (text: string): number[] => (text.replace(/(\d)[.,](?=\d{3})/g, '$1').match(/\d+/g) ?? []).map(Number);
const thisYear = new Date().getFullYear();

/** The longest text for each, 90 if it is not here */
const LONGEST: Partial<Record<Sort, number>> = { riddle: 140, word: 50 };

function checkPlace(q: PlaceQuestion): void {
  expect(q.id).toMatch(q.picture ? /^place-/ : /^(town|riddle)-/);
  expect(q.name.trim()).not.toBe('');
  // The map of the world ends there
  expect(q.lat).toBeGreaterThanOrEqual(-60);
  expect(q.lat).toBeLessThanOrEqual(80);
  expect(Math.abs(q.lon)).toBeLessThanOrEqual(180);
  if (sortOf(q) === 'town') expect(['germany', 'world']).toContain(q.map);
  if (q.map === 'germany') expect(onMap(project(q), REGIONS.germany)).toBe(true);
  if (sortOf(q) === 'riddle') for (const word of q.name.split(/[^\p{L}]+/u).filter((w) => w.length > 5 && /^\p{Lu}/u.test(w))) expect(q.text).not.toContain(word);
}

/** What is special about each kind */
function checkKind(q: WrittenQuestion): void {
  switch (q.kind) {
    case 'number':
      expect(Number.isInteger(q.answer) && q.answer >= 1 && q.answer <= 999_999, 'a whole number that can be typed in').toBe(true);
      expect(q.unit.trim()).not.toBe('');
      expect(numbersIn(q.text), 'the question says the answer').not.toContain(q.answer);
      expect(typeof q.scale === 'object', 'percentages have a span, everything else is ratio').toBe(q.unit === PERCENT[languageOf(q)]);
      if (typeof q.scale === 'object') expect(q.scale.span).toBeGreaterThan(0);
      return;
    case 'place': checkPlace(q); return;
    case 'year':
      expect(Number.isInteger(q.year) && q.year >= 1000 && q.year <= thisYear, 'a year that can be typed in').toBe(true);
      expect(q.text, 'the question says a year').not.toMatch(/\d{4}/);
      return;
    case 'country':
      expect(isCountry(q.country)).toBe(true);
      expect(q.name).toBe(countryName(q.country, languageOf(q)));
      expect(q.id).toBe(`${q.show}-${q.country.toLowerCase()}`);
      if (q.show === 'flag') expect(there('flags', `${q.country.toLowerCase()}.svg`), 'the flag is missing').toBe(true);
      { const box = countryBox(q.country); expect(Math.max(box.right - box.left, box.bottom - box.top) * 360, 'too small to be hit').toBeGreaterThan(2); }
      return;
    case 'age':
      expect(Number.isInteger(q.answer) && q.answer >= 1 && q.answer <= 120).toBe(true);
      expect(q.name.trim()).not.toBe('');
      expect(q.text, 'the question says a year').not.toMatch(/\d{4}/);
      expect(numbersIn(q.text), 'the question says the answer').not.toContain(q.answer);
      return;
    case 'word':
      for (const right of [q.answer].concat(q.also ?? [])) {
        expect(right.length).toBeLessThanOrEqual(SHOWN);
        expect(wordPoints(q, right), right).toBe(RIGHT);
      }
      return;
    case 'sound':
      expect(there('sounds', q.file), 'the file is missing').toBe(true);
      expect(new Set(q.options).size).toBe(4);
      expect(q.options).toHaveLength(4);
      expect(q.options).toContain(q.answer);
      for (const o of q.options) expect(o.length).toBeLessThanOrEqual(26);
      expect(q.author.trim()).not.toBe('');
      expect(q.license).toMatch(LICENSES);
      expect(q.origin).toMatch(/^https:\/\//);
  }
}

describe.each(LANGUAGES)('%s', (language) => {
  const questions = content.draft(language);

  test.each(questions.map((q) => [q.id, q] as const))('%s', (_id, q) => {
    expect(languageOf(q)).toBe(language);
    expect(q.id).toMatch(/^[a-z0-9-]{3,60}$/);
    expect(q.text.trim()).toBe(q.text);
    expect(q.text.length, `the text has ${q.text.length} characters`).toBeLessThanOrEqual(LONGEST[sortOf(q)] ?? 90);
    expect(q.text).toMatch(q.kind === 'word' ? / \.\.\.$/ : /\?$/);
    expect(q.fact.length, `the fact has ${q.fact.length} characters`).toBeLessThanOrEqual(140);
    expect(q.fact).toMatch(/[.!?“”]$/);
    expect(new URL(q.source).protocol).toBe('https:');
    if ('picture' in q && q.picture) {
      expect(there('pictures', q.picture.file), 'the picture is missing').toBe(true);
      expect(q.picture.author.trim()).not.toBe('');
      expect(q.picture.license).toMatch(LICENSES);
      expect(q.picture.origin).toMatch(/^https:\/\//);
    }
    checkKind(q);
  });

  test('nothing is asked twice', () => {
    // With a picture or a sound the same words may ask for something else
    const words = questions.filter((q) => ['number', 'town', 'riddle', 'word'].includes(sortOf(q)) || (q.kind === 'year' && !q.picture)).map((q) => q.text.toLowerCase());
    expect(words.filter((t, i) => words.indexOf(t) !== i)).toEqual([]);
    for (const sort of ['photo', 'town', 'riddle'] as const) {
      const all = questions.filter((q) => sortOf(q) === sort) as PlaceQuestion[];
      const same = all.flatMap((a, i) => all.slice(i + 1).filter((b) => distance(a, b) < 1).map((b) => `${a.id} ${b.id}`));
      expect(same).toEqual([]);
    }
    const files = questions.flatMap((q) => { if ('picture' in q && q.picture) return [q.picture.file]; return q.kind === 'sound' ? [q.file] : []; });
    expect(files.filter((f, i) => files.indexOf(f) !== i)).toEqual([]);
  });
});
