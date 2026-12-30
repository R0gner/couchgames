/** Something from very near that slowly gets wider. The server and all pages reckon with the same, so everybody sees the same at the same time. Free of the DOM. */
import type { Crop } from '../types';

/** In milliseconds, from when the question is there: so long it stays as near as it is. The first second of it goes by with loading. */
export const HOLD = 5000;
/** So long it takes to get as wide as it can */
export const WIDEN = 16_000;
/** What is left of the points in the end */
export const LEAST = 0.2;
/** For the first one who is right. Nobody gets more than 100. */
export const FIRST = 10;
/** A wider picture is on its way so long before it is needed, and not earlier: nobody shall find it on their phone */
const AHEAD = 3000;

const part = (ms: number): number => Math.max(0, Math.min(1, (ms - HOLD) / WIDEN));
/** What an answer is still worth, 1 is all of it */
export const shareAt = (ms: number): number => 1 - (1 - LEAST) * part(ms);
/** How much of the whole width there is to see. It always gets wider at the same pace: twice as wide takes as long at the beginning as in the end. */
export const widthAt = (ms: number, [near]: readonly Crop[]): number => near![2] ** (1 - part(ms));
/** How many of the two wider pictures the pages may have by now */
export const widerAt = (ms: number, crops: readonly Crop[]): number => crops.filter((crop) => widthAt(ms + AHEAD, crops) > crop[2]).length;

const WHOLE: Crop = [0, 0, 1];
/** What there is to see at this width. It goes from one of the pictures to the next, so it never leaves the one that is next. */
export function viewOf(width: number, crops: readonly Crop[]): Crop {
  const all = crops.concat([WHOLE]), next = Math.max(1, all.findIndex((c) => c[2] >= width)), from = all[next - 1]!, to = all[next]!;
  const t = Math.max(0, Math.min(1, (width - from[2]) / (to[2] - from[2]))), between = (i: 0 | 1 | 2): number => from[i] + (to[i] - from[i]) * t;
  return [between(0), between(1), between(2)];
}
