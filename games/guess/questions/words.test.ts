import { expect, test } from 'vitest';
import type { WordQuestion } from '../types';
import { ALMOST, RIGHT, SHOWN, checkWord, wordPoints } from '../words/match';
import { content } from './index';
import { moreWords } from './more-words';
import { moreWords2 } from './more-words-2';
import { words as first } from './words';

const words = first.concat(moreWords, moreWords2);

test('there are enough, every one only once', () => {
  expect(words.length).toBeGreaterThanOrEqual(160);
  for (const of of ['id', 'text', 'answer', 'fact'] as const) expect(new Set(words.map((q) => q[of])).size, of).toBe(words.length);
});

test.each(words.map((q) => [q.id, q] as const))('%s fits on phone and TV', (_id, q) => {
  expect(q.id).toMatch(/^word-[a-z-]+$/);
  // One line above the keyboard of a phone on its side
  expect(q.text.length).toBeLessThanOrEqual(50);
  expect(q.text).toMatch(/ \.\.\.$/);
  expect(q.fact.length).toBeLessThanOrEqual(140);
  expect(q.fact).toMatch(/[.!]$/);
  expect(new URL(q.source).protocol).toBe('https:');
  for (const right of [q.answer].concat(q.also ?? [])) {
    expect(right.length).toBeLessThanOrEqual(SHOWN);
    expect(right.split(' ').length).toBeLessThanOrEqual(7);
    expect(wordPoints(q, right), right).toBe(RIGHT);
  }
});

test('nobody is right with the ending of another one', () => {
  // The second film about Kevin is just as right, and an article more or less does not matter
  const fine = ['word-kevin: in New York', 'word-sofie: der Welt', 'word-titanic: Welt'];
  const clashes = words.flatMap((q) => words.filter((other) => other !== q && wordPoints(q, other.answer) === RIGHT).map((other) => `${q.id}: ${other.answer}`));
  expect(clashes.filter((c) => !fine.includes(c))).toEqual([]);
});

test('the whole proverb, typed from its first word to its last, is right', () => {
  for (const q of words) for (const right of [q.answer].concat(q.also ?? [])) {
    const typed = checkWord(q.text.replace('...', right));
    expect(typed && wordPoints(q, typed), `${q.text} ${right}`).toBe(RIGHT);
  }
});

test('every new one knows its era', () => {
  for (const q of moreWords2) expect(q.era, q.id).toBeGreaterThan(1500);
});

test('the same goes for proverbs in English, with English articles', () => {
  const english = content.draft('en').filter((q): q is WordQuestion => q.kind === 'word');
  expect(english.length).toBeGreaterThan(0);
  for (const q of english) {
    expect(q.id).toMatch(/^word-en-[a-z-]+$/);
    for (const right of [q.answer].concat(q.also ?? [])) {
      expect(right.split(' ').length).toBeLessThanOrEqual(7);
      expect(wordPoints(q, checkWord(q.text.replace('...', right))!), `${q.text} ${right}`).toBe(RIGHT);
    }
    for (const other of english) if (other !== q) expect(wordPoints(q, other.answer), `${q.id}: ${other.answer}`).not.toBe(RIGHT);
  }
  const mice = english.find((q) => q.id === 'word-en-mice')!;
  expect([wordPoints(mice, 'mice will play'), wordPoints(mice, 'The mise will play!'), wordPoints(mice, 'the dog will play'), wordPoints(mice, 'you will')]).toEqual([RIGHT, RIGHT, ALMOST, 0]);
});
