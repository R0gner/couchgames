import { h, type VNode } from 'preact';
import { describe, expect, test } from 'vitest';
import { FIGURES, Figure, isFigure, type FigureId } from './figures';
import type { Mood } from './parts';

/** All elements that are drawn, without a browser. The figures have no hooks. */
function elements(node: unknown): string[] {
  if (Array.isArray(node)) return node.flatMap(elements);
  if (!node || typeof node !== 'object') return [];
  const { type, props } = node as VNode<Record<string, unknown>>;
  if (typeof type === 'function') return elements((type as (p: unknown) => unknown)(props));
  const { children, ...rest } = props;
  return [`${String(type)} ${JSON.stringify(rest)}`, ...elements(children)];
}
const draw = (look: FigureId, mood: Mood, color = 0, crown = false) => elements(h(Figure, { look, mood, color, crown }));

test('twelve different ones', () => {
  expect(FIGURES.length).toBe(12);
  expect(new Set(FIGURES).size).toBe(12);
  expect(new Set(FIGURES.map((look) => draw(look, 'wait').slice(1).join())).size).toBe(12);
  expect(isFigure('cat')).toBe(true);
  expect([null, 3, 'toString', ''].some(isFigure)).toBe(false);
});

describe.each(FIGURES)('%s', (look) => {
  test('shows every mood, the colour and the crown', () => {
    const moods = (['wait', 'happy', 'sleep'] as const).map((mood) => draw(look, mood));
    for (const m of moods) {
      expect(m.length).toBeGreaterThan(5);
      expect(m.join()).not.toMatch(/NaN|undefined/);
    }
    expect(new Set(moods.map((m) => m.slice(1).join())).size).toBe(3);
    expect(draw(look, 'wait', 1).join()).not.toBe(draw(look, 'wait', 2).join());
    expect(draw(look, 'wait', 0, true).filter((e) => e.includes('"crown"')).length).toBe(1);
  });
});
