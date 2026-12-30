/**
 * How well a drawing matches the original, 0 to 100. Both are brought to the same place and size, then three things are compared:
 * the areas of every colour, the outlines together with their direction, and the worst places of the picture. No DOM, no chance.
 * The numbers were tuned with real drawings and what people thought they were worth: docs/recall.md.
 */
import type { Grid } from './grid';

/** What the likeness is compared with, for every sign its own, from tools/signs.mjs: what a mere box or circle gets, and what a shaking but good hand gets */
export interface Marks { zero: number; full: number }
/** sheet: the paper has the shape of the original, and all of it counts. Then its edge is not a line. */
export interface Original { grid: Grid; paints: number; marks: Marks; sheet?: boolean | undefined; /** The same without colours, only if there are several */ plain?: Marks | undefined }
/** How the drawing has to be stretched and moved: around its middle, in parts of the longer side of the original */
export type Place = readonly [sx: number, sy: number, dx: number, dy: number];
export interface Score { points: number; place: Place }

/** Drawings are compared on N x N points, and what is blurred anyway on half as many each way */
const N = 64, SIZE = 44, M = N * N, H = N / 2, BINS = 6;
const AREAS = 0.15, TURNED = 0.51, WORST = 0.34;
/** Less than this part of what a mere box gets is worth nothing, and what is full */
const ZERO = 0.6, FULL = 0.47, POWER = 1.15;
/** A whole sheet in one colour is really nothing */
const SHEET_ZERO = 0.95;
/** Only the outline of something that is filled, and the right shape in the wrong colours */
const OUTLINE = 0.65, COLOURS = 0.67;
/** A mere blob where the original is more than that */
const BLOB = 1.24;

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const total = (a: ArrayLike<number>): number => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i]!; return s; };

const kernels = new Map<number, number[]>();
function kernelOf(s: number): number[] {
  let k = kernels.get(s);
  if (!k) {
    const r = Math.ceil(2.6 * s), raw = range(2 * r + 1).map((i) => Math.exp(-0.5 * ((i - r) / s) ** 2)), t = total(raw);
    k = raw.map((v) => v / t);
    kernels.set(s, k);
  }
  return k;
}
function blur(m: Float32Array, s: number): Float32Array {
  const n = Math.sqrt(m.length), k = kernelOf(s), r = (k.length - 1) / 2, a = new Float32Array(m.length), b = new Float32Array(m.length);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const v = m[y * n + x]!;
    if (v) for (let i = Math.max(-r, -x); i <= r && x + i < n; i++) a[y * n + x + i]! += v * k[i + r]!;
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const v = a[y * n + x]!;
    if (v) for (let i = Math.max(-r, -y); i <= r && y + i < n; i++) b[(y + i) * n + x]! += v * k[i + r]!;
  }
  return b;
}
/** Half as many points each way, then blurred. s in points of the big one. */
function soft(m: Float32Array, s: number): Float32Array {
  const o = new Float32Array(H * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < H; x++) { const i = 2 * y * N + 2 * x; o[y * H + x] = (m[i]! + m[i + 1]! + m[i + N]! + m[i + N + 1]!) / 4; }
  return blur(o, s / 2);
}

interface Box { x0: number; x1: number; y0: number; y1: number }
export function boxOf({ w, h, c }: Grid): Box | null {
  let x0 = w, x1 = 0, y0 = h, y1 = 0, n = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (c[y * w + x]) { n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
  return n < 6 ? null : { x0, x1, y0, y1 };
}
function put(g: Grid, b: Box, [sx, sy, dx, dy]: Place, sheet = false): Uint8Array {
  const k = Math.max(b.x1 - b.x0, b.y1 - b.y0) / SIZE, o = new Uint8Array(M);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const u = Math.floor(((j + 0.5 - N / 2 - dx * SIZE) / sx) * k + (b.x0 + b.x1) / 2), v = Math.floor(((i + 0.5 - N / 2 - dy * SIZE) / sy) * k + (b.y0 + b.y1) / 2);
    // What is at the edge of a sheet goes on outside of it
    if (sheet) o[i * N + j] = g.c[Math.max(0, Math.min(g.h - 1, v)) * g.w + Math.max(0, Math.min(g.w - 1, u))]!;
    if (!sheet && u >= 0 && v >= 0 && u < g.w && v < g.h) o[i * N + j] = g.c[v * g.w + u]!;
  }
  return o;
}
const only = (o: Uint8Array, k: number): Float32Array => { const m = new Float32Array(M); for (let i = 0; i < M; i++) if (o[i] === k) m[i] = 1; return m; };

