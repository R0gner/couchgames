import { expect, test } from 'vitest';
import { Choosing, HOLD, type Press } from '../src/choosing';

const here = (...ids: string[]) => ids.map((id) => ({ id, here: true }));
const press = (person: string, what: Partial<Press> = {}): Press => ({ person, go: false, back: false, turn: 0, down: false, ...what });
const go = (person: string): Press => press(person, { go: true, down: true }), held = (person: string): Press => press(person, { down: true });
const page = (...ids: string[]) => { const c = new Choosing(); c.group(here(...ids)); return c; };

test('the button that confirms takes what is chosen and never changes it', () => {
  const c = page('ada', 'ben'), first = c.colorOf('ada');
  expect(c.colorOf('ben')).not.toBe(first);
  c.step([press('ada', { turn: 1 })], 0, 'ada');
  const mine = c.colorOf('ada');
  expect([first, c.colorOf('ben')]).not.toContain(mine);
  c.step([go('ada')], 0, 'ada');
  c.step([press('ada', { turn: 1 })], 0, 'ada');
  expect([c.isReady('ada'), c.colorOf('ada'), c.missing]).toEqual([true, mine, ['ben']]);
});
test('going back takes it back, and only from there leads out', () => {
  const c = page('ada', 'ben');
  c.step([go('ada')], 0, 'ada');
  expect(c.step([press('ada', { back: true })], 0, 'ada')).toBeNull();
  expect(c.isReady('ada')).toBe(false);
  expect(c.step([press('ada', { back: true })], 0, 'ada')).toBe('leave');
});
test('the last one keeps holding, and only a press after which nobody is missing counts', () => {
  const c = page('ada', 'ben');
  c.step([go('ben')], 0, 'ada');
  // Ben is no leader: holding on for long begins nothing, also once Ada is ready
  expect(c.step([held('ben')], HOLD * 3, 'ada')).toBeNull();
  expect(c.step([go('ada'), held('ben')], HOLD / 2, 'ada')).toBeNull();
  expect(c.held).toBeCloseTo(0.5);
  expect(c.step([press('ada'), held('ben')], HOLD, 'ada')).toBeNull();
  expect(c.held).toBe(0);
  // Everybody is ready: anybody can
  expect(c.step([go('ben')], HOLD / 2, 'ada')).toBeNull();
  expect(c.step([held('ben')], HOLD, 'ada')).toBe('begin');
});
test('whoever leads can begin without waiting, with a press of its own', () => {
  const c = page('ada', 'ben');
  c.step([go('ada')], 0, 'ada');
  expect(c.step([held('ada')], HOLD * 2, 'ada')).toBeNull();
  c.step([go('ada')], 0, 'ada');
  expect(c.step([held('ada')], HOLD, 'ada')).toBe('begin');
});
test('nobody waits for somebody who has left or is asleep, and whoever comes back has their colour', () => {
  const c = page('ada', 'ben', 'cem'), colors = ['ada', 'ben', 'cem'].map((id) => c.colorOf(id));
  c.step([go('ben')], 0, 'ada');
  c.group([{ id: 'ada', here: false }, { id: 'ben', here: true }]);
  expect(c.missing).toEqual([]);
  // The places have changed, and nobody has got what belongs to somebody else
  c.group(here('cem', 'ben', 'ada'));
  expect(['ada', 'ben', 'cem'].map((id) => c.colorOf(id))).toEqual(colors);
  expect([c.isReady('ben'), c.missing]).toEqual([true, ['cem', 'ada']]);
  c.group(here('cem', 'ada'));
  c.group(here('cem', 'ada', 'ben'));
  expect(c.isReady('ben')).toBe(false);
});
test('somebody comes while the button is held: it stops, unless whoever leads holds it', () => {
  const c = page('ada', 'ben');
  c.step([go('ada')], 0, 'ada');
  c.step([go('ben')], HOLD / 2, 'ada');
  c.group(here('ada', 'ben', 'cem'));
  expect(c.step([held('ben')], HOLD, 'ada')).toBeNull();
});
test('opened again nobody is ready, and everybody has what they had', () => {
  const c = page('ada', 'ben');
  c.step([press('ada', { turn: -1 }), go('ben')], 0, 'ada');
  const mine = c.colorOf('ada');
  c.open();
  expect([c.missing, c.colorOf('ada')]).toEqual([['ada', 'ben'], mine]);
});
