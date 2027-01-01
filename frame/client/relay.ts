/**
 * Firefox numbers controllers anew in every window, by who presses first there: number 0 of the lobby may be number 2 in the frame of a
 * game, and then two people have swapped theirs (#139). So there the game gets no numbers. This page reads the controllers, and the game
 * hears them by person, as it does with phones. By `padId` it knows that it is none. Chrome and Edge have one list for all windows.
 */
import { useEffect, useRef } from 'preact/hooks';
import { connected, type RawPad } from '../../lobby/client/library/pads';
import type { Seat } from '../../sdk/contract';
import { asStandard } from '../../sdk/controllers';
import { BUTTONS, same, type PadState } from '../remote';

export const countsAnew = (agent: string): boolean => /\bFirefox\//.test(agent);
const ANEW = typeof navigator !== 'undefined' && countsAnew(navigator.userAgent);
/** Without a change it is said again so often, for a game that has just begun to listen */
const AGAIN_MS = 250;

/** Nobody has told what it is called. Without any name the game would take it for a phone. */
const NAMELESS = 'Controller';
/** The contract drops longer ones (seat() in sdk/contract.ts), and then it would be a phone again */
const LONGEST = 200;
/** What the frame is told: no number that means somebody else there, but what it is */
export const seatsInFrame = (seats: readonly Seat[], anew = ANEW): Seat[] => seats.map((s) => {
  if (!anew || typeof s.pad !== 'number') return s;
  return { ...s, pad: null, padId: s.padId?.slice(0, LONGEST) || NAMELESS };
});

const axis = (pad: RawPad, i: number): number => Math.max(-1, Math.min(1, pad.axes[i] ?? 0));
/** A controller as a phone would say it. null: it is not there. */
export function stateOf(raw: RawPad | null | undefined): PadState | null {
  if (!raw) return null;
  const pad = asStandard(raw);
  return { buttons: pad.buttons.slice(0, BUTTONS).reduce((bits, b, i) => bits | (b.pressed ? 2 ** i : 0), 0), axes: [axis(pad, 0), axis(pad, 1), axis(pad, 2), axis(pad, 3)] };
}

const alike = (a: PadState | null, b: PadState | null): boolean => (a && b ? same(a, b) : a === b);
/** give: to the game */
export function useRelay(seats: readonly Seat[], give: (person: string, state: PadState | null) => void): void {
  const mine = seats.flatMap((s) => (typeof s.pad === 'number' ? { person: s.person, pad: s.pad } : [])), latest = useRef({ mine, give });
  latest.current = { mine, give };
  const on = ANEW && mine.length > 0;
  useEffect(() => {
    if (!on) return;
    const said = new Map<string, { state: PadState | null; at: number }>();
    let frame = 0;
    const look = (now: number): void => {
      frame = requestAnimationFrame(look);
      const all = connected();
      for (const { person, pad } of latest.current.mine) {
        const state = stateOf(all.find((p) => p?.index === pad)), last = said.get(person);
        if (last && alike(last.state, state) && now - last.at < AGAIN_MS) continue;
        said.set(person, { state, at: now });
        latest.current.give(person, state);
      }
    };
    frame = requestAnimationFrame(look);
    return () => cancelAnimationFrame(frame);
  }, [on]);
}
