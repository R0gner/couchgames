import { expect, test } from 'vitest';
import { checkSeconds, formatSeconds, LONGEST, makeSeconds, MOST, secondsOff, secondsPoints, SHORTEST } from './rules';

test('all lengths come up, and none outside', () => {
  const made = Array.from({ length: 1000 }, (_, i) => makeSeconds(() => i / 1000));
  expect(new Set(made.map((q) => q.answer)).size).toBe(LONGEST - SHORTEST + 1);
  for (const q of made) {
    expect(q.answer >= SHORTEST && q.answer <= LONGEST).toBe(true);
    expect(q.text).toContain(` ${q.answer} Sekunden`);
  }
});

test('only tenths of a second that somebody can have waited', () => {
  for (const ok of [0.1, 0.7, 11.7, 12, MOST]) expect(checkSeconds(ok)).toBe(ok);
  for (const bad of [0, -3, 11.73, MOST + 1, NaN, Infinity, '12', null, {}, [12]]) expect(checkSeconds(bad)).toBeNull();
  // Everything the phone can send
  for (let ms = 700; ms <= MOST * 1000; ms += 37) expect(checkSeconds(Math.round(ms / 100) / 10)).not.toBeNull();
});

test('points', () => {
  expect(secondsPoints(12, 12)).toBe(100);
  expect(secondsPoints(12, 12.6)).toBeGreaterThan(80);
  expect(secondsPoints(12, 10)).toBeGreaterThan(45);
  expect(secondsPoints(12, 14.4)).toBeLessThan(60);
  expect(secondsPoints(12, 6)).toBeLessThan(10);
  expect(secondsPoints(12, 40)).toBeGreaterThan(0);
});

test('one digit after the comma', () => {
  expect(formatSeconds(12)).toBe('12,0 Sekunden');
  expect(formatSeconds(11.7)).toBe('11,7 Sekunden');
  expect(secondsOff(12, 11.7)).toBe(0.3);
});
