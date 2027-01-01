/** A controller to click at the desk, for somebody whose phone is one. Holds as long as the mouse does. */
import type { PadState } from '../evening';
import { el } from './dom';

/** In the order of the standard Gamepad, with the letters of an Xbox controller */
const BUTTONS = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Back', 'Start', 'LS', 'RS', 'Up', 'Down', 'Left', 'Right'];

export function pad(name: string, press: (held: PadState) => void): HTMLElement {
  const held: PadState = { buttons: Array<number>(17).fill(0), axes: [0, 0, 0, 0] };
  const tell = (): void => press({ buttons: held.buttons.slice(), axes: held.axes.slice() });
  const stick = (axis: number, label: string): HTMLElement => {
    const knob = el('i'), box = el('div', { class: 'stick', title: label }, knob);
    const move = (e: PointerEvent | null): void => {
      const r = box.getBoundingClientRect(), x = e ? (e.clientX - r.left - r.width / 2) / (r.width / 2) : 0, y = e ? (e.clientY - r.top - r.height / 2) / (r.height / 2) : 0, far = Math.max(1, Math.sqrt(x * x + y * y));
      held.axes[axis] = x / far;
      held.axes[axis + 1] = y / far;
      knob.style.transform = `translate(${(x / far) * 24}px, ${(y / far) * 24}px)`;
      tell();
    };
    box.addEventListener('pointerdown', (e) => { box.setPointerCapture(e.pointerId); move(e); });
    box.addEventListener('pointermove', (e) => { if (box.hasPointerCapture(e.pointerId)) move(e); });
    box.addEventListener('lostpointercapture', () => move(null));
    return box;
  };
  const key = (text: string, i: number): HTMLElement => {
    const b = el('button', { type: 'button', 'aria-label': `${name}: ${text}` }, text), set = (on: number) => () => { if (held.buttons[i] === on) return; held.buttons[i] = on; tell(); };
    let mouse = false;
    b.addEventListener('pointerdown', (e) => { b.setPointerCapture(e.pointerId); mouse = true; set(1)(); });
    b.addEventListener('lostpointercapture', () => { mouse = false; set(0)(); });
    b.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') set(1)(); });
    b.addEventListener('keyup', set(0));
    // A game marks its own buttons and takes the focus with it. The mouse still holds this one.
    b.addEventListener('blur', () => { if (!mouse) set(0)(); });
    return b;
  };
  return el('div', { class: 'pad' }, stick(0, 'Left stick'), el('div', { class: 'keys' }, ...BUTTONS.map(key)), stick(2, 'Right stick'));
}
