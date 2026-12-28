/** Whoever computes has one of these: the server or a page. It gives the game its time and every reliable message exactly once. */
import { unwrap, wrap, type Bytes } from './frames';
import type { Data, Game, Out, Rules } from './game';

/** The computer was busy for longer than this: the time is lost, instead of making it worse */
const CATCH_UP = 250;
/** It had to wait at `until` for a moment: so much of that is made up for, so that the time of the game stays with the time of the devices */
const WAITED = 200;

export class Runner {
  readonly game: Game;
  /** In ticks */
  time = 0;
  /** The places in the game, and the number of the last reliable message of each */
  readonly done = new Map<number, number>();
  private due: number | null = null;

  constructor(private readonly rules: Rules, out: Out) { this.game = rules.make(out); }

  /** Throws if it is no state */
  static from(rules: Rules, out: Out, state: Bytes): Runner {
    const wrapped = unwrap(state);
    if (!wrapped) throw new Error('not a state');
    const runner = new Runner(rules, out);
    runner.game.load(wrapped.game);
    runner.time = wrapped.time;
    for (const [place, n] of wrapped.done) runner.done.set(place, n);
    return runner;
  }
  save(): Bytes { return wrap({ time: this.time, playing: this.game.playing, idle: this.idle, done: this.done }, this.game.save()); }

  get idle(): number { return Math.max(0, Math.floor(this.game.idle ?? 0)) || 0; }

  join(place: number, hello: unknown): boolean | string {
    const said = this.game.join(place, hello);
    if (said === true) this.done.set(place, 0);
    return said;
  }
  leave(place: number): void { if (this.done.delete(place)) this.game.leave(place); }

  message(place: number, n: number, data: Data, quick: boolean): void {
    const done = this.done.get(place);
    if (done === undefined) return;
    if (!quick) {
      // Sent again after a change, although it is in the state already
      if (n !== done + 1) return;
      this.done.set(place, n);
    }
    // One message that the game cannot stand must not end it. It counts as dealt with, otherwise it would come again and again.
    try { this.game.message(place, data, quick); } catch (e) { console.error('a message failed', e); }
  }

  /** All ticks that are due, but never beyond `until`. Returns the milliseconds that were lost. */
  turn(now: number, until = Infinity): number {
    this.due ??= now;
    let lost = 0;
    if (now - this.due > CATCH_UP) { lost = now - this.due; this.due = now; }
    for (; this.due <= now; this.due += this.rules.step) {
      if (this.time >= until) {
        const more = now - this.due - WAITED;
        if (more > 0) { lost += more; this.due += more; }
        break;
      }
      this.time++;
      this.game.tick();
    }
    return lost;
  }
  /** It has stood still on purpose, and goes on from here */
  rest(): void { this.due = null; }
}