/** Outlines, apart by direction: a line that lies differently is not the same line */
function turned(o: Uint8Array, paints: number): Float32Array[] {
  const out = range(BINS).map(() => new Float32Array(M));
  for (let k = 0; k <= paints; k++) {
    const g = blur(only(o, k), 0.9);
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x, a = g[i + 1]! - g[i - 1]!, b = g[i + N]! - g[i - N]!, s = Math.hypot(a, b);
      if (s < 0.02) continue;
      const t = (((Math.atan2(b, a) / Math.PI) * BINS) % BINS + BINS) % BINS, f = Math.floor(t);
      out[f % BINS]![i]! += s * (1 - t + f);
      out[(f + 1) % BINS]![i]! += s * (t - f);
    }
  }
  return out.map((m) => soft(m, 2.8));
}
interface Look { areas: Float32Array[]; turned: Float32Array[]; all: Float32Array[] }
const lookAt = (o: Uint8Array, paints: number): Look => ({ areas: range(paints).map((k) => soft(only(o, k + 1), 2.8)), turned: turned(o, paints), all: range(paints + 1).map((k) => soft(only(o, k), 1.8)) });

function overlap(a: readonly Float32Array[], b: readonly Float32Array[]): number {
  let low = 0, high = 1e-6;
  a.forEach((x, k) => { const y = b[k]!; for (let i = 0; i < x.length; i++) { low += Math.min(x[i]!, y[i]!); high += Math.max(x[i]!, y[i]!); } });
  return low / high;
}
function worst(a: readonly Float32Array[], b: readonly Float32Array[]): number {
  const d = new Float32Array(H * H), cells: number[] = [];
  a.forEach((x, k) => { const y = b[k]!; for (let i = 0; i < d.length; i++) d[i]! += Math.abs(x[i]! - y[i]!) / 2; });
  const g = blur(d, 2);
  for (let y = 5; y < H - 4; y += 3) for (let x = 5; x < H - 4; x += 3) cells.push(g[y * H + x]!);
  return 1 - Math.min(1, total(cells.sort((p, q) => q - p).slice(0, 6)) / 6 / 0.55);
}
function like(a: Look, b: Look): number {
  const weight = a.areas.map((x) => Math.sqrt(total(x)));
  return AREAS * a.areas.reduce((s, x, k) => s + weight[k]! * overlap([x], [b.areas[k]!]), 0) / total(weight) + TURNED * overlap(a.turned, b.turned) + WORST * worst(a.all, b.all);
}

