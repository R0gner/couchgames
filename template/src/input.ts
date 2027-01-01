/** What everybody at this device does. The lobby says who has which input, a phone as a controller looks the same as a real one. */
import { kindOfPad, pads, type Lobby, type Pad } from 'couchgames-sdk';
import type { Press } from './choosing';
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
/** Also those that were let go again before anybody has looked */
const tapped = new Set<string>();
addEventListener('keydown', (e) => { keys.add(e.code); if (!e.repeat) tapped.add(e.code); });
addEventListener('keyup', (e) => { keys.delete(e.code); });
addEventListener('blur', () => keys.clear());

const either = (...codes: string[]): number => Number(codes.some((c) => keys.has(c)));
export const keyboard = (): Move => ({ x: either('ArrowRight', 'KeyD') - either('ArrowLeft', 'KeyA'), y: either('ArrowDown', 'KeyS') - either('ArrowUp', 'KeyW') });

/** With what somebody plays, for the hints */
export type Kind = 'keyboard' | 'controller' | 'phone';
export interface Inputs {
  moves(): Map<string, Move>;
  /** What everybody does in a menu. Ask in every picture: only what is new since the last time is a press. */
  menu(): (Press & { kind: Kind })[];
  kindOf(person: string): Kind;
}

export function inputsOf(lobby: Lobby): Inputs {
  const controllers = pads(lobby);
  /** What was down the last time, by person. Whoever is not in there has brought their press from somewhere else, so it is none. */
  const before = new Map<string, readonly boolean[]>();
  // The seat knows it before anything was pressed. The browser only shows a controller after that.
  const kindOf = (person: string): Kind => { const seat = lobby.seats.find((s) => s.person === person); if (seat?.input === 'keyboard') return 'keyboard'; return typeof seat?.pad === 'number' ? 'controller' : 'phone'; };
  /** Confirm, back, left, right */
  const downs = (person: string): boolean[] => {
    if (kindOf(person) === 'keyboard') return [['Enter', 'NumpadEnter', 'Space'], ['Escape'], ['ArrowLeft', 'KeyA'], ['ArrowRight', 'KeyD']].map((codes) => codes.some((c) => keys.has(c) || tapped.has(c)));
    const pad = controllers.of(person);
    if (!pad) return [false, false, false, false];
    const { go, back } = menuOf(pad), any = (buttons: readonly number[]) => buttons.some((b) => pad.buttons[b]!.pressed), x = pad.axes[0]!;
    return [any(go), any(back), any([14]) || x < -0.6, any([15]) || x > 0.6];
  };
  return {
    kindOf,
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
    menu() {
      const out = lobby.seats.map(({ person }) => {
        const now = downs(person), was = before.get(person) ?? [true, true, true, true], [go, back, left, right] = now.map((d, i) => d && !was[i]) as [boolean, boolean, boolean, boolean];
        before.set(person, now);
        return { person, kind: kindOf(person), go, back, turn: (Number(right) - Number(left)) as Press['turn'], down: now[0]! };
      });
      tapped.clear();
      return out;
    },
  };
}
