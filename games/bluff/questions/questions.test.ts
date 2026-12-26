/** The limits of everything that is written down. A new file with questions needs no test of its own. */
import { expect, test } from 'vitest';
import { checkLie, clean, sameAnswer, tooClose } from '../compare';
import { LONGEST } from '../shared';
import { questions } from './index';

test('there are enough, and every id is there once', () => {
  expect(questions.length).toBeGreaterThanOrEqual(40);
  expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
  expect(new Set(questions.map((q) => q.truth)).size, 'a truth that comes twice is recognised').toBe(questions.length);
});

test.each(questions.map((q) => [q.id, q] as const))('%s', (id, q) => {
  expect(id).toMatch(/^bluff-[a-z0-9-]+$/);
  expect(q.text.split('...'), 'one gap').toHaveLength(2);
  expect(q.text.length).toBeLessThanOrEqual(100);
  expect(q.fact.length).toBeLessThanOrEqual(110);
  expect(q.fact).toMatch(/[.!]$/);
  expect(q.source).toMatch(/^https:\/\/\S+$/);
  const all = [q.truth, ...q.lies];
  expect(all).toHaveLength(4);
  for (const a of all) {
    expect(checkLie(a)).toBe(clean(a));
    expect(a.length).toBeLessThanOrEqual(LONGEST);
    expect(a, 'nothing that would be taken away').toBe(a.trim().replace(/[.!?]$/, ''));
  }
  expect(tooClose(q, q.truth)).toBe(true);
  for (const lie of q.lies) expect(tooClose(q, lie), `${lie} means the truth`).toBe(false);
  q.lies.forEach((a, i) => q.lies.slice(i + 1).forEach((b) => expect(sameAnswer(a, b), `${a}, ${b}`).toBe(false)));
  // Nor does the question give it away
  if (id !== 'bluff-bielefeld') expect(tooClose({ truth: q.truth }, q.text), 'the question says the truth').toBe(false);
});
