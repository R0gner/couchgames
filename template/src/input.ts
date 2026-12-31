/** What everybody at this device does. The lobby says who has which input, a phone as a controller looks the same as a real one. */
import { kindOfPad, pads, type Lobby, type Pad } from 'couchgames-sdk';
import type { Move } from './rules';

const DEAD = 0.25, LOWER = 0, RIGHT = 1, LEFT = 2;
/**
 * In menus the lower button confirms and the left one goes back, whatever is printed on them. The right one does what people of this
 * controller are used to. A phone has "OK" and "Back" for it. As in every game of the lobby: docs/controls.md of Couchgames.
 */
function menuOf({ id }: Pad): { go: readonly number[]; back: readonly number[] } {
  if (!id) return { go: [LOWER], back: [RIGHT] };
  return kindOfPad(id) === 'nintendo' ? { go: [LOWER, RIGHT], back: [LEFT] } : { go: [LOWER], back: [LEFT, RIGHT] };
}
export const keys = new Set<string>();
addEventListener('keydown', (e) => { keys.add(e.code); });
addEventListener('keyup', (e) => { keys.delete(e.code); });
addEventListener('blur', () => keys.clear());

const either = (...codes: string[]): number => Number(codes.some((c) => keys.has(c)));
export const keyboard = (): Move => ({ x: either('ArrowRight', 'KeyD') - either('ArrowLeft', 'KeyA'), y: either('ArrowDown', 'KeyS') - either('ArrowUp', 'KeyW') });

export interface Inputs {
  moves(): Map<string, Move>;
  /** Buttons that have been pressed since the last question, for menus */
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
      for (const { person } of lobby.seats) {
        const pad = controllers.of(person);
        if (!pad) continue;
        for (const [does, buttons] of Object.entries(menuOf(pad))) for (const b of buttons) if (pad.buttons[b]!.pressed) now.add(`${does} ${person} ${b}`);
      }
      const fresh = Array.from(now).filter((k) => !before.has(k));
      before = now;
      return { go: fresh.some((k) => k.startsWith('go ')), back: fresh.some((k) => k.startsWith('back ')) };
    },
  };
}
