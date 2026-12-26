import { describe, expect, test } from 'vitest';
import { amountMaker, FEWEST, makeAmount, secondsFor } from './make';
import { arrange, HEIGHT, randomFrom, SCENES, sceneNames, SWAY, WIDTH } from './scenes';

describe.each(sceneNames)('%s', (what) => {
  const scene = SCENES[what];
  test.each([FEWEST, 77, scene.most])('%i things, all to be seen', (n) => {
    for (const seed of [1, 2, 2 ** 30]) {
      const { things } = arrange(what, n, seed), sway = scene.heap ? 0 : 2 * SWAY;
      expect(things.length).toBe(n);
      expect(things[0]!.size).toBeGreaterThanOrEqual(24);
      for (const t of things) {
        expect(t.size).toBeLessThanOrEqual(scene.biggest);
        expect(t.x - (t.size * scene.stretch) / 2).toBeGreaterThanOrEqual(0);
        expect(t.x + (t.size * scene.stretch) / 2).toBeLessThanOrEqual(WIDTH);
        expect(t.y - t.size / 2 - SWAY).toBeGreaterThanOrEqual(0);
        expect(t.y + t.size / 2 + SWAY).toBeLessThanOrEqual(HEIGHT);
      }
      // Nothing covers anything else, wherever the layers are
      for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) {
        const a = things[i]!, b = things[j]!;
        expect(Math.hypot((a.x - b.x) / scene.stretch, a.y - b.y)).toBeGreaterThanOrEqual(a.size + sway - 0.001);
      }
    }
  });
  test('the same seed gives the same picture, another one does not', () => {
    expect(arrange(what, 60, 5)).toEqual(arrange(what, 60, 5));
    expect(arrange(what, 60, 5)).not.toEqual(arrange(what, 60, 6));
  });
  test('questions are in range and short enough', () => {
    const random = randomFrom(9);
    const list = Array.from({ length: 300 }, () => makeAmount(what, random));
    for (const q of list) {
      expect(Number.isInteger(q.answer) && q.answer >= FEWEST && q.answer <= scene.most).toBe(true);
      expect(q.text.length).toBeLessThanOrEqual(90);
      expect(q.text).toMatch(/\?$/);
    }
    expect(new Set(list.map((q) => q.id)).size).toBe(list.length);
  });
});

test('no scene comes twice before all were there', () => {
  const make = amountMaker(randomFrom(3));
  expect(new Set(sceneNames.map((_, n) => make(null, n).what)).size).toBe(sceneNames.length);
});

test('more things stay longer', () => {
  expect([FEWEST, 100, 250].map(secondsFor)).toEqual([5, 6, 9]);
});
