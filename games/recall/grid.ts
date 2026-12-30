/** A drawing as strokes and poured paint, and as a grid of colours. The same code on the phone and on the server, so that both see the same. No DOM. */

/** Colour, brush, then x, y, x, y ... in whole numbers from 0 to PAPER. Colour 0 is white, 1 is the first paint of the sign. */
export interface Line { c: number; b: number; p: number[] }
/** Paint poured at one point */
export interface Pour { c: number; x: number; y: number }
export type Op = Line | Pour;
export const isPour = (op: Op): op is Pour => 'x' in op;

/** Which colour every point has, row by row. 0 is the paper. */
export interface Grid { w: number; h: number; c: Uint8Array }

export const PAPER = 1000;
/** Thin and thick, in units of the paper */
export const BRUSHES = [16, 49] as const;
/** The grid has so many points on each side */
export const FINE = 200;
const M = FINE * FINE, UNIT = PAPER / FINE;

export const blank = (): Uint8Array => new Uint8Array(M);

function line(o: Uint8Array, { c, b, p }: Line): void {
  const r = BRUSHES[b]! / 2 / UNIT;
  const dab = (ax: number, ay: number, bx: number, by: number) => {
    const dx = bx - ax, dy = by - ay, length = dx * dx + dy * dy;
    for (let y = Math.max(0, Math.floor(Math.min(ay, by) - r)); y <= Math.min(FINE - 1, Math.max(ay, by) + r); y++) {
      for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - r)); x <= Math.min(FINE - 1, Math.max(ax, bx) + r); x++) {
        const t = length ? Math.max(0, Math.min(1, ((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / length)) : 0;
        if ((x + 0.5 - ax - t * dx) ** 2 + (y + 0.5 - ay - t * dy) ** 2 <= r * r) o[y * FINE + x] = c;
      }
    }
  };
  if (p.length < 4) dab(p[0]! / UNIT, p[1]! / UNIT, p[0]! / UNIT, p[1]! / UNIT);
  for (let i = 0; i + 3 < p.length; i += 2) dab(p[i]! / UNIT, p[i + 1]! / UNIT, p[i + 2]! / UNIT, p[i + 3]! / UNIT);
}

function flood(free: Uint8Array, from: number): Uint8Array {
  const seen = new Uint8Array(M), list = [from];
  seen[from] = 1;
  while (list.length) {
    const i = list.pop()!, x = i % FINE;
    for (const j of [x ? i - 1 : -1, x < FINE - 1 ? i + 1 : -1, i - FINE, i + FINE]) if (j >= 0 && j < M && free[j] && !seen[j]) { seen[j] = 1; list.push(j); }
  }
  return seen;
}
function outside(m: Uint8Array): boolean {
  for (let i = 0; i < FINE; i++) if (m[i] || m[M - 1 - i] || m[i * FINE] || m[i * FINE + FINE - 1]) return true;
  return false;
}
/** Only what is at least this far away from everything that is not free */
function tight(free: Uint8Array, r: number): Uint8Array {
  const o = new Uint8Array(M);
  for (let y = 0; y < FINE; y++) for (let x = 0; x < FINE; x++) {
    let ok = free[y * FINE + x]!;
    for (let a = -r; ok && a <= r; a++) for (let b = -r; b <= r; b++) {
      const v = y + a, u = x + b;
      if (a * a + b * b <= r * r && v >= 0 && u >= 0 && v < FINE && u < FINE && !free[v * FINE + u]) { ok = 0; break; }
    }
    o[y * FINE + x] = ok;
  }
  return o;
}
function grown(m: Uint8Array, free: Uint8Array): Uint8Array {
  const o = Uint8Array.from(m);
  for (let i = 0; i < M; i++) if (!m[i] && free[i] && ((i % FINE && m[i - 1]) || (i % FINE < FINE - 1 && m[i + 1]) || m[i - FINE] || m[i + FINE])) o[i] = 1;
  return o;
}

/** Where poured paint goes. A small gap in a line does not let it out: then it is looked at as if the lines were thicker. */
export function region(o: Uint8Array, { x, y }: Pour): Uint8Array {
  const at = Math.min(FINE - 1, Math.floor(y / UNIT)) * FINE + Math.min(FINE - 1, Math.floor(x / UNIT)), free = o.map((c) => (c === o[at] ? 1 : 0)), all = flood(free, at);
  if (!outside(all)) return all;
  for (const r of [6, 4, 2]) {
    const inner = tight(free, r);
    if (!inner[at]) continue;
    let area = flood(inner, at);
    for (let n = 0; n <= r + 1; n++) area = grown(area, free);
    if (!outside(area)) return area;
  }
  return all;
}

export function apply(o: Uint8Array, op: Op): void {
  if (!isPour(op)) { line(o, op); return; }
  const area = region(o, op);
  for (let i = 0; i < M; i++) if (area[i]) o[i] = op.c;
}
export function gridOf(ops: readonly Op[]): Grid {
  const c = blank();
  for (const op of ops) apply(c, op);
  return { w: FINE, h: FINE, c };
}
