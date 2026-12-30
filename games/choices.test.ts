/** What a host gets who taps "Los geht's" and nothing else */
import { expect, test } from 'vitest';
import { chosen, type Kept } from '../frame/client/chosen';
import { bluffShow as german } from './texts/de';
import { bluffShow as english } from './texts/en';
import { entries } from './views';

const usual = (id: string, kept: Kept = {}) => Object.fromEntries((entries.find((e) => e.id === id)!.choices ?? []).map((c) => [c.key, chosen(c, kept)]));

test('only "Wer flunkert?" usually has a time limit, and music', () => {
  expect(usual('bluff').limit).toBe(60);
  expect(usual('guess').limit).toBe(0);
  expect(usual('painter').limit ?? 0).toBe(0);
  const show = (options: readonly { value: string; usual?: boolean }[]) => options.filter((o) => o.usual).map((o) => o.value);
  expect(show(german.options)).toEqual(['presenter']);
  expect(show(english.options)).toEqual(['music']);
});

test('phones from before that get it as well, unless something else was chosen on them', () => {
  const now = usual('bluff');
  expect(usual('bluff', { length: 5, limit: 0, show: 'off' })).toEqual({ ...now, length: 5 });
  expect(usual('bluff', { limit: 30, show: 'music' })).toEqual({ ...now, limit: 30, show: 'music' });
  expect(usual('guess', { limit: 60 }).limit).toBe(60);
});
