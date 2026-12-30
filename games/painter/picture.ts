/** A picture as lines in a square of 1000, with the paints and brushes of this game. No DOM. */
import { checkAll, checkStroke, type Stroke } from '../../frame/strokes';

export * from '../../frame/strokes';
export type Picture = Stroke[];

/** They can be told apart, and all of them can be seen on white */
export const PAINTS = ['#1c1c22', '#7d4a22', '#df2a22', '#ff8a0d', '#f5c400', '#1f9a43', '#1f62e6', '#ff6fb1'] as const;
/** Thin and thick, in units of the paper */
export const BRUSHES = [13, 52] as const;

/** The strokes as they may be kept, null for nonsense. They come straight from a browser. */
export const checkStrokes = (value: unknown): Picture | null => checkAll(value, (s) => checkStroke(s, PAINTS.length, BRUSHES.length));