/** How thick the lines are: how much there is of it for so much edge. In points of the grid. */
function thickness({ w, h, c }: Grid): number {
  let area = 0, edge = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (!c[i]) continue;
    area++;
    for (const free of [!x || !c[i - 1], x === w - 1 || !c[i + 1], !y || !c[i - w], y === h - 1 || !c[i + w]]) if (free) edge++;
  }
  return edge ? (2 * area) / edge : 0;
}
/** Everything thicker by so many points on each side, or thinner */
function thicker({ w, h, c }: Grid, by: number): Grid {
  const o = Uint8Array.from(c), r = Math.abs(by), far = Math.floor(r), near: [number, number][] = [];
  for (let a = -far; a <= far; a++) for (let b = -far; b <= far; b++) if (a * a + b * b <= r * r && (a || b)) near.push([a, b]);
  near.sort((p, q) => p[0] ** 2 + p[1] ** 2 - q[0] ** 2 - q[1] ** 2);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (by > 0 === !!c[i]) continue;
    for (const [a, b] of near) {
      const v = y + a, u = x + b;
      if (v < 0 || u < 0 || v >= h || u >= w || !!c[v * w + u] !== by > 0) continue;
      o[i] = by > 0 ? c[v * w + u]! : 0;
      break;
    }
  }
  return { w, h, c: o };
}
/** Nobody can choose how thick the pen is: the drawing as it is, and with lines more like those of the original */
function pens(drawing: Grid, box: Box, wanted: number): Grid[] {
  const long = Math.max(box.x1 - box.x0, box.y1 - box.y0), by = (wanted * long - thickness(drawing)) * 0.6, most = 0.045 * long;
  return [drawing, ...[0.5, 1].map((k) => k * Math.max(-most / 2, Math.min(most, by))).filter((d) => Math.abs(d) >= 1).map((d) => thicker(drawing, d))];
}

/** How much every colour is a mere blob: compared with the ellipse that has the same middle, size and direction */
function blobs(o: Uint8Array, paints: number): number[] {
  return range(paints).map((k) => {
    const at: number[] = [];
    for (let i = 0; i < M; i++) if (o[i] === k + 1) at.push(i);
    if (at.length < 6) return 0;
    const mx = at.reduce((s, i) => s + (i % N), 0) / at.length, my = at.reduce((s, i) => s + Math.floor(i / N), 0) / at.length;
    let a = 0, b = 0, c = 0;
    for (const i of at) { const x = (i % N) - mx, y = Math.floor(i / N) - my; a += x * x; b += x * y; c += y * y; }
    a = a / at.length + 0.1; b /= at.length; c = c / at.length + 0.1;
    let both = 0, any = 0;
    for (let i = 0; i < M; i++) {
      const x = (i % N) - mx, y = Math.floor(i / N) - my, mine = o[i] === k + 1, round = (c * x * x - 2 * b * x * y + a * y * y) / (a * c - b * b) <= 4;
      if (mine && round) both++;
      if (mine || round) any++;
    }
    return both / any;
  });
}

interface Fit { like: number; place: Place; blob: number }
const NOTHING: Fit = { like: 0, place: [1, 1, 0, 0], blob: 0 };
interface Side { look: Look; blobs: number[]; /** Of its lines, as a part of its longer side */ thickness: number; sheet: boolean }
function sideOf(g: Grid, paints: number, sheet = false): Side | null {
  const box = boxOf(g);
  if (!box) return null;
  const o = put(g, box, NOTHING.place, sheet);
  return { sheet, look: lookAt(o, paints), blobs: blobs(o, paints), thickness: thickness(g) / Math.max(box.x1 - box.x0, box.y1 - box.y0) };
}
/** The best of all places and sizes nearby. Stretching costs a bit. */
function fit(target: Side | null, drawing: Grid, paints: number): Fit {
  const first = boxOf(drawing);
  if (!target || !first) return NOTHING;
  const value = (g: Grid, b: Box, p: Place) => like(target.look, lookAt(put(g, b, p, target.sheet), paints)) - 0.1 * Math.abs(Math.log(p[0] / p[1]));
  let place = NOTHING.place, best = -1, now = drawing, box = first;
  for (const g of target.sheet ? [drawing] : pens(drawing, first, target.thickness)) { const b = boxOf(g); if (!b) continue; const v = value(g, b, place); if (v > best) { best = v; now = g; box = b; } }
  for (const step of [0.12, 0.06]) for (let round = 0; round < 3; round++) {
    let better = false;
    for (let i = 0; i < 4; i++) for (const sign of [1, -1]) {
      const q = place.map((v, k) => (k === i ? v + sign * step * (i < 2 ? 1 : 0.6) : v)) as unknown as Place;
      if (q[0] <= 0.7 || q[1] <= 0.7 || q[0] >= 1.4 || q[1] >= 1.4) continue;
      const v = value(now, box, q);
      if (v > best) { best = v; place = q; better = true; }
    }
    if (!better) break;
  }
  const o = put(now, box, place, target.sheet);
  const share = range(paints).map((k) => total(only(o, k + 1))), sum = total(share) || 1;
  return { like: best, place, blob: blobs(o, paints).reduce((s, v, k) => s + (share[k]! / sum) * Math.max(0, v - target.blobs[k]!), 0) };
}

