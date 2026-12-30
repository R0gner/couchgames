/** Lines on paper, as a phone sends them, as the server keeps them, and how they are drawn. For every game that is played with a pen. No DOM. */

/** Which colour, which brush, then x, y, x, y ... in whole numbers from 0 to PAPER */
export interface Stroke { c: number; b: number; p: number[] }
export type Point = readonly [number, number];

/** The longer side of the paper */
export const PAPER = 1000;

/** Nobody gets there within five minutes of normal painting. The server and the phone both keep to it. */
export const MOST_POINTS = 20_000, MOST_STROKES = 1500, STROKE_POINTS = 2000;
/** One message to the server may have 64 KB, a point needs at most 10 letters */
export const SEND_POINTS = 4500;

/** What is not a line, like poured paint, counts as one point */
export const pointsIn = (one: object): number => ('p' in one ? (one as Stroke).p.length / 2 : 1);
export const pointsOf = (drawing: readonly object[]): number => drawing.reduce((sum, s) => sum + pointsIn(s), 0);

export const whole = (n: unknown, most: number): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= most;

/** One line as it may be kept, null for nonsense */
export function checkStroke(value: unknown, colors: number, brushes: number): Stroke | null {
  if (!value || typeof value !== 'object') return null;
  const { c, b, p } = value as Partial<Stroke>;
  if (!whole(c, colors - 1) || !whole(b, brushes - 1) || !Array.isArray(p) || !p.length || p.length % 2 || p.length > 2 * STROKE_POINTS) return null;
  return p.every((n) => whole(n, PAPER)) ? { c, b, p: p.slice() } : null;
}

/** All of them, each looked at by `one`. null for nonsense, or too much of it. They come straight from a browser. */
export function checkAll<Op extends object>(value: unknown, one: (v: unknown) => Op | null): Op[] | null {
  if (!Array.isArray(value) || value.length > MOST_STROKES) return null;
  const out: Op[] = [];
  let points = 0;
  for (const v of value as unknown[]) {
    const op = one(v);
    if (!op || (points += pointsIn(op)) > MOST_POINTS) return null;
    out.push(op);
  }
  return out;
}

/** Everything from stroke `from` on is replaced by these. null if it does not fit to what is there, or gets too much. */
export function patch<Op extends object>(old: readonly Op[], from: unknown, strokes: readonly Op[]): Op[] | null {
  if (!whole(from, old.length)) return null;
  const next = old.slice(0, from).concat(strokes);
  return next.length <= MOST_STROKES && pointsOf(next) <= MOST_POINTS ? next : null;
}

/** Leaves out points that are less than this away from the line without them (Douglas-Peucker, without recursion) */
export function thin(line: readonly Point[], tolerance = 2.4): Point[] {
  if (line.length < 3) return line.slice();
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

export function strokeOf(c: number, b: number, line: readonly Point[]): Stroke {
  const round = (n: number) => Math.max(0, Math.min(PAPER, Math.round(n)));
  return { c, b, p: thin(line).slice(0, STROKE_POINTS).flatMap(([x, y]) => [round(x), round(y)]) };
}

/** Turns by less than this are a curve, by more a corner. In radians. */
const CORNER = 1;

/** A path through the points, the same on canvas and in SVG: curves are round, corners stay corners. A single tap is a dot. */
export function pathOf(p: readonly number[]): string {
  const n = p.length / 2, x = (i: number) => p[2 * i]!, y = (i: number) => p[2 * i + 1]!;
  if (!n) return '';
  let path = `M${x(0)} ${y(0)}`;
  if (n === 1) return `${path}L${x(0) + 0.1} ${y(0)}`;
  for (let i = 1; i < n - 1; i++) {
    const ax = x(i) - x(i - 1), ay = y(i) - y(i - 1), bx = x(i + 1) - x(i), by = y(i + 1) - y(i);
    const turn = Math.abs(Math.atan2(ax * by - ay * bx, ax * bx + ay * by));
    path += turn > CORNER ? `L${x(i)} ${y(i)}` : `Q${x(i)} ${y(i)} ${(x(i) + x(i + 1)) / 2} ${(y(i) + y(i + 1)) / 2}`;
  }
  return `${path}L${x(n - 1)} ${y(n - 1)}`;
}
