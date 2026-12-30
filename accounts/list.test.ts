import { expect, test } from 'vitest';
import { hash } from '../frame/hash';
import { added, daysOf, listFrom, markOf, merged, newer, type Days } from './list';

const DAY = 20_000;
const list = (days: Days) => listFrom(days, DAY)!;
const names = (days: Days) => Array.from(list(days).keys());

test('only what is an entry gets in, and never anything an object has by itself', () => {
  const bad = JSON.parse(`{"__proto__":5,"constructor":5,"toString":5,"a b":5,"x":5,"waytoolongforahash":5,"Upper1":5,"late":${DAY + 2},"half":1.5,"minus":-1,"text":"5","none":null,"good1":5,"tomorrow":${DAY + 1}}`);
  const all = listFrom(bad, DAY)!;
  expect(Array.from(all)).toEqual([['good1', 5], ['tomorrow', DAY + 1]]);
  expect(({} as Record<string, unknown>).good1).toBeUndefined();
  for (const none of [null, 5, 'x', [], [['aa', 1]], undefined]) expect(listFrom(none, DAY)).toBeNull();
});

test('the longest ago is first, and within a day it stays as it was', () => {
  expect(names({ cc: 9, bb: 7, aa: 9, dd: 7 })).toEqual(['bb', 'dd', 'cc', 'aa']);
  expect(Array.from(list(JSON.parse(JSON.stringify(daysOf(list({ zz: 9, bb: 7, aa: 9 }))))).keys())).toEqual(['bb', 'zz', 'aa']);
});

test('what an object would sort by itself are numbers of up to ten digits, and hashes of ids are none', () => {
  let numbers = 0;
  for (let i = 0; i < 200_000; i++) if (/^\d{1,10}$/.test(hash(`question-${i}`))) numbers++;
  expect(numbers).toBe(0);
});

test('together the later day counts, whatever comes in is the last of its day, and too many lose the oldest', () => {
  const both = merged(list({ aa: 5, bb: 7, cc: 7 }), list({ aa: 6, bb: 7, cc: 3, dd: 7 }));
  expect(Array.from(both)).toEqual([['aa', 6], ['cc', 7], ['bb', 7], ['dd', 7]]);
  const many = new Map(Array.from({ length: 20_000 }, (_, i) => [`q${i}`, 5] as [string, number]));
  const full = merged(many, list({ old1: 1, new1: 9 }));
  expect([full.size, full.has('old1'), full.has('q0'), full.get('new1')]).toEqual([20_000, false, false, 9]);
});

test('what is new since the last time: later days, and what is at the end again', () => {
  const before = list({ aa: 5, bb: 7, cc: 7, dd: 7 });
  const now = new Map(before);
  now.delete('bb');
  now.set('bb', 7).set('ee', 7);
  expect(Array.from(added(now, before))).toEqual([['bb', 7], ['ee', 7]]);
  expect(markOf(merged(before, added(now, before)))).toBe(markOf(now));
  expect(added(before, before).size).toBe(0);
  // Apart from each other the order says nothing
  expect(Array.from(newer(list({ dd: 7, cc: 7, aa: 6 }), before))).toEqual([['aa', 6]]);
});

test('the mark is another one for another order', () => {
  expect(markOf(list({ aa: 7, bb: 7 }))).not.toBe(markOf(list({ bb: 7, aa: 7 })));
  expect(markOf(list({ aa: 7, bb: 7 }))).toBe(markOf(list({ aa: 7, bb: 7 })));
});
