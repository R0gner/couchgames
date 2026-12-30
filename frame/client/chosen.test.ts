import { expect, test } from 'vitest';
import type { Choice } from '../../games/views';
import { chosen, keep, type Kept } from './chosen';

const kinds = (...values: string[]): Choice => ({ key: 'kinds', title: '', options: values.map((value) => ({ value, name: value })), several: String });
const length: Choice = { key: 'length', title: '', options: [{ value: 10, name: '10' }, { value: 15, name: '15', usual: true }] };

test('everything is on at first, and what was switched off stays off', () => {
  expect(chosen(kinds('a', 'b', 'c'), {} as Kept)).toEqual(['a', 'b', 'c']);
  expect(chosen(kinds('a', 'b', 'c'), keep([kinds('a', 'b', 'c')], { kinds: ['a', 'c'] }))).toEqual(['a', 'c']);
  expect(chosen(length, {} as Kept)).toBe(15);
  expect(chosen(length, { length: 10 } as Kept)).toBe(10);
  expect(chosen(length, { length: 99 } as Kept)).toBe(15);
});

test('a kind that has come since then is on, unless only a few were', () => {
  const then = kinds('a', 'b', 'c', 'gone'), now = kinds('a', 'new', 'b', 'c');
  expect(chosen(now, keep([then], { kinds: ['a', 'b', 'c', 'gone'], length: 15 }))).toEqual(['a', 'new', 'b', 'c']);
  expect(chosen(now, keep([then], { kinds: ['a', 'c', 'gone'] }))).toEqual(['a', 'new', 'c']);
  expect(chosen(now, keep([then], { kinds: ['b'] }))).toEqual(['b']);
  expect(chosen(now, keep([then], { kinds: ['gone'] }))).toEqual(['a', 'new', 'b', 'c']);
});

test('several kinds that have become one are off only if all of them were', () => {
  const now: Choice = { ...kinds('ab', 'c', 'new'), options: [{ value: 'ab', name: '', before: ['a', 'b'] }, { value: 'c', name: '' }, { value: 'new', name: '' }] }, then = kinds('a', 'b', 'c', 'd');
  expect(chosen(now, keep([then], { kinds: ['b', 'c', 'd'] }))).toEqual(['ab', 'c', 'new']);
  expect(chosen(now, keep([then], { kinds: ['c', 'd'] }))).toEqual(['c']);
  expect(chosen(now, keep([then], { kinds: ['c'] }))).toEqual(['c']);
  expect(chosen(now, keep([then], { kinds: ['a', 'b', 'd'] }))).toEqual(['ab', 'new']);
  // Phones that have not kept what there was to choose from
  expect(chosen(now, { kinds: ['a'] } as Kept)).toEqual(['ab']);
  // And from now on it is as it was chosen here
  expect(chosen(now, keep([now], { kinds: ['c'] }))).toEqual(['c']);
});
