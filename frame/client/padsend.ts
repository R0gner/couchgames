/**
 * The side of the phone that is a controller. Every change goes out at once, directly to the screen if both are in the same
 * network, otherwise through the server. As long as the direct way does not answer both are used, so changing between them loses
 * nothing: the other side takes whatever is newer.
 */
import { REST, same, write, type PadState } from '../remote';
import { offer, type Direct } from './direct';

/** More often than that nobody sees a difference. The server gets less, it has all of them. */
const GAP_MS = 8, SERVER_GAP_MS = 16;
/** Nothing is sent again when it was lost, so the last change is said again. After that only now and then, to say that the phone is there. */
const AGAIN_MS = [20, 60] as const, BEAT_MS = 200;
/** The screen answers about ten times per second. So long without it, and the direct way does not count. */
const SILENT_MS = 450;
/** A way that never opened, or has died, is tried anew. Longer every time: some networks keep their devices apart. */
const GIVE_UP_MS = 5000, RETRY_MS = [1000, 5000, 15_000, 60_000] as const;

export interface Clock { now(): number; later(what: () => void, ms: number): unknown; stop(timer: unknown): void }
const real: Clock = { now: () => Date.now(), later: (what, ms) => setTimeout(what, ms), stop: (timer) => clearTimeout(timer as number) };

export class PadSender {
  private state: PadState = REST;
  private n = 0;
  private sentAt = -Infinity;
  private waiting: unknown = null;
  private again: unknown[] = [];
  private beat: unknown;
  private direct: Direct | null = null;
  private since = 0;
  private heard = -Infinity;
  private tries = 0;
  private retry: unknown = null;
  private ended = false;
  private asleep = false;

  /** open: makes a direct way, null where the browser has none */
  constructor(private readonly server: { pad(packet: string): void; wire(offer: string): void }, private readonly clock: Clock = real, private readonly open: typeof offer = offer) {
    this.beat = this.clock.later(this.beats, BEAT_MS);
    this.connect();
  }

  /** The direct way answers */
  get isDirect(): boolean { return !!this.direct?.open && this.clock.now() - this.heard < SILENT_MS; }

  set(state: PadState): void {
    if (this.ended || this.asleep || same(state, this.state)) return;
    // Buttons never wait, a stick that is moved says enough
    const pressed = state.buttons !== this.state.buttons, wait = this.sentAt + (this.isDirect ? GAP_MS : SERVER_GAP_MS) - this.clock.now();
    this.state = state;
    if (pressed || wait <= 0) { this.change(); return; }
    this.waiting ??= this.clock.later(() => this.change(), wait);
  }
  private change(): void {
    this.clock.stop(this.waiting);
    this.waiting = null;
    this.send();
    this.again.forEach((t) => this.clock.stop(t));
    this.again = AGAIN_MS.map((ms) => this.clock.later(() => { if (this.isDirect) this.send(); }, ms));
  }

  private send(): void {
    const now = this.clock.now();
    // The time as a number: it goes on where it was after this page was loaded again
    this.n = Math.max(this.n + 1, Math.floor(now));
    this.sentAt = now;
    const packet = write(this.n, this.state);
    if (this.direct?.open) this.direct.send(packet);
    if (!this.isDirect) this.server.pad(packet);
  }

  private readonly beats = (): void => {
    if (this.ended || this.asleep) return;
    this.beat = this.clock.later(this.beats, BEAT_MS);
    if (this.clock.now() - this.sentAt >= BEAT_MS - 20) this.send();
    if (this.direct && !this.isDirect && this.clock.now() - Math.max(this.since, this.heard) > GIVE_UP_MS) this.connect();
  };

  private connect(): void {
    this.direct?.close();
    this.direct = null;
    if (this.retry !== null || this.ended) return;
    const wait = this.tries ? RETRY_MS[Math.min(this.tries, RETRY_MS.length) - 1]! : 0;
    this.tries++;
    this.retry = this.clock.later(() => {
      this.retry = null;
      this.since = this.clock.now();
      this.direct = this.open((o) => this.server.wire(o), () => { this.heard = this.clock.now(); this.tries = 1; });
    }, wait);
  }
  /** The screen has answered the offer */
  answer(wire: string): void { this.direct?.answer(wire); }

  /** Lets go of everything, on every way there is: directly it may get lost, and nobody says it again */
  private rest(): void {
    this.state = REST;
    this.clock.stop(this.waiting);
    this.waiting = null;
    this.send();
    if (this.isDirect) this.server.pad(write(this.n, REST));
  }

  /** Nobody looks at the phone. Everything is let go, and it says nothing more until somebody does. */
  sleep(on: boolean): void {
    if (this.ended || on === this.asleep) return;
    if (on) {
      this.rest();
      this.asleep = true;
      [this.beat, ...this.again].forEach((t) => this.clock.stop(t));
      return;
    }
    this.asleep = false;
    // The direct way had no reason to answer until now
    this.since = this.clock.now();
    this.send();
    this.beat = this.clock.later(this.beats, BEAT_MS);
  }

  close(): void {
    if (this.ended) return;
    if (!this.asleep) this.rest();
    this.ended = true;
    [this.waiting, this.beat, this.retry, ...this.again].forEach((t) => this.clock.stop(t));
    // What was said last still has to go out
    const { direct } = this;
    this.clock.later(() => direct?.close(), 200);
  }
}
