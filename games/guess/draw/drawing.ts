/** What a phone sends for a drawing, and how to make one out of what a finger did. No DOM. */
import type { Point } from './shapes';

/** One list for every stroke: x, y, x, y ... in whole numbers from 0 to PAPER */
export type Drawing = number[][];

export const PAPER = 255, MOST_POINTS = 200, MOST_STROKES = 60;

/** The drawing as it may be kept, null for nonsense. It comes straight from a browser. */
export function checkDrawing(value: unknown): Drawing | null {
  if (!Array.isArray(value) || !value.length || value.length > MOST_STROKES) return null;
  let points = 0;
  for (const stroke of value as unknown[]) {
    if (!Array.isArray(stroke) || !stroke.length || stroke.length % 2) return null;
    points += stroke.length / 2;
    if (points > MOST_POINTS || !stroke.every((n) => Number.isInteger(n) && n >= 0 && n <= PAPER)) return null;
  }
  return (value as Drawing).map((stroke) => stroke.slice());
}

export const strokes = (drawing: Drawing): Point[][] =>
  drawing.map((s) => Array.from({ length: s.length / 2 }, (_, i) => [s[2 * i]!, s[2 * i + 1]!] as const));

/** Leaves out points that are less than this away from the line without them (Douglas-Peucker, without recursion) */
function simplify(line: readonly Point[], tolerance: number): Point[] {
  const keep = new Set([0, line.length - 1]), open: [number, number][] = [[0, line.length - 1]];
  while (open.length) {
    const [from, to] = open.pop()!, a = line[from]!, b = line[to]!, dx = b[0] - a[0], dy = b[1] - a[1], length = dx * dx + dy * dy;
    let worst = tolerance * tolerance, at = -1;
    for (let i = from + 1; i < to; i++) {
      const p = line[i]!, t = length ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / length)) : 0;
      const off = (p[0] - a[0] - t * dx) ** 2 + (p[1] - a[1] - t * dy) ** 2;
      if (off > worst) { worst = off; at = i; }
    }
    if (at > 0) { keep.add(at); open.push([from, at], [at, to]); }
  }
  return line.filter((_, i) => keep.has(i));
}

const size = (line: readonly Point[]) => line.reduce((sum, p, i) => sum + (i ? Math.hypot(p[0] - line[i - 1]![0], p[1] - line[i - 1]![1]) : 0), 0);

/** Always small enough to be sent, however long somebody has scribbled */
export function pack(raw: readonly (readonly Point[])[]): Drawing {
  let lines = raw.filter((l) => l.length);
  if (lines.length > MOST_STROKES) {
    const least = lines.map(size).sort((a, b) => b - a)[MOST_STROKES - 1]!;
    lines = lines.filter((l) => size(l) >= least).slice(0, MOST_STROKES);
  }
  const whole = (n: number) => Math.max(0, Math.min(PAPER, Math.round(n)));
  for (let tolerance = 0.8; ; tolerance *= 1.4) {
    const out = lines.map((l) => simplify(l, tolerance));
    if (out.reduce((n, l) => n + l.length, 0) <= MOST_POINTS) return out.map((l) => l.flatMap((p) => [whole(p[0]), whole(p[1])]));
  }
}

/** Turns by less than this are a curve, by more a corner. In radians. */
const CORNER = 1;

/** Through the points, for SVG: curves are round, but the corners of a house stay corners. A single tap becomes a dot. */
export function smooth(line: readonly Point[]): string {
  const f = (p: Point) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`, first = line[0];
  if (!first) return '';
  if (line.length === 1) return `M${f(first)}L${f([first[0] + 0.1, first[1]])}`;
  let path = `M${f(first)}`;
  for (let i = 1; i < line.length - 1; i++) {
    const p = line[i]!, before = line[i - 1]!, next = line[i + 1]!;
    const ax = p[0] - before[0], ay = p[1] - before[1], bx = next[0] - p[0], by = next[1] - p[1];
    const turn = Math.abs(Math.atan2(ax * by - ay * bx, ax * bx + ay * by));
    path += turn > CORNER ? `L${f(p)}` : `Q${f(p)} ${f([(p[0] + next[0]) / 2, (p[1] + next[1]) / 2])}`;
  }
  return `${path}L${f(line[line.length - 1]!)}`;
}
