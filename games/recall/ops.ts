/** What a phone may send. It comes straight from a browser. */
import { checkAll, checkStroke, whole } from '../../frame/strokes';
import { BRUSHES, PAPER, type Op, type Pour } from './grid';

/** Nobody pours that often, and every time the server has to look where it goes */
export const MOST_POURS = 200;

/** paints: how many this sign has. White is always there as well. */
export function checkOps(value: unknown, paints: number): Op[] | null {
  return checkAll<Op>(value, (v) => {
    if (!v || typeof v !== 'object' || !('x' in v)) return checkStroke(v, paints + 1, BRUSHES.length);
    const { c, x, y } = v as Partial<Pour>;
    return whole(c, paints) && whole(x, PAPER) && whole(y, PAPER) ? { c, x, y } : null;
  });
}
