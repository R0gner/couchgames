/**
 * Real controllers, navigator.getGamepads(). PadReader is pure: what is pressed goes in with the time, what somebody wants comes
 * out. Which button does what in a menu comes from the SDK, so that it is the same in every game.
 */
import { asButtons } from '../../../frame/remote';
import { asStandard, menuButtons } from '../../../sdk/controllers';
import type { Press, Direction } from './steer';

export interface RawPad { index: number; id: string; mapping: string; buttons: readonly { pressed: boolean }[]; axes: readonly number[] }
/** other: a button that does nothing here, or one that was held already when the controller was seen for the first time. It only says that somebody is there. */
export interface Pressed { pad: number; press: Press | 'other'; /** A direction that comes again because it is still held */ held?: true }
const CROSS: readonly (readonly [Direction, number])[] = [['up', 12], ['down', 13], ['left', 14], ['right', 15]];

/** What this lobby calls them. The buttons are the same in every game: docs/controls.md. */
const PRESSES = ['choose', 'back', 'wish', 'menu'] as const;
function buttonsOf(p: RawPad): Record<(typeof PRESSES)[number], readonly number[]> {
  const { confirm, back, special, menu } = menuButtons(p.id);
  return { choose: confirm, back, wish: special, menu };
}

/** From here on a stick is a direction, and until it is back below the second one it stays that */
const PUSHED = 0.6, LET_GO = 0.35;
const FIRST = 400, NEXT = 140;

function directionOf(p: RawPad, was: Direction | null): Direction | null {
  if (p.mapping === 'standard') for (const [d, b] of CROSS) if (p.buttons[b]?.pressed) return d;
  const sticks: (readonly [number, number])[] = [[p.axes[0] ?? 0, p.axes[1] ?? 0]];
  // Without the standard mapping the cross is two axes at the end
  if (p.mapping !== 'standard' && p.axes.length >= 6) { const n = p.axes.length; sticks.push([p.axes[n - 2]!, p.axes[n - 1]!]); }
  for (const [x, y] of sticks) {
    const wide = Math.abs(x) > Math.abs(y), much = Math.max(Math.abs(x), Math.abs(y));
    const d: Direction = wide ? (x < 0 ? 'left' : 'right') : y < 0 ? 'up' : 'down';
    if (much > (d === was ? LET_GO : PUSHED)) return d;
  }
  return null;
}

interface Before { direction: Direction | null; again: number; held: Set<number>; others: boolean }

export class PadReader {
  private readonly before = new Map<number, Before>();

  /**
   * Everything new since the last look. What was held already when a controller is seen for the first time does nothing: they come
   * back from a game with a finger on the button. But a browser only shows a controller once a button is pressed.
   */
  read(pads: readonly (RawPad | null)[], now: number): Pressed[] {
    const out: Pressed[] = [], there = new Set<number>();
    for (const raw of pads) {
      if (!raw) continue;
      const p = asStandard(raw);
      there.add(p.index);
      const map = buttonsOf(p), all = Object.values(map).flat(), held = new Set(all.filter((b) => p.buttons[b]?.pressed)), known = new Set([...all, ...(p.mapping === 'standard' ? CROSS.map(([, b]) => b) : [])]);
      const others = p.buttons.some((b, i) => b.pressed && !known.has(i));
      const was = this.before.get(p.index), direction = directionOf(p, was?.direction ?? null);
      if (!was) { this.before.set(p.index, { direction, again: Infinity, held, others }); if (p.buttons.some((b) => b.pressed)) out.push({ pad: p.index, press: 'other' }); continue; }
      if (direction !== was.direction) { was.again = now + FIRST; if (direction) out.push({ pad: p.index, press: direction }); }
      else if (direction && now >= was.again) { was.again = now + NEXT; out.push({ pad: p.index, press: direction, held: true }); }
      for (const press of PRESSES) if (map[press].some((b) => held.has(b) && !was.held.has(b))) out.push({ pad: p.index, press });
      if (others && !was.others) out.push({ pad: p.index, press: 'other' });
      was.others = others;
      was.direction = direction;
      was.held = held;
    }
    for (const index of Array.from(this.before.keys())) if (!there.has(index)) this.before.delete(index);
    return out;
  }
}

export const connected = (): (RawPad | null)[] => {
  // Forbidden in some frames, and then it throws
  try { return Array.from(navigator.getGamepads?.() ?? []); } catch { return []; }
};
/** Whether a button that chooses is down on this controller at the moment */
export const isChoosing = (pads: readonly (RawPad | null)[], pad: number): boolean => { const raw = pads.find((p) => p?.index === pad), p = raw && asStandard(raw); return !!p && buttonsOf(p).choose.some((b) => p.buttons[b]?.pressed); };
export const nameOfPad = (index: number): string => connected()[index]?.id ?? '';

/** Phones that are controllers in the game on this screen, by their owner. They count where somebody has to answer a question that lies over the game. */
const REMOTE_FROM = 1000;
const remote = new Map<string, RawPad>();
export function setRemote(person: string, state: { buttons: number; axes: readonly number[] } | null): void {
  if (!state) { remote.delete(person); return; }
  const index = remote.get(person)?.index ?? Math.max(REMOTE_FROM - 1, ...Array.from(remote.values(), (p) => p.index)) + 1;
  remote.set(person, { index, id: '', mapping: 'standard', buttons: asButtons(state.buttons).map((b) => ({ pressed: b > 0 })), axes: state.axes });
}

/** Looks at the controllers with every picture. Ends when the function that comes back is called. phones: also at those that are controllers. */
export function watchPads(onPress: (p: Pressed) => void, phones = false): () => void {
  const reader = new PadReader();
  let frame = 0;
  const look = (now: number): void => {
    frame = requestAnimationFrame(look);
    for (const p of reader.read(phones ? [...connected(), ...remote.values()] : connected(), now)) onPress(p);
  };
  frame = requestAnimationFrame(look);
  return () => cancelAnimationFrame(frame);
}

const KEYS: Readonly<Record<string, Press>> = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  Enter: 'choose', NumpadEnter: 'choose', Space: 'choose', Escape: 'back', Backspace: 'back', KeyW: 'wish',
};
export const pressOfKey = (code: string): Press | null => (Object.prototype.hasOwnProperty.call(KEYS, code) ? KEYS[code]! : null);
