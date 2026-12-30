import { expect, test } from 'vitest';
import type { Choice } from '../../games/views';
import { chosen, keep, type Kept } from './chosen';

const kinds = (...values: string[]): Choice => ({ key: 'kinds', title: '', options: values.map((value) => ({ value, name: value })), several: String });
const length: Choice = { key: 'length', title: '', options: [{ value: 10, name: '10' }, { value: 15, name: '15', usual: true }] };

test('everything is on at first, and what was switched off stays off', () => {
  expect(chosen(kinds('a', 'b', 'c'), {} as Kept)).toEqual(['a', 'b', 'c']);
  expect(chosen(kinds('a', 'b', 'c'), keep(kinds('a', 'b', 'c'), ['a', 'c'], {}))).toEqual(['a', 'c']);
  expect(chosen(length, {} as Kept)).toBe(15);
  expect(chosen(length, { length: 10 } as Kept)).toBe(10);
  expect(chosen(length, { length: 99 } as Kept)).toBe(15);
});

test('a kind that has come since then is on, unless only a few were', () => {
  const then = kinds('a', 'b', 'c', 'gone'), now = kinds('a', 'new', 'b', 'c');
  expect(chosen(now, keep(then, ['a', 'b', 'c', 'gone'], {}))).toEqual(['a', 'new', 'b', 'c']);
  expect(chosen(now, keep(then, ['a', 'c', 'gone'], {}))).toEqual(['a', 'new', 'c']);
  expect(chosen(now, keep(then, ['b'], {}))).toEqual(['b']);
  expect(chosen(now, keep(then, ['gone'], {}))).toEqual(['a', 'new', 'b', 'c']);
});

test('several kinds that have become one are off only if all of them were', () => {
  const now: Choice = { ...kinds('ab', 'c', 'new'), options: [{ value: 'ab', name: '', before: ['a', 'b'] }, { value: 'c', name: '' }, { value: 'new', name: '' }] }, then = kinds('a', 'b', 'c', 'd');
  expect(chosen(now, keep(then, ['b', 'c', 'd'], {}))).toEqual(['ab', 'c', 'new']);
  expect(chosen(now, keep(then, ['c', 'd'], {}))).toEqual(['c']);
  expect(chosen(now, keep(then, ['c'], {}))).toEqual(['c']);
  expect(chosen(now, keep(then, ['a', 'b', 'd'], {}))).toEqual(['ab', 'new']);
  // Phones that have not kept what there was to choose from
  expect(chosen(now, { kinds: ['a'] } as Kept)).toEqual(['ab']);
  // And from now on it is as it was chosen here
  expect(chosen(now, keep(now, ['c'], {}))).toEqual(['c']);
});

test('of a group every single one is chosen, and earlier only the group could be', () => {
  const part = (value: string, ...before: string[]) => ({ value, name: '', before: ['ab', ...before] });
  const now: Choice = { ...kinds(), options: [{ value: 'ab', name: '', parts: [part('a'), part('b', 'a')] }, { value: 'c', name: '' }] };
  expect(chosen(now, {})).toEqual(['a', 'b', 'c']);
  expect(chosen(now, keep(kinds('ab', 'c'), ['ab'], {}))).toEqual(['a', 'b']);
  expect(chosen(now, keep(kinds('ab', 'c'), ['c'], {}))).toEqual(['c']);
  // b was a part of a once, and is something of its own now
  expect(chosen(now, keep(kinds('a', 'c'), ['a'], {}))).toEqual(['a', 'b']);
  expect(chosen(now, keep(now, ['a', 'c'], {}))).toEqual(['a', 'c']);
});

const limit = (usual: number, formerly?: number): Choice => ({ key: 'limit', title: '', options: [0, 60, 30].map((value) => ({ value, name: '', usual: value === usual })), ...(formerly === undefined ? {} : { formerly }) });

test('a new usual one reaches every phone that has never chosen another one', () => {
  // Nothing was kept, the usual one was kept, and the one that was usual before phones kept that
  expect(chosen(limit(60), {})).toBe(60);
  expect(chosen(limit(60), keep(limit(0), 0, {}))).toBe(60);
  expect(chosen(limit(60, 0), { limit: 0 })).toBe(60);
  // And the next change as well
  expect(chosen(limit(30, 0), keep(limit(60, 0), 60, { limit: 0 }))).toBe(30);
});

test('what somebody has chosen stays, also if it was usual once or becomes it', () => {
  expect(chosen(limit(60, 0), { limit: 30 })).toBe(30);
  const none = keep(limit(60, 0), 0, { limit: 0 });
  expect(chosen(limit(60, 0), none)).toBe(0);
  expect(chosen(limit(30, 0), none)).toBe(0);
});

test('to change one thing decides nothing about the others', () => {
  const kept = keep(length, 10, { limit: 0 });
  expect(chosen(length, kept)).toBe(10);
  expect(chosen(limit(60, 0), kept)).toBe(60);
  expect(Object.keys(keep(length, 10, {})).sort()).toEqual(['length', 'usual']);
  expect(chosen(kinds('a', 'b', 'new'), keep(length, 10, keep(kinds('a', 'b'), ['a', 'b'], {})))).toEqual(['a', 'b', 'new']);
});

test('in another language something else may be usual', () => {
  const german: Choice = { key: 'show', title: '', formerly: 'off', options: [{ value: 'presenter', name: '', usual: true }, { value: 'music', name: '' }, { value: 'off', name: '' }] };
  const english: Choice = { ...german, options: [{ value: 'music', name: '', usual: true }, { value: 'off', name: '' }] };
  expect(chosen(english, keep(german, 'presenter', {}))).toBe('music');
  expect(chosen(german, keep(english, 'music', {}))).toBe('presenter');
  expect(chosen(german, keep(german, 'music', {}))).toBe('music');
  expect(chosen(english, keep(german, 'off', {}))).toBe('off');
});
