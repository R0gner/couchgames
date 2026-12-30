import { expect, test } from 'vitest';
import { textsIn } from './index';

const shape = (language: 'de' | 'en') => textsIn[language].text.data('Somebody').map((p) => p.lines.length);

test('what is said about the data is the same in both languages, and nobody stands in the texts', () => {
  expect(shape('en')).toEqual(shape('de'));
  for (const { text } of Object.values(textsIn)) {
    expect(text.data('Somebody').flatMap((p) => p.lines).filter((l) => l === 'Somebody')).toHaveLength(1);
    // Who is responsible only comes from the environment of the server (CONTACT)
    expect(text.data('').flatMap((p) => p.lines).join(' ')).not.toMatch(/@|https?:|\d{5}/);
  }
});

test('the words on the button are those that Google allows', () => {
  expect([textsIn.de.text.google, textsIn.en.text.google]).toEqual(['Über Google anmelden', 'Sign in with Google']);
});
