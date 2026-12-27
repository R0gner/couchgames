/** What everybody at this device does. The lobby says who has which input, a phone as a controller looks the same as a real one. */
import { pads, type Lobby } from 'couchgames-sdk';
import type { Move } from './rules';

const DEAD = 0.25, A = 0, B = 1;
export const keys = new Set<string>();
addEventListener('keydown', (e) => { keys.add(e.code); });
addEventListener('keyup', (e) => { keys.delete(e.code); });
addEventListener('blur', () => keys.clear());

const either = (...codes: string[]): number => Number(codes.some((c) => keys.has(c)));
export const keyboard = (): Move => ({ x: either('ArrowRight', 'KeyD') - either('ArrowLeft', 'KeyA'), y: either('ArrowDown', 'KeyS') - either('ArrowUp', 'KeyW') });

export interface Inputs {
  moves(): Map<string, Move>;
  /** Buttons that have been pressed since the last question, for menus. go: A, back: B */
  pressed(): { go: boolean; back: boolean };
}

export function inputsOf(lobby: Lobby): Inputs {
  const controllers = pads(lobby);
  let before = new Set<string>();
  return {
    moves() {
      const out = new Map<string, Move>();
      for (const { person, input } of lobby.seats) {
        if (input === 'keyboard') out.set(person, keyboard());
        const pad = controllers.of(person);
        if (!pad) continue;
        const [x, y] = pad.axes as [number, number], cross = { x: pad.buttons[15]!.value - pad.buttons[14]!.value, y: pad.buttons[13]!.value - pad.buttons[12]!.value };
        out.set(person, cross.x || cross.y ? cross : Math.hypot(x, y) > DEAD ? { x, y } : { x: 0, y: 0 });
      }
      return out;
    },
    pressed() {
      const now = new Set<string>();
      for (const { person } of lobby.seats) controllers.of(person)?.buttons.forEach((b, i) => { if (b.pressed) now.add(`${person} ${i}`); });
      const fresh = Array.from(now).filter((k) => !before.has(k));
      before = now;
      return { go: fresh.some((k) => k.endsWith(` ${A}`)), back: fresh.some((k) => k.endsWith(` ${B}`)) };
    },
  };
}
