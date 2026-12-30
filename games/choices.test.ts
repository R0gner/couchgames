/** What a host gets who taps "Los geht's" and nothing else */
import { expect, test } from 'vitest';
import { chosen, type Kept } from '../frame/client/chosen';
import { bluffShow as german } from './texts/de';
import { bluffShow as english } from './texts/en';
import { entries } from './views';

const usual = (id: string, kept: object = {}) => Object.fromEntries((entries.find((e) => e.id === id)!.choices ?? []).map((c) => [c.key, chosen(c, kept as Kept)]));

test('whoever writes or guesses usually has 60 seconds, whoever paints has as long as they need, and only "Wer flunkert?" has music', () => {
  expect(usual('bluff').limit).toBe(60);
  expect(usual('guess').limit).toBe(60);
  expect(usual('painter').limit ?? 0).toBe(0);
  expect(usual('recall').limit).toBe(0);
  const show = (options: readonly { value: string; usual?: boolean }[]) => options.filter((o) => o.usual).map((o) => o.value);
  expect(show(german.options)).toEqual(['presenter']);
  expect(show(english.options)).toEqual(['music']);
});

test('phones from before that get it as well, unless something else was chosen on them', () => {
  const now = usual('bluff');
  expect(usual('bluff', { length: 5, limit: 0, show: 'off' })).toEqual({ ...now, length: 5 });
  expect(usual('bluff', { limit: 30, show: 'music' })).toEqual({ ...now, limit: 30, show: 'music' });
  expect(usual('guess', { limit: 0 }).limit).toBe(60);
  expect(usual('guess', { limit: 90 }).limit).toBe(90);
});

test('kinds of "Schlaumeier" that were switched off stay off, whichever list they were chosen from', () => {
  const every = usual('guess').kinds as string[], without = (...off: string[]) => every.filter((k) => !off.includes(k));
  expect(every).toHaveLength(20);
  // From the six groups
  const groups = ['numbers', 'places', 'sounds', 'people', 'words', 'extras'];
  expect(usual('guess', { kinds: groups, offered: { kinds: groups } }).kinds).toEqual(every);
  expect(usual('guess', { kinds: groups.filter((g) => g !== 'sounds'), offered: { kinds: groups } }).kinds).toEqual(without('sound', 'music', 'speech', 'anthem'));
  expect(usual('guess', { kinds: ['words'], offered: { kinds: groups } }).kinds).toEqual(['word']);
  // From the ten kinds before that
  const ten = ['number', 'year', 'order', 'place', 'country', 'sound', 'age', 'word', 'draw', 'amount'];
  expect(usual('guess', { kinds: ten.filter((k) => k !== 'year'), offered: { kinds: ten } }).kinds).toEqual(without('year', 'then', 'clues'));
  // And from this one: a name that was one of the ten is now only itself
  expect(usual('guess', { kinds: without('then', 'music', 'who'), offered: { kinds: every } }).kinds).toEqual(without('then', 'music', 'who'));
  expect(usual('guess', { kinds: without('sound'), offered: { kinds: every } }).kinds).toEqual(without('sound'));
});