/** Every closed empty area in the colour that is most around it: what somebody means who only draws the outline */
export function filled({ w, h, c }: Grid): Grid {
  const out = Uint8Array.from(c), seen = new Uint8Array(w * h);
  for (let from = 0; from < seen.length; from++) {
    if (seen[from] || c[from]) continue;
    const area = [from], around = new Map<number, number>();
    let edge = false;
    seen[from] = 1;
    for (let at = 0; at < area.length; at++) {
      const i = area[at]!, x = i % w;
      if (!x || x === w - 1 || i < w || i >= w * (h - 1)) edge = true;
      for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
        if (j < 0 || j >= c.length) continue;
        if (c[j]) around.set(c[j]!, (around.get(c[j]!) ?? 0) + 1);
        if (!c[j] && !seen[j]) { seen[j] = 1; area.push(j); }
      }
    }
    if (edge || !around.size) continue;
    const most = [...around].sort((p, q) => q[1] - p[1])[0]![0];
    for (const i of area) out[i] = most;
  }
  return { w, h, c: out };
}
export const plain = ({ w, h, c }: Grid): Grid => ({ w, h, c: c.map((v) => (v ? 1 : 0)) });

const curve = (f: Fit, { zero, full }: Marks, sheet = false): number => {
  const low = zero * (sheet ? SHEET_ZERO : ZERO), high = FULL * full + 1 - FULL;
  return f.like <= low ? 0 : 100 * Math.min(1, (f.like - low) / (high - low)) ** POWER * (1 - Math.min(1, BLOB * f.blob));
};

const sides = new WeakMap<Original, [Side | null, Side | null]>();
/** Points from 0 to 100, and where the drawing has to go so that it lies on the original */
export function score(original: Original, drawing: Grid): Score {
  if (!boxOf(drawing) || (original.sheet && drawing.c.every((v) => v === drawing.c[0]))) return { points: 0, place: NOTHING.place };
  let known = sides.get(original);
  if (!known) { known = [sideOf(original.grid, original.paints, original.sheet), original.plain ? sideOf(plain(original.grid), 1) : null]; sides.set(original, known); }
  const [side, shape] = known, solid = filled(drawing), empty = solid.c.every((v, i) => v === drawing.c[i]), as = fit(side, drawing, original.paints), ways = [curve(as, original.marks, original.sheet)];
  if (!empty && !original.sheet) ways.push(OUTLINE * curve(fit(side, solid, original.paints), original.marks));
  if (original.plain) {
    ways.push(COLOURS * curve(fit(shape, plain(drawing), 1), original.plain));
    if (!empty) ways.push(OUTLINE * COLOURS * curve(fit(shape, plain(solid), 1), original.plain));
  }
  return { points: Math.round(Math.max(...ways)), place: as.place };
}

/** For tools/signs.mjs: what mere shapes and shaking hands get with this original */
export function marksOf(grid: Grid, paints: number, blunt: readonly Grid[], good: readonly Grid[], sheet = false): Marks {
  const side = sideOf(grid, paints, sheet), round = (v: number) => Math.round(v * 1000) / 1000;
  return { zero: round(Math.max(...blunt.map((g) => fit(side, g, paints).like))), full: round(total(good.map((g) => fit(side, g, paints).like)) / good.length) };
}
