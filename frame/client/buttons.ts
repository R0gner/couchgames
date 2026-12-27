/** Buttons one after the other, for controllers and the keyboard. For whatever has only a few of them: questions, messages, the trial pages. */
import { useEffect, useRef } from 'preact/hooks';
import { pressOfKey, watchPads } from '../../lobby/client/library/pads';

/** within: a selector, null as long as nothing is there to press. The first button has the focus. onBack: what the back button does. */
export function useButtons(within: string | null, onBack: () => void): void {
  const latest = useRef(onBack);
  latest.current = onBack;
  const all = (): HTMLButtonElement[] => (within ? Array.from(document.querySelectorAll<HTMLButtonElement>(`${within} button:not(:disabled)`)) : []);
  // On the TV it can be seen from the start what the button will do, also after what stands there has changed
  useEffect(() => { if (document.documentElement.classList.contains('tv') && !all().some((b) => b === document.activeElement)) all()[0]?.focus({ preventScroll: true }); });
  useEffect(() => {
    if (!within) return;
    const step = (n: number): void => { const list = all(), at = list.indexOf(document.activeElement as HTMLButtonElement); list[at < 0 ? 0 : (at + n + list.length) % list.length]?.focus(); };
    const does = (press: string | null): boolean => {
      switch (press) {
        case 'up': case 'left': step(-1); return true;
        case 'down': case 'right': step(1); return true;
        case 'choose': (all().find((b) => b === document.activeElement) ?? all()[0])?.click(); return true;
        case 'back': latest.current(); return true;
        default: return false;
      }
    };
    const key = (e: KeyboardEvent): void => { if (does(pressOfKey(e.code))) e.preventDefault(); };
    window.addEventListener('keydown', key);
    const stop = watchPads(({ press }) => { does(press); }, true);
    return () => { window.removeEventListener('keydown', key); stop(); };
  }, [within]);
}
