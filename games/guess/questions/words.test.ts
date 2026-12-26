import { expect, test } from 'vitest';
import { RIGHT, SHOWN, checkWord, wordPoints } from '../words/match';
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
  for (const q of words) for (const other of words) if (other !== q) expect(wordPoints(q, other.answer), `${q.text} ${other.answer}`).toBeLessThan(RIGHT);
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
