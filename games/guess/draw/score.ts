/** How well a drawing fits a shape, whatever its size and place on the paper. Pure, the server decides with it. */
import { strokes, type Drawing } from './drawing';
import { lines, shapePath, type Point } from './shapes';

/** A point on a line, and which way the line goes there */
interface Spot { x: number; y: number; dx: number; dy: number }

/** From the square of a shape onto the paper of the drawing */
export interface Placing { x: number; y: number; scaleX: number; scaleY: number }
export interface Score { points: number; placing: Placing }

const SPOTS = 110;
/** A line that goes the wrong way is as bad as one this far away. Without it a scribble that covers everything would be good. */
const DIRECTION = 0.28;

/** Evenly along all lines, as many as asked for */
function spots(all: readonly (readonly Point[])[]): Spot[] {
  const pieces: { a: Point; b: Point; length: number }[] = [];
  for (const line of all) for (let i = 1; i < line.length; i++) {
    const a = line[i - 1]!, b = line[i]!, length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length > 0) pieces.push({ a, b, length });
  }
  const total = pieces.reduce((sum, p) => sum + p.length, 0), out: Spot[] = [];
  let at = 0, before = 0;
  for (let i = 0; i < SPOTS && pieces.length; i++) {
    const want = ((i + 0.5) * total) / SPOTS;
    while (at < pieces.length - 1 && before + pieces[at]!.length < want) before += pieces[at++]!.length;
    const { a, b, length } = pieces[at]!, t = (want - before) / length, dx = (b[0] - a[0]) / length, dy = (b[1] - a[1]) / length;
    out.push({ x: a[0] + t * (b[0] - a[0]), y: a[1] + t * (b[1] - a[1]), dx, dy });
  }
  return out;
}

interface Middle { x: number; y: number; size: number }
function middle(list: readonly Spot[]): Middle {
  const x = list.reduce((s, p) => s + p.x, 0) / list.length, y = list.reduce((s, p) => s + p.y, 0) / list.length;
  return { x, y, size: Math.sqrt(list.reduce((s, p) => s + (p.x - x) ** 2 + (p.y - y) ** 2, 0) / list.length) };
}
const centred = (list: readonly Spot[], m: Middle): Spot[] => list.map((p) => ({ ...p, x: (p.x - m.x) / m.size, y: (p.y - m.y) / m.size }));

type Move = [x: number, y: number, scaleX: number, scaleY: number];

/** How far the lines are from each other, in both directions: what is missing, and what is too much */
function away(shape: readonly Spot[], drawn: readonly Spot[], [mx, my, sx, sy]: Move): number {
  const n = shape.length, m = drawn.length, toShape = new Float64Array(m).fill(Infinity);
  let missing = 0;
  for (let i = 0; i < n; i++) {
    const s = shape[i]!, x = s.x * sx + mx, y = s.y * sy + my;
    let best = Infinity;
    for (let j = 0; j < m; j++) {
      const d = drawn[j]!, turn = (s.dx * d.dy - s.dy * d.dx) * DIRECTION, off = (x - d.x) ** 2 + (y - d.y) ** 2 + turn * turn;
      if (off < best) best = off;
      if (off < toShape[j]!) toShape[j] = off;
    }
    missing += Math.sqrt(best);
  }
  let extra = 0;
  for (let j = 0; j < m; j++) extra += Math.sqrt(toShape[j]!);
  const a = missing / n, b = extra / m;
  // Somewhat closer to the worse one of both
  return 0.35 * (a + b) + 0.3 * Math.max(a, b);
}

/** Too long and too thin is seen, but not much */
const bent = ([, , sx, sy]: Move) => 0.12 * Math.abs(Math.log(sx / sy));

/** The points for so far away: 0.05 is a very good drawing, 0.1 a decent one, a scribble is above 0.2 */
const curve = (off: number): number => 100 * Math.exp(-((off / 0.155) ** 2));

export function score(name: string, drawing: Drawing): Score {
  const target = spots(lines(shapePath(name))), drawn = spots(strokes(drawing));
  if (!target.length) return { points: 0, placing: { x: 0, y: 0, scaleX: 1, scaleY: 1 } };
  const from = middle(target);
  // Only dots, or hardly anything
  if (!drawn.length || middle(drawn).size < 4) return { points: 0, placing: { x: 77, y: 77, scaleX: 1, scaleY: 1 } };
  const to = middle(drawn), a = centred(target, from), b = centred(drawn, to);

  // Moves and stretches the shape in smaller and smaller steps as long as it fits better
  let best: Move = [0, 0, 1, 1], off = away(a, b, best);
  for (let step = 0.12; step > 0.012; step /= 2) {
    for (let round = 0; round < 4; round++) {
      let better = false;
      for (let k = 0; k < 4; k++) for (const sign of [1, -1]) {
        const next = best.slice() as Move;
        next[k]! += sign * step;
        if (k > 1 && (next[k]! < 0.65 || next[k]! > 1.5)) continue;
        const value = away(a, b, next) + bent(next);
        if (value < off) { off = value; best = next; better = true; }
      }
      if (!better) break;
    }
  }
  const scaleX = (to.size / from.size) * best[2], scaleY = (to.size / from.size) * best[3];
  return {
    points: curve(off),
    placing: { x: to.x + best[0] * to.size - from.x * scaleX, y: to.y + best[1] * to.size - from.y * scaleY, scaleX, scaleY },
  };
}

export const drawPoints = (shape: string, drawing: Drawing): number => score(shape, drawing).points;
