import { afterEach, expect, test } from 'vitest';
import * as own from './index';
import { onLanguage, speak } from './language';

afterEach(() => speak('de'));

test('what is exported changes with the language, and whoever comes later is told the one of now', () => {
  expect(own.formatNumber(12345)).toBe('12.345');
  speak('en');
  expect(own.text.join).toBe('Join in');
  expect(own.names(['Max', 'Ute', 'Papa'])).toBe('Max, Ute and Papa');
  expect([own.formatNumber(12345), own.formatPoints(1)]).toEqual(['12,345', '1 point']);
  let told = '';
  onLanguage((language) => { told = language; });
  expect(told).toBe('en');
});
