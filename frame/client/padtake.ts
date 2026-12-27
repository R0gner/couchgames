/** The side of the screen: what phones that are controllers send, on whichever way, becomes the state of a controller. */
import { REST, read, same, type PadState } from '../remote';
import { accept, type Direct } from './direct';

/** So long without a word, and everything is let go: the phone sleeps, or its network is gone */
const SILENT_MS = 1000;
/** A game looks once for every picture. A tap that was shorter, or came in one piece with its end, is seen as well. */
const LEAST_MS = 40;
/** Without a change it is said again so often, for a game that has just begun to listen */
const AGAIN_MS = 250;
/** Packets that are so much older are from a phone whose clock was changed */
const OTHER_CLOCK = 3000;
const ECHO_MS = 90;

/** One phone. No timers and no network: what comes in goes in with the time, and what is held comes out. */
export class Held {
  private last = -Infinity;
  private at = -Infinity;
  private real: PadState = REST;
  /** By button: when it was pressed */
  private readonly since = new Map<number, number>();
  shown: PadState = REST;

  /** false: late, or no packet */
  take(packet: unknown, now: number): boolean {
    const p = read(packet);
    if (!p || (p.n <= this.last && this.last - p.n < OTHER_CLOCK)) return false;
    this.last = p.n;
    this.at = now;
    this.real = { buttons: p.buttons, axes: p.axes };
    this.look(now);
    return true;
  }
  /** Milliseconds until it has to be looked at again, null if nothing changes by itself */
  look(now: number): number | null {
    if (now - this.at >= SILENT_MS) this.real = REST;
    let { buttons } = this.real, next = this.real === REST || (!buttons && this.real.axes.every((a) => !a)) ? Infinity : this.at + SILENT_MS;
    for (let i = 0; i < 17; i++) {
      const bit = 2 ** i, was = this.shown.buttons & bit;
      if (buttons & bit) { if (!was) this.since.set(i, now); continue; }
      const until = (this.since.get(i) ?? -Infinity) + LEAST_MS;
      if (was && now < until) { buttons |= bit; next = Math.min(next, until); }
    }
    this.shown = { buttons, axes: this.real.axes };
    return next === Infinity ? null : Math.max(1, next - now);
  }
}

interface Phone { held: Held; timer: number; given: PadState; givenAt: number; direct: Direct | null; echoed: number }

export class PadTaker {
  private readonly phones = new Map<string, Phone>();

  constructor(private readonly give: (person: string, state: PadState) => void, private readonly send: (person: string, wire: string) => void) {}

  private of(person: string): Phone {
    let phone = this.phones.get(person);
    if (!phone) this.phones.set(person, phone = { held: new Held(), timer: 0, given: REST, givenAt: 0, direct: null, echoed: 0 });
    return phone;
  }

  take(person: string, packet: unknown): void {
    const phone = this.of(person);
    if (phone.held.take(packet, Date.now())) this.tell(person, phone);
  }
  private tell(person: string, phone: Phone): void {
    const now = Date.now(), wait = phone.held.look(now), { shown } = phone.held;
    if (!same(shown, phone.given) || now - phone.givenAt >= AGAIN_MS) { phone.given = shown; phone.givenAt = now; this.give(person, shown); }
    window.clearTimeout(phone.timer);
    if (wait !== null) phone.timer = window.setTimeout(() => this.tell(person, phone), wait);
  }

  /** The offer of a phone. A new one takes the place of the one before. */
  wire(person: string, offer: string): void {
    const phone = this.of(person);
    phone.direct?.close();
    phone.direct = accept(offer, (answer) => this.send(person, answer), (packet) => {
      this.take(person, packet);
      const now = Date.now();
      if (now - phone.echoed < ECHO_MS) return;
      phone.echoed = now;
      phone.direct?.send('');
    });
  }

  /** Whoever is not in here any more has another input, or has left */
  only(people: readonly string[]): void { for (const id of Array.from(this.phones.keys())) if (!people.includes(id)) this.drop(id); }
  private drop(person: string): void {
    const phone = this.phones.get(person)!;
    window.clearTimeout(phone.timer);
    phone.direct?.close();
    this.phones.delete(person);
    this.give(person, REST);
  }
  close(): void { this.only([]); }
}
