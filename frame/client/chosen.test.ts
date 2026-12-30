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

test('a phone that has not kept what there was to choose from gets what is said to be new', () => {
  const now = { ...kinds('a', 'new', 'b', 'c'), fresh: ['new'] };
  expect(chosen(now, { kinds: ['a', 'b', 'c'], length: 15 } as Kept)).toEqual(['a', 'new', 'b', 'c']);
  expect(chosen(now, { kinds: ['a', 'b'] } as Kept)).toEqual(['a', 'new', 'b']);
  expect(chosen(now, { kinds: ['a'] } as Kept)).toEqual(['a']);
  // And once it was switched off here it stays off
  expect(chosen(now, keep([now], { kinds: ['a', 'b', 'c'] }))).toEqual(['a', 'b', 'c']);
});
