/** The time of a group. It stands still while the server is gone, and after that until everybody is back who was there. */

/** But no longer than this */
const RETURN_MS = 20_000;

export class Clock {
  /** By so much it is behind the real one */
  private behind = 0;
  private until: number | null = null;
  constructor(private time: number) {}

  /** Goes on with what was written down, once all are back */
  static stopped(at: number, real: number): Clock {
    const clock = new Clock(at);
    clock.behind = real - at;
    clock.until = real + RETURN_MS;
    return clock;
  }

  get now(): number { return this.time; }
  /** Still waits for those who were there */
  get stands(): boolean { return this.until !== null; }

  /** real: the time outside. back: whether all are here again, only asked while it stands. */
  go(real: number, back: () => boolean): void {
    if (this.until !== null) {
      if (real < this.until && !back()) return;
      this.until = null;
      this.behind = real - this.time;
    }
    this.time = real - this.behind;
  }
}
