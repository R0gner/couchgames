/** The originals as grids of colours. tools/signs.mjs writes them, only the server reads them. */
import { hash } from '../../frame/hash';
import type { Grid } from './grid';
import type { Marks, Original } from './score';
import type { Sign } from './types';

export interface Packed { /** Of the SVG and its colours, so that a test sees when the tool has to run again */ hash: string; w: number; h: number; runs: string; marks: Marks; plain?: Marks }

/** Colours in a row: the letter says which (a is the paper), the number how often, left out for once */
export const pack = (c: Uint8Array): string => {
  let out = '';
  for (let i = 0; i < c.length;) { let n = 1; while (c[i + n] === c[i]) n++; out += String.fromCharCode(97 + c[i]!) + (n > 1 ? n : ''); i += n; }
  return out;
};
export function unpack({ w, h, runs }: Pick<Packed, 'w' | 'h' | 'runs'>): Grid {
  const c = new Uint8Array(w * h);
  let at = 0;
  for (const [, letter, n] of runs.matchAll(/([a-z])(\d*)/g)) { const to = at + (n ? Number(n) : 1); c.fill(letter!.charCodeAt(0) - 97, at, to); at = to; }
  return { w, h, c };
}

/** On paper in the shape of a flag white is a colour like the others: then all of the paper counts */
export const whitened = ({ w, h, c }: Grid, paints: number): Grid => ({ w, h, c: c.map((v) => v || paints + 1) });
export function cropped({ w, c }: Grid, [a, b]: readonly [number, number]): Grid {
  const wide = a >= b ? w : Math.round((w * a) / b), high = a >= b ? Math.round((w * b) / a) : w, o = new Uint8Array(wide * high);
  for (let y = 0; y < high; y++) o.set(c.subarray(y * w, y * w + wide), y * wide);
  return { w: wide, h: high, c: o };
}
/** What the scoring compares, for the original and for a drawing alike */
export const paintsOf = (sign: Pick<Sign, 'paints' | 'paper'>): number => sign.paints.length + (sign.paper ? 1 : 0);
export const compared = (sign: Pick<Sign, 'paints' | 'paper'>, drawing: Grid): Grid => (sign.paper ? whitened(cropped(drawing, sign.paper), sign.paints.length) : drawing);

export const originalOf = (sign: Pick<Sign, 'paints' | 'paper'>, packed: Omit<Packed, 'hash'>): Original => ({ grid: unpack(packed), paints: paintsOf(sign), marks: packed.marks, sheet: !!sign.paper, plain: packed.plain });

/** Changes whenever the tool has to run again */
export const keyOf = (sign: Pick<Sign, 'paints' | 'paper'>, svg: string): string => hash(`${svg}|${sign.paints.join()}|${sign.paper?.join() ?? ''}`);
