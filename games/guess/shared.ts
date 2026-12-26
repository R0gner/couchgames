/** What the rules and the views both need. The views must not import rules.ts, all answers would come with it. */

/** How long everything takes, in milliseconds. Nothing of it is a time limit for anybody. */
export const TIME = {
  /** What the game is about, before the first question */
  intro: 12_000,
  /** After the last "Fertig": time to change it after all */
  settle: 2500,
  /** The guesses appear one after the other */
  beforeGuesses: 1200, perGuess: 1300, suspense: 2200,
  /** The answer alone, before the points */
  answer: 4000,
  /** Points and the sentence about it, then it goes on by itself */
  points: 17_000,
  /** Everybody else is done, and the ones who are missing are gone: so long they may take to come back */
  gone: 45_000,
  /** So long the host waits before they may go on without somebody who is thinking */
  patience: 45_000,
};

/** Pictures are called after what they show, so nobody gets to see that name before the end */
export function hash(name: string): string {
  let a = 0x811c9dc5, b = 5381;
  for (let i = 0; i < name.length; i++) {
    a = Math.imul(a ^ name.charCodeAt(i), 0x01000193) >>> 0;
    b = (Math.imul(b, 33) + name.charCodeAt(i)) >>> 0;
  }
  return a.toString(36) + b.toString(36);
}
