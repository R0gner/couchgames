import { expect, test } from 'vitest';
import { Talk, WrongCodes, household, limited } from './limits';

const said = (m: unknown) => Buffer.from(typeof m === 'string' ? m : JSON.stringify(m));
/** So many of these at the same moment until it has to go */
const until = (m: unknown) => { const talk = new Talk(0); let n = 0; while (n < 1000 && talk.read(said(m), 0) !== 'too many') n++; return n; };

test('only what comes from a controller may come very often, not what only looks like it', () => {
  expect(until({ t: 'pad', pad: 'abc' })).toBe(200);
  for (const m of [{ t: 'start', game: 'x' }, { t: 'name', name: 'x', x: { t: 'pad' } }, '{"t":"pad"', { t: 'pad', pad: 'x'.repeat(200) }]) expect(until(m)).toBe(60);
});
test('over time everybody may go on, and what cannot be read is nothing', () => {
  const talk = new Talk(0);
  for (let i = 0; i < 60; i++) talk.read(said({ t: 'x' }), 0);
  expect(talk.read(said({ t: 'x' }), 100)).toEqual({ t: 'x' });
  for (const m of ['', 'null', '5', '{']) expect(new Talk(0).read(said(m), 0)).toBeNull();
});

test('a household is one address, also with IPv6, and the own network has no limits', () => {
  expect(['84.1.2.3', '::ffff:84.1.2.3'].map(household)).toEqual(['84.1.2.3', '84.1.2.3']);
  expect(['2003:e1:af00:1200::5', '2003:00e1:AF00:1200:1:2:3:4', '2003:e1:af00:1201::5'].map(household)).toEqual(['2003:e1:af00:1200', '2003:e1:af00:1200', '2003:e1:af00:1201']);
  for (const a of ['127.0.0.1', '::1', '::ffff:172.18.0.1', '192.168.178.20', '10.0.0.4', 'fd00::1', 'fe80::1%eth0']) expect([a, limited(household(a))]).toEqual([a, '']);
  for (const a of ['84.1.2.3', '172.40.0.1', '100.64.0.1', '2003:e1::1']) expect(limited(household(a))).not.toBe('');
});

test('wrong codes count for ten minutes, each once, and by address', () => {
  const wrong = new WrongCodes();
  for (let i = 0; i < 29; i++) wrong.add('a', `C${i}`, i);
  for (let i = 0; i < 500; i++) wrong.add('a', 'C0', 100);
  expect(wrong.tooMany('a', 100)).toBe(false);
  wrong.add('a', 'C30', 100);
  expect([wrong.tooMany('a', 100), wrong.tooMany('b', 100)]).toEqual([true, false]);
  expect(wrong.tooMany('a', 601_000)).toBe(false);
  wrong.tidy(700_000);
  expect(wrong.size).toBe(0);
});
