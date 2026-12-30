/** From something very near back to the whole picture. Free of the DOM. */
import type { Crop } from '../types';

const WHOLE: Crop = [0, 0, 1];
/** What there is to see at this width. It goes from one of the pictures to the next, so it never leaves the one that is next. */
export function viewOf(width: number, crops: readonly Crop[]): Crop {
  const all = crops.concat([WHOLE]), next = Math.max(1, all.findIndex((c) => c[2] >= width)), from = all[next - 1]!, to = all[next]!;
  const t = Math.max(0, Math.min(1, (width - from[2]) / (to[2] - from[2]))), between = (i: 0 | 1 | 2): number => from[i] + (to[i] - from[i]) * t;
  return [between(0), between(1), between(2)];
}
