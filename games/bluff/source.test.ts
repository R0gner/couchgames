import { expect, test } from 'vitest';
import { sourceOf } from './source';

test('a title is a page of the German Wikipedia', () => {
  expect(sourceOf('Emu_War')).toBe('https://de.wikipedia.org/wiki/Emu_War');
  expect(sourceOf('Wojtek_(Bär)')).toBe('https://de.wikipedia.org/wiki/Wojtek_(B%C3%A4r)');
});

test('a whole URL stays as it is, with everything that is encoded in it already', () => {
  for (const url of ['https://en.wikipedia.org/wiki/Emu_War', 'https://example.org/a%27b?page=2#part']) expect(sourceOf(url)).toBe(url);
});
