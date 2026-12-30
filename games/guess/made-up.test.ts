/** The sentences of the questions that chance makes up. Those that are written down are in questions/limits.test.ts. */
import { expect, test } from 'vitest';
import { TRANSLATED, type Language } from '../../frame/content';
import { amountMaker } from './amounts/make';
import { randomFrom, sceneNames } from './amounts/scenes';
import { drawingsIn } from './draw/shapes';
import { kindOf } from './kinds';
import { secondsMaker } from './seconds/make';
import * as seconds from './seconds/texts/index';
import type { Question } from './types';

const LANGUAGES: readonly Language[] = ['de', ...TRANSLATED];
const all = (language: Language): Question[] => {
  const amount = amountMaker(randomFrom(3), language), second = secondsMaker(randomFrom(3), language);
  return [...drawingsIn(language), ...sceneNames.map((_, n) => amount(null, n)), ...Array.from({ length: 100 }, (_, n) => second(null, n))];
};
const years = (text = ''): string[] => text.match(/\b1[789]\d\d\b/g) ?? [];

test.each(LANGUAGES)('%s: each has a sentence of 140 characters at most, and the answer brings it', (language) => {
  for (const q of all(language)) {
    expect(q.fact, q.id).toMatch(/\.$/);
    expect(q.fact!.length, q.fact).toBeLessThanOrEqual(140);
    expect(kindOf(q).answer(q).fact).toBe(q.fact);
  }
});

test('the same chance tells the same in every language', () => {
  const lists = LANGUAGES.map(all);
  for (const list of lists) list.forEach((q, i) => expect(years(q.fact), q.id).toEqual(years(lists[0]![i]!.fact)));
  expect(new Set(LANGUAGES.map((language) => seconds.textsIn[language].secondsFacts.length)).size).toBe(1);
  expect(new Set(lists[0]!.filter((q) => q.kind === 'seconds').map((q) => q.fact)).size).toBe(seconds.textsIn.de.secondsFacts.length);
});
