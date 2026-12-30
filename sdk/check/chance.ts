/** Chance that is the same every time. Where a breath begins or a spark flies decides how far something shakes, and otherwise the same code would be fine in one run and not in the next. */

/** Which row of numbers a play gets if nobody says another one */
export const CHANCE = 1;

/** One row of numbers from 0 to 1 (mulberry32) */
export function rowOf(chance: number): () => number {
  let a = chance;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

/** Only one play begins at a time: it may take a while, and two of them would put back the numbers of each other */
let begins: Promise<unknown> = Promise.resolve();

/** Lends one row to a play, only for as long as its own code runs. The real numbers are back whenever anybody else has their turn, also after an error. */
export class Chance {
  private readonly row: () => number;
  constructor(chance: number) { this.row = rowOf(chance); }
  during<T>(does: () => T): T {
    const own = Math.random;
    Math.random = this.row;
    try { return does(); } finally { Math.random = own; }
  }
  /** The same for something that takes a while */
  beginning<T>(does: () => T | Promise<T>): Promise<T> {
    const mine = begins.then(async () => {
      const own = Math.random;
      Math.random = this.row;
      try { return await does(); } finally { Math.random = own; }
    });
    begins = mine.catch(() => {});
    return mine;
  }
}
