/**
 * Where a drawing and the original have to be so that they lie on each other. The scoring has found out how the drawing has to be
 * stretched and moved, here it becomes numbers for the views, in units of the paper. No DOM.
 */
import { FINE, PAPER, highOf, wideOf, type Paper } from './grid';
import { boxOf, type Place } from './score';
import type { Grid } from './grid';

/** What is at x of the drawing goes to `kx * x + x0`, and the same downwards */
export type Lay = readonly [kx: number, ky: number, x0: number, y0: number];
/** Left, top, width and height */
export type Rect = readonly [number, number, number, number];

/** The longer side of the original on a square paper. A flag has all of its paper. */
const LONG = 760, UNIT = PAPER / FINE;
const round = (n: number): number => Math.round(n * 1000) / 1000;
const middle = (paper?: Paper): [number, number] => [wideOf(paper) / 2, highOf(paper) / 2];
const longOf = (paper?: Paper): number => (paper ? PAPER : LONG);

export function rectOf(original: Grid, paper?: Paper): Rect {
  const box = boxOf(original)!, k = longOf(paper) / Math.max(box.x1 - box.x0, box.y1 - box.y0), [x, y] = middle(paper);
  return [round(x - ((box.x0 + box.x1) / 2) * k), round(y - ((box.y0 + box.y1) / 2) * k), round(original.w * k), round(original.h * k)];
}
/** drawing: as it was compared with the original */
export function layOf(drawing: Grid, [sx, sy, dx, dy]: Place, paper?: Paper): Lay {
  const box = boxOf(drawing);
  if (!box) return [1, 1, 0, 0];
  const long = longOf(paper), k = long / Math.max(box.x1 - box.x0, box.y1 - box.y0) / UNIT, [x, y] = middle(paper);
  const kx = k * sx, ky = k * sy;
  return [round(kx), round(ky), round(x + dx * long - kx * ((box.x0 + box.x1) / 2) * UNIT), round(y + dy * long - ky * ((box.y0 + box.y1) / 2) * UNIT)];
}
