/** Buttons one after the other, for controllers and the keyboard. For whatever has only a few of them: questions, messages, the trial pages. */
import { useEffect, useRef } from 'preact/hooks';
import { pressOfKey, watchPads } from '../../lobby/client/library/pads';
import { step, type Direction, type Press } from '../../lobby/client/library/steer';

/** By fingers, so there is no keyboard to play or to type with */
export const isHeld = (): boolean => !!window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

/** Somebody writes there: letters and the space bar are theirs, and so is everything the browser does with the keys */
const isTyping = (code: string): boolean => document.activeElement instanceof HTMLInputElement && !['ArrowUp', 'ArrowDown', 'Escape'].includes(code);

/**
 * within: a selector, null as long as nothing is there to press. The first button has the focus. onBack: what the back button does.
 * may: whether this controller counts, everybody's if it is left out. onSpecial: what the special button does. Whatever has the class
 * `aside` is only for that and for the mouse: it stands in nobody's way to the others.
 */
export function useButtons(within: string | null, onBack: () => void, may: (pad: number) => boolean = () => true, onSpecial?: () => void): void {
  const latest = useRef({ onBack, may, onSpecial });
  latest.current = { onBack, may, onSpecial };
  const all = (): HTMLElement[] => (within ? Array.from(document.querySelectorAll<HTMLElement>(`${within} button:not(:disabled):not(.aside), ${within} input`)) : []);
  // Where there are no fingers it can be seen from the start what the button will do, also after what stands there has changed
  useEffect(() => { if ((document.documentElement.classList.contains('tv') || !isHeld()) && !all().some((b) => b === document.activeElement)) all()[0]?.focus({ preventScroll: true }); });
  useEffect(() => {
    if (!within) return;
    const go = (by: 1 | -1, held: boolean): void => { const list = all(), at = list.indexOf(document.activeElement as HTMLElement); list[at < 0 ? 0 : step(at, by, list.length, held)]?.focus(); };
    const does = (press: string | null, held = false): boolean => {
      switch (press) {
        case 'up': case 'left': go(-1, held); return true;
        case 'down': case 'right': go(1, held); return true;
        // Whoever keeps it pressed does not mean the next page
        case 'choose': if (!held) (all().find((b) => b === document.activeElement) ?? all()[0])?.click(); return true;
        case 'back': if (!held) latest.current.onBack(); return true;
        case 'wish': if (!held) latest.current.onSpecial?.(); return !!latest.current.onSpecial;
        default: return false;
      }
    };
    const key = (e: KeyboardEvent): void => { if (!e.ctrlKey && !e.altKey && !e.metaKey && !isTyping(e.code) && does(pressOfKey(e.code), e.repeat)) e.preventDefault(); };
    window.addEventListener('keydown', key);
    const stop = watchPads(({ pad, press, held }) => { if (latest.current.may(pad)) does(press, held); }, true);
    return () => { window.removeEventListener('keydown', key); stop(); };
  }, [within]);
}

type Box = Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>;
/** What lies in this direction: near, and rather straight ahead than to the side. null: nothing. */
export function nextOf(boxes: readonly Box[], from: Box, to: Direction): number | null {
  const [ahead, side] = to === 'left' || to === 'right' ? (['left', 'right'] as const) : (['top', 'bottom'] as const), across = side === 'right' ? (['top', 'bottom'] as const) : (['left', 'right'] as const);
  let best: number | null = null, least = Infinity;
  boxes.forEach((b, i) => {
    const way = to === 'right' || to === 'down' ? b[ahead] - from[side] : from[ahead] - b[side], off = Math.max(0, b[across[0]] - from[across[1]], from[across[0]] - b[across[1]]);
    // A little overlap is still ahead
    if (b === from || way < -2) return;
    if (way + 3 * off < least) { least = way + 3 * off; best = i; }
  });
  return best;
}

/** The same for a page whose buttons are not one after the other: up is what is above. first: a selector, where it begins. onBack: what the back button does. */
export function useDirections(within: string, first: string, onBack?: () => void): void {
  const latest = useRef(onBack);
  latest.current = onBack;
  useEffect(() => {
    const all = (): HTMLElement[] => Array.from(document.querySelectorAll<HTMLElement>(`${within} button:not(:disabled), ${within} input`)), start = () => document.querySelector<HTMLElement>(first);
    const on = (): HTMLElement | undefined => all().find((e) => e === document.activeElement);
    if (!on() && !isHeld()) start()?.focus({ preventScroll: true });
    const does = (press: Press | 'other' | null): boolean => {
      const now = on();
      switch (press) {
        case 'up': case 'down': case 'left': case 'right': {
          const list = all(), boxes = list.map((e) => e.getBoundingClientRect()), to = now && nextOf(boxes, boxes[list.indexOf(now)]!, press);
          (now ? list[to ?? -1] : start())?.focus({ preventScroll: true });
          return true;
        }
        case 'choose': (now ?? start())?.click(); return true;
        case 'back': latest.current?.(); return !!latest.current;
        default: return false;
      }
    };
    const key = (e: KeyboardEvent): void => {
      const press = pressOfKey(e.code);
      if (e.ctrlKey || e.altKey || e.metaKey || isTyping(e.code) || (e.repeat && press === 'choose')) return;
      if (does(press)) e.preventDefault();
    };
    window.addEventListener('keydown', key);
    const stop = watchPads(({ press }) => { does(press); });
    return () => { window.removeEventListener('keydown', key); stop(); };
  }, []);
}
