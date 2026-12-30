/** What the rules and the views both need */

/** Milliseconds. Only `grace` has to do with a time limit, the rest is patience. */
export const TIME = {
  intro: 14_000,
  /** After the last "Fertig": time to go on drawing after all */
  settle: 2000,
  /** The end of a time limit waits for what the phones are still sending */
  grace: 1300,
  /** All drawings side by side, without the original: here people laugh. A bit more for each of them. */
  look: 2600, each: 250,
  /** The original alone, large */
  original: 3000,
  /** It lies down on every drawing, and the points count up */
  lay: 4200,
  /** All of it is there, then it goes on by itself */
  rest: 25_000,
  gone: 45_000, patience: 60_000,
};
/** After the drawings have moved to their places the points count up. For the views. */
export const MOVE = { wait: 500, slide: 1300, count: 1500 };
export const ROUNDS = [3, 5, 8] as const, USUAL = 5;
export const KINDS = ['logo', 'road', 'flag', 'symbol'] as const;
