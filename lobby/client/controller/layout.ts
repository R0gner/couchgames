/**
 * Where everything is on a phone that is a controller, in pixels of the phone lying on its side. A thumb finds it without looking:
 * the left half is one stick, the right half is filled with buttons up to its edges, few and large, nothing between them.
 */
import type { PadLayout } from '../../../sdk/contract';

export interface Box { x: number; y: number; width: number; height: number }
export interface Place extends Box { button: number; hold: boolean }
export interface Face { stick: Box; look: Box | null; buttons: Place[]; /** Along the upper edge: who this is, and the buttons for menus */ strip: Box; small: Place[] }

/** If the game says nothing: the four large ones and the shoulders. The words for them are in texts/. */
export const USUAL: readonly (readonly number[])[] = [[0, 1], [2, 3], [4, 5], [6, 7]];
/**
 * What every menu needs. A game gives button 0 a name like "Roll", and nobody would choose something with that, so it is up there
 * as well with the word for menus.
 */
const CHOOSE = 0, BACK = 1, MENU = 9;

export const STRIP = 64, SMALL_WIDTH = 104;
/** The stick has a little more than half of the width, the thumb that moves needs it */
const RIGHT_FROM = 0.5, FIRST_ROW = 1.4, LOOK_SHARE = 0.5;

export function faceOf(pad: PadLayout | undefined, width: number, height: number): Face {
  const rows = pad ? pad.rows.map((r) => r.map((b) => ({ button: b.button, hold: !!b.hold }))) : USUAL.map((r) => r.map((button) => ({ button, hold: false })));
  const left = Math.round(width * RIGHT_FROM), right = width - left, room = height - STRIP, used = pad?.look ? room * (1 - LOOK_SHARE) : room;
  const weights = rows.map((_, i) => (i || rows.length > 3 ? 1 : FIRST_ROW)), all = weights.reduce((a, b) => a + b, 0);
  let bottom = STRIP + used;
  const buttons = rows.flatMap((row, i): Place[] => {
    const high = (used * weights[i]!) / all, wide = right / row.length;
    bottom -= high;
    return row.map((b, k) => ({ ...b, x: left + k * wide, y: bottom, width: wide, height: high }));
  });
  const missing = pad ? [CHOOSE, BACK, MENU] : [MENU];
  return {
    stick: { x: 0, y: STRIP, width: left, height: room }, look: pad?.look ? { x: left, y: STRIP + used, width: right, height: room - used } : null, buttons,
    strip: { x: 0, y: 0, width, height: STRIP },
    small: missing.map((button, i) => ({ button, hold: false, x: width - (missing.length - i) * SMALL_WIDTH, y: 0, width: SMALL_WIDTH, height: STRIP })),
  };
}

const contains = (b: Box, x: number, y: number, more = 0): boolean => x >= b.x - more && x < b.x + b.width + more && y >= b.y - more && y < b.y + b.height + more;
/** So far on both sides of the line between two buttons that are held a thumb presses both */
const SEAM = 18;
/** So far beyond its edge a button stays pressed: a thumb rolls a little */
const STAYS = 12;

/** Which buttons a finger presses that is at this point. before: those it has pressed until now. */
export function pressedAt({ buttons }: Face, x: number, y: number, before: readonly number[] = []): number[] {
  const holds = buttons.filter((b) => b.hold && contains(b, x, y, SEAM) && y >= b.y && y < b.y + b.height);
  if (holds.length > 1) return holds.map((b) => b.button);
  const was = before.length === 1 && buttons.find((b) => b.button === before[0]);
  if (was && contains(was, x, y, STAYS)) return [was.button];
  const now = buttons.find((b) => contains(b, x, y));
  // A thumb that has slipped off all of them still means the last one
  return now ? [now.button] : before.slice();
}
export const smallAt = ({ small }: Face, x: number, y: number): number | null => small.find((b) => contains(b, x, y))?.button ?? null;
export const isIn = contains;
