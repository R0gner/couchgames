/** What the rules and the views both need. The views must not import rules.ts, all answers would come with it. */

/** How long everything takes, in milliseconds. Nothing of it is a time limit for anybody, that is LIMITS. */
export const TIME = {
  /** What the game is about, before the first question */
  intro: 12_000,
  /** After the last "Fertig": time to change it after all */
  settle: 2500,
  /** The guesses appear one after the other */
  beforeGuesses: 1200, perGuess: 1300, suspense: 2200,
  /** Instead of the suspense: from very near back to the whole picture, and a moment to look at it */
  unveil: 3200, unveiled: 900,
  /** The answer alone, before the points */
  answer: 4000,
  /** Points and the sentence about it, then it goes on by itself */
  points: 17_000,
  /** Everybody else is done, and the ones who are missing are gone: so long they may take to come back */
  gone: 45_000,
  /** So long the host waits before they may go on without somebody who is thinking */
  patience: 45_000,
  /** A time limit is over: so long the last thing that was typed may take to arrive */
  late: 1500,
  /** The chime before a sound, and loading it */
  beforeSound: 2000,
  /** Starting it once more */
  again: 500,
};

/** Seconds for one question, if the host wants that. 0: as long as everybody needs. */
export const LIMITS: readonly number[] = [0, 90, 60, 30];

/** Pictures are called after what they show, so nobody gets to see that name before the end */
export { hash } from '../../frame/hash';
