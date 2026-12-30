/**
 * How a drawing gets onto a canvas. Lines are smooth, and where paint goes is decided on the coarse grid of grid.ts, so that phone and
 * server always agree. Along a line the paint keeps the soft edge that was there: no steps, and no white seam.
 */
import { BRUSHES, FINE, PAPER, apply, blank, highOf, isPour, region, wideOf, type Op, type Paper, type Pour } from '../grid';
import { pathOf } from '../../../frame/strokes';

type Colour = readonly [number, number, number];
const rgb = (hex: string): Colour => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as unknown as Colour;
export const WHITE = '#ffffff';

/** Where a poured paint has gone does not change any more: whatever came before it stays the same, only the last step can be taken back */
const areas = new WeakMap<Pour, Uint8Array>();

export function stroke(ctx: CanvasRenderingContext2D, colour: string, brush: number, p: readonly number[]): void {
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.strokeStyle = colour;
  ctx.lineWidth = BRUSHES[brush]!;
  ctx.stroke(new Path2D(pathOf(p)));
}

/** One drawing on one canvas. k: so many pixels for each unit of the paper. */
export class Painting {
  private grid: Uint8Array;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly colours: readonly string[];
  constructor(private readonly canvas: HTMLCanvasElement, paints: readonly string[], private readonly paper: Paper | undefined, private readonly k: number) {
    canvas.width = Math.round(wideOf(paper) * k);
    canvas.height = Math.round(highOf(paper) * k);
    this.ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    this.colours = [WHITE, ...paints];
    this.grid = blank(paper);
    this.all([]);
  }

  all(ops: readonly Op[]): void {
    this.grid = blank(this.paper);
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.fillStyle = WHITE;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.setTransform(this.k, 0, 0, this.k, 0, 0);
    for (const op of ops) this.more(op);
  }

  more(op: Op): void {
    if (!isPour(op)) { stroke(this.ctx, this.colours[op.c]!, op.b, op.p); apply(this.grid, op); return; }
    let area = areas.get(op);
    if (!area) { area = region(this.grid, op, this.paper); areas.set(op, area); }
    this.pour(area, op.c);
    for (let i = 0; i < area.length; i++) if (area[i]) this.grid[i] = op.c;
  }

  /** Nothing would change */
  same({ x, y, c }: Pour): boolean {
    const at = (v: number): number => Math.min(FINE - 1, Math.floor((v / PAPER) * FINE));
    return this.grid[at(y) * FINE + at(x)] === c;
  }

  private pour(area: Uint8Array, c: number): void {
    const { grid, ctx } = this, first = area.indexOf(1);
    if (first < 0) return;
    const under = grid[first]!, from = rgb(this.colours[under]!), to = rgb(this.colours[c]!), cell = (PAPER / FINE) * this.k, { width, height } = this.canvas;
    const at = (o: Uint8Array, u: number, v: number): number => o[Math.max(0, Math.min(FINE - 1, v)) * FINE + Math.max(0, Math.min(FINE - 1, u))]!;
    let x0 = FINE, x1 = 0, y0 = FINE, y1 = 0;
    for (let i = 0; i < area.length; i++) if (area[i]) { const u = i % FINE, v = (i - u) / FINE; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); }
    const left = Math.max(0, Math.floor((x0 - 1) * cell)), top = Math.max(0, Math.floor((y0 - 1) * cell)), wide = Math.min(width, Math.ceil((x1 + 2) * cell)) - left, high = Math.min(height, Math.ceil((y1 + 2) * cell)) - top;
    if (wide < 1 || high < 1) return;
    const image = ctx.getImageData(left, top, wide, high), d = image.data;
    // Whatever has another colour may be painted over up to its soft edge. The same colour on the other side of a gap stays as it is.
    const open = grid.map((g, i) => (g === under && !area[i] ? 0 : 1)), step = to.map((v, i) => v - from[i]!), others = this.colours.map((hex) => { const q = rgb(hex).map((v, i) => v - from[i]!); return { q, long: q.reduce((s, v) => s + v * v, 0) }; });
    /** 0 has nothing to do with it, 1 lies at its edge, 2 is in the middle of it. For every point of the grid, there are many more on the canvas. */
    const kind = new Uint8Array(area.length);
    for (let v = Math.max(0, y0 - 1); v <= Math.min(FINE - 1, y1 + 1); v++) for (let u = Math.max(0, x0 - 1); u <= Math.min(FINE - 1, x1 + 1); u++) {
      let near = 0;
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) near += at(area, u + a, v + b);
      kind[v * FINE + u] = near === 9 ? 2 : near ? 1 : 0;
    }
    for (let y = 0; y < high; y++) {
      const fy = (y + top + 0.5) / cell, v = Math.min(FINE - 1, Math.floor(fy));
      for (let x = 0; x < wide; x++) {
        const fx = (x + left + 0.5) / cell, u = Math.min(FINE - 1, Math.floor(fx)), what = kind[v * FINE + u];
        if (!what) continue;
        const i = (y * wide + x) * 4;
        if (what === 2) { d[i] = to[0]; d[i + 1] = to[1]; d[i + 2] = to[2]; continue; }
        // How much of this point is still what the paint is poured on: the rest belongs to a line beside it
        const own = [d[i]! - from[0], d[i + 1]! - from[1], d[i + 2]! - from[2]] as const;
        let rest = 1;
        if (own[0] * own[0] + own[1] * own[1] + own[2] * own[2] > 27) {
          let least = Infinity;
          for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
            const other = others[at(grid, u + a, v + b)];
            if (!other?.long) continue;
            const t = Math.max(0, Math.min(1, (own[0] * other.q[0]! + own[1] * other.q[1]! + own[2] * other.q[2]!) / other.long));
            const off = (own[0] - t * other.q[0]!) ** 2 + (own[1] - t * other.q[1]!) ** 2 + (own[2] - t * other.q[2]!) ** 2;
            if (off < least) { least = off; rest = 1 - t; }
          }
        }
        // Across a gap there is no line, so the edge is made soft here
        const gx = fx - 0.5, gy = fy - 0.5, gu = Math.floor(gx), gv = Math.floor(gy), tx = gx - gu, ty = gy - gv;
        const inside = (at(open, gu, gv) * (1 - tx) + at(open, gu + 1, gv) * tx) * (1 - ty) + (at(open, gu, gv + 1) * (1 - tx) + at(open, gu + 1, gv + 1) * tx) * ty;
        rest *= Math.max(0, Math.min(1, (inside - 0.5) * cell + 0.5));
        for (let n = 0; n < 3; n++) d[i + n] = d[i + n]! + rest * step[n]!;
      }
    }
    ctx.putImageData(image, left, top);
  }
}
