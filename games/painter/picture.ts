/** A picture as lines in a square of 1000: what a phone sends, what the server keeps, and how it is drawn. No DOM. */

/** Which colour, which brush, then x, y, x, y ... in whole numbers from 0 to PAPER */
export interface Stroke { c: number; b: number; p: number[] }
export type Picture = Stroke[];
export type Point = readonly [number, number];

export const PAPER = 1000;
/** They can be told apart, and all of them can be seen on white */
export const PAINTS = ['#1c1c22', '#7d4a22', '#df2a22', '#ff8a0d', '#f5c400', '#1f9a43', '#1f62e6', '#ff6fb1'] as const;
/** Thin and thick, in units of the paper */
export const BRUSHES = [13, 52] as const;

/** Nobody gets there within five minutes of normal painting. The server and the phone both keep to it. */
export const MOST_POINTS = 20_000, MOST_STROKES = 1500, STROKE_POINTS = 2000;
/** One message to the server may have 64 KB, a point needs at most 10 letters */
export const SEND_POINTS = 4500;

export const pointsOf = (picture: readonly Stroke[]): number => picture.reduce((sum, s) => sum + s.p.length / 2, 0);

const whole = (n: unknown, most: number): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= most;

/** The strokes as they may be kept, null for nonsense. They come straight from a browser. */
export function checkStrokes(value: unknown): Picture | null {
  if (!Array.isArray(value) || value.length > MOST_STROKES) return null;
  const out: Picture = [];
  let points = 0;
  for (const s of value as unknown[]) {
    if (!s || typeof s !== 'object') return null;
    const { c, b, p } = s as Partial<Stroke>;
    if (!whole(c, PAINTS.length - 1) || !whole(b, BRUSHES.length - 1) || !Array.isArray(p) || !p.length || p.length % 2 || p.length > 2 * STROKE_POINTS) return null;
    points += p.length / 2;
    if (points > MOST_POINTS || !p.every((n) => whole(n, PAPER))) return null;
    out.push({ c, b, p: p.slice() });
  }
  return out;
}

/** Everything from stroke `from` on is replaced by these. null if it does not fit to what is there, or gets too much. */
export function patch(old: Picture, from: unknown, strokes: Picture): Picture | null {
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
