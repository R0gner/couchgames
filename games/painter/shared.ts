/** What the rules and the views both need */

/** Milliseconds. Only `grace` has to do with a time limit, the rest is patience. */
export const TIME = {
  intro: 14_000,
  /** After the last "Fertig": time to go on painting after all */
  settle: 2000,
  /** After the last rating: time to tap another number */
  change: 2000,
  /** The end of a time limit waits for what the phones are still sending */
  grace: 1300,
  /** At the wall: before the first picture, and for each of them */
  before: 900, each: 1300,
  /** All pictures hang there, then it goes on by itself */
  wall: 20_000,
  gone: 45_000, patience: 60_000,
};
/** With a time limit, so many seconds for each rating */
export const RATE_SECONDS = 30;
export const ROUNDS = [3, 5, 8] as const, USUAL = 3;
