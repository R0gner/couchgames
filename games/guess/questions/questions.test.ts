import { expect, test } from 'vitest';
import { questions } from './index';

test('every question has an id of its own', () => {
  expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
});
