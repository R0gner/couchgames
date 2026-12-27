/** What the fingers do on a phone that is a controller. No DOM and no clock: where they are goes in, the state of a controller comes out. */
import type { PadState } from '../../../frame/remote';
import { isIn, pressedAt, smallAt, type Face } from './layout';

/** So far from where it landed a thumb has pushed the stick all the way. If it goes further the middle comes along, so that turning back needs no way. */
export const REACH = 52;

interface Stick { is: 'stick'; which: 'left' | 'right'; /** Its middle */ x: number; y: number; dx: number; dy: number }
interface Press { is: 'press'; buttons: number[]; slides: boolean }
export interface Knob { x: number; y: number; dx: number; dy: number }

export class Fingers {
  private readonly down = new Map<number, Stick | Press>();

  /** face: again after the phone was turned. Then everything is let go. */
  constructor(private face: Face) {}
  turn(face: Face): void { this.face = face; this.down.clear(); }

  /** false: nothing of the controller is there */
  touch(id: number, x: number, y: number): boolean {
    const { face } = this, small = smallAt(face, x, y);
    if (small !== null) { this.down.set(id, { is: 'press', buttons: [small], slides: false }); return true; }
    const which = isIn(face.stick, x, y) ? 'left' : face.look && isIn(face.look, x, y) ? 'right' : null;
    if (which) {
      // A second finger there is a mistake, usually the palm of the hand
      if (this.stick(which)) return false;
      this.down.set(id, { is: 'stick', which, x, y, dx: 0, dy: 0 });
      return true;
    }
    const buttons = pressedAt(face, x, y);
    if (buttons.length) this.down.set(id, { is: 'press', buttons, slides: true });
    return buttons.length > 0;
  }
  move(id: number, x: number, y: number): void {
    const finger = this.down.get(id);
    if (!finger) return;
    if (finger.is === 'press') { if (finger.slides) finger.buttons = pressedAt(this.face, x, y, finger.buttons); return; }
    const dx = x - finger.x, dy = y - finger.y, far = Math.sqrt(dx * dx + dy * dy), over = far > REACH ? 1 - REACH / far : 0;
    finger.x += dx * over;
    finger.y += dy * over;
    finger.dx = x - finger.x;
    finger.dy = y - finger.y;
  }
  up(id: number): void { this.down.delete(id); }
  letGo(): void { this.down.clear(); }

  private stick(which: 'left' | 'right'): Stick | undefined { return Array.from(this.down.values()).find((f): f is Stick => f.is === 'stick' && f.which === which); }
  knob(which: 'left' | 'right'): Knob | null { return this.stick(which) ?? null; }
  get state(): PadState {
    let buttons = 0;
    for (const f of this.down.values()) if (f.is === 'press') for (const b of f.buttons) buttons |= 2 ** b;
    const l = this.stick('left'), r = this.stick('right'), part = (d: number | undefined) => Math.round(((d ?? 0) / REACH) * 100) / 100 || 0;
    return { buttons, axes: [part(l?.dx), part(l?.dy), part(r?.dx), part(r?.dy)] };
  }
}
