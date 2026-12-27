import { expect, test } from 'vitest';
import { Talk } from './limits';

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
