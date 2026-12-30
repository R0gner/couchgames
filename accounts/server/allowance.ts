/** Whoever may do everything again is forgotten so often. Somebody may have millions of addresses. */
const TIDY_MS = 60_000;

/** How often one address may ask. No clock in here. */
export class Allowance {
  private readonly all = new Map<string, { left: number; at: number }>();
  private tidied = 0;
  /** most at once, and then so many per second */
  constructor(private readonly most: number, private readonly perSecond: number) {}

  private leftOf(address: string, now: number): number {
    const one = this.all.get(address);
    return one ? Math.min(this.most, one.left + Math.max(0, now - one.at) / 1000 * this.perSecond) : this.most;
  }
  take(address: string, now: number): boolean {
    if (Math.abs(now - this.tidied) > TIDY_MS) this.tidy(now);
    const left = this.leftOf(address, now);
    if (left < 1) return false;
    this.all.set(address, { left: left - 1, at: now });
    return true;
  }
  /** Forgets whoever may do everything again */
  tidy(now: number): void {
    this.tidied = now;
    for (const address of Array.from(this.all.keys())) if (this.leftOf(address, now) >= this.most) this.all.delete(address);
  }
  get size(): number { return this.all.size; }
}
