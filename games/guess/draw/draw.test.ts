import { describe, expect, it } from 'vitest';
import { randomFrom } from '../amounts/scenes';
import { MOST_POINTS, MOST_STROKES, checkDrawing, pack } from './drawing';
import { drawMaker, points } from './make';
import { score } from './score';
import { drawings, lines, shapeList, shapePath, type Point, type ShapeName } from './shapes';

/** The shape as somebody draws it: bent like by a hand, the parts not quite in their places, anywhere on the paper and of any size */
function hand(shape: string, bad: number, seed: number, size = 1.6): Point[][] {
  const r = randomFrom(seed), waves = Array.from({ length: 8 }, () => [(r() - 0.5) * 2, r() * 6.3, 0.03 + r() * 0.09] as const);
  const bend = (x: number, y: number, k: number) => bad * waves.slice(k, k + 4).reduce((sum, [a, p, f], i) => sum + a * Math.sin(p + f * (i % 2 ? x : y)), 0);
  const left = r() * 40, top = r() * 40;
  return lines(shapePath(shape)).map((line) => {
    const jx = (r() - 0.5) * bad * 1.2, jy = (r() - 0.5) * bad * 1.2, close: Point[] = [];
    line.forEach((p, i) => { const q = line[i - 1] ?? p; for (let k = 1; k <= 6; k++) close.push([q[0] + ((p[0] - q[0]) * k) / 6, q[1] + ((p[1] - q[1]) * k) / 6]); });
    return close.map(([x, y]) => [left + size * (x + bend(x, y, 0) + jx), top + size * (y + bend(x, y, 4) + jy)] as const);
  });
}
const SEEDS = [1, 2, 3, 4, 5, 6];
/** All scribbles for some shapes, a third of them for the others: each one takes its time, and there are many shapes */
const scribblesFor = (shape: ShapeName) => (shapeList.indexOf(shape) < 16 ? SEEDS : SEEDS.slice(0, 2));
const average = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length;
const pointsFor = (shape: string, raw: Point[][]) => score(shape, pack(raw)).points;
const scribble = (n: number, seed: number): Point[][] => { const r = randomFrom(seed); return [Array.from({ length: n }, () => [r() * 255, r() * 255] as const)]; };

describe('the shapes', () => {
  it('are at least two hundred, each with a question, and fit into their square', () => {
    expect(shapeList.length).toBeGreaterThanOrEqual(200);
    expect(new Set(drawings.map((q) => q.id)).size).toBe(shapeList.length);
    for (const q of drawings) {
      expect(q.text.length).toBeLessThanOrEqual(90);
      const all = lines(shapePath(q.shape)).flat();
      expect(all.length, q.shape).toBeGreaterThan(8);
      for (const n of all.flat()) { expect(n, q.shape).toBeGreaterThanOrEqual(0); expect(n, q.shape).toBeLessThanOrEqual(100); }
    }
  });
  it('that a group has not drawn come first', () => {
    const seen = drawings.slice(0, -1).map((q) => q.id);
    expect(drawMaker(randomFrom(3))({ seen }, 0)).toEqual(drawings[drawings.length - 1]);
    expect(drawMaker(randomFrom(3))({ seen }, 1)).toEqual(drawings[0]);
  });
});

describe('the points', () => {
  it.each(shapeList)('%s: good, decent, clumsy and nonsense', (shape) => {
    const many = (bad: number) => average(SEEDS.map((s) => pointsFor(shape, hand(shape, bad, s))));
    expect(pointsFor(shape, hand(shape, 0, 1))).toBeGreaterThan(90);
    const decent = many(4), clumsy = many(7);
    expect(many(2)).toBeGreaterThan(78);
    expect(decent).toBeGreaterThan(58);
    expect(decent).toBeLessThan(86);
    expect(clumsy).toBeGreaterThan(25);
    expect(clumsy).toBeLessThan(decent);
    for (const s of scribblesFor(shape)) for (const n of [5, 12, 40, 150]) expect(pointsFor(shape, scribble(n, s)), `${n} ${s}`).toBeLessThan(20);
    expect(points({ kind: 'draw', id: '', text: '', shape }, [[90, 90]])).toBe(0);
    expect(pointsFor(shape, [[[10, 10], [200, 200]]])).toBeLessThan(5);
  });
  it('do not depend on the size and the place', () => {
    for (const shape of shapeList) expect(Math.abs(pointsFor(shape, hand(shape, 3, 2, 0.8)) - pointsFor(shape, hand(shape, 3, 2, 2))), shape).toBeLessThan(5);
  });
  it('are fewer for half of it, and hardly any for something else', () => {
    expect(pointsFor('house', hand('house', 2, 1).map((l) => l.slice(0, l.length / 2)))).toBeLessThan(60);
    expect(pointsFor('italy', hand('heart', 2, 1))).toBeLessThan(20);
  });
  it('know where the shape is on the paper', () => {
    const { placing } = score('cat', pack(hand('cat', 0, 1, 2)));
    expect(placing.scaleX).toBeCloseTo(2, 0);
    expect(placing.scaleY).toBeCloseTo(2, 0);
  });
});

describe('what a phone sends', () => {
  it('is always small enough, and the server takes it', () => {
    const wild = Array.from({ length: 90 }, (_, i) => scribble(60, i + 1)[0]!);
    for (const raw of [wild, scribble(5000, 1), hand('italy', 5, 1), [[[3, 3] as const]]]) {
      const drawing = pack(raw);
      expect(drawing.length).toBeLessThanOrEqual(MOST_STROKES);
      expect(drawing.reduce((n, s) => n + s.length / 2, 0)).toBeLessThanOrEqual(MOST_POINTS);
      expect(checkDrawing(JSON.parse(JSON.stringify(drawing)))).toEqual(drawing);
    }
  });
  it('is refused if it is nonsense', () => {
    for (const bad of [null, 3, 'x', {}, [], [[]], [[1]], [[1, 2, 3]], [[1, 256]], [[-1, 2]], [[1.5, 2]], [['1', 2]], [[NaN, 2]], [Array(402).fill(1)], Array(61).fill([1, 1])]) expect(checkDrawing(bad)).toBeNull();
  });
});
