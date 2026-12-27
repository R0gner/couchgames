import { expect, test } from 'vitest';
import type { Reason } from '../../fits';
import { textsIn } from './texts/index';

const REASONS: { [W in Reason['why']]: Extract<Reason, { why: W }> } = {
  apart: { why: 'apart', people: ['a'] }, input: { why: 'input', people: ['a'], needs: ['controller', 'keyboard', 'touch', 'phone'] }, screen: { why: 'screen', people: ['a'] },
  device: { why: 'device', people: ['a'], most: 2 }, few: { why: 'few', min: 3, are: 2 }, many: { why: 'many', max: 4, are: 5 },
};
const LONG = ['Maximiliane', 'Gustav-Adolf', 'Konstantin'];

test('every reason has words in every language, and they are different ones', () => {
  for (const how of ['shelf', 'tag', 'full'] as const) for (const [why, reason] of Object.entries(REASONS)) {
    const said = Object.values(textsIn).map((t) => (t.reasonText[how][why as Reason['why']] as (r: Reason, n: string[]) => string)(reason, ['Ada']));
    expect(said.every(Boolean)).toBe(true);
    expect(said[0], `${how} ${why}`).not.toBe(said[1]);
  }
});
test('one and several, short and long names', () => {
  const { de, en } = textsIn;
  expect(de.reasonText.shelf.input({ why: 'input', people: [], needs: ['phone'] }, ['Ben', 'Cem'])).toBe('Ben und Cem fehlt noch ein Handy');
  expect(en.reasonText.shelf.input({ why: 'input', people: [], needs: ['phone', 'touch'] }, ['Ben'])).toBe('Ben needs a phone');
  expect(de.reasonText.shelf.apart(REASONS.apart, LONG)).toBe('3 Leute sind zu weit weg');
  expect(de.reasonText.full.apart(REASONS.apart, LONG)).toContain('Maximiliane, Gustav-Adolf und Konstantin');
  expect(de.reasonText.shelf.input(REASONS.input, ['Ada'])).toBe('Ada fehlt noch ein Controller, eine Tastatur oder ein Handy');
});
test('why everybody plays on their own device, and what else there is', () => {
  const { de, en } = textsIn;
  expect(de.text.modes.because(['Anna'])).toBe('Anna ist weit weg, deshalb spielt jeder am eigenen Gerät');
  expect(de.text.modes.because(['Anna', 'Ben'])).toBe('Anna und Ben sind weit weg, deshalb spielt jeder am eigenen Gerät');
  expect(de.text.modes.near(LONG)).toBe('Am großen Bildschirm, ohne 3 Leute');
  expect(en.text.modes.because(['Anna'])).toBe('Anna is far away, so everybody plays on their own device');
  expect(en.text.modes.tv(['Anna', 'Ben'])).toBe('At the big screen, Anna and Ben on their own devices');
});
