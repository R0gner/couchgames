/** What the rules and the views both need. The views must not import rules.ts, all answers would come with it. */

/** The longest answer */
export const LONGEST = 40;

/** How long everything takes, in milliseconds. Nothing of it is a time limit for anybody, that is LIMITS. */
export const TIME = {
  /** What the game is about, before the first question */
  intro: 14_000,
  /** The same if the presenter explains it: until the longest opening is over */
  spoken: 19_000,
  /** A screen that comes later than this does not hear any more what was said when the phase began */
  said: 5000,
  /** The presenter waits for the chord of the solution. How long he takes is reckoned from the characters, a little more than it ever was. */
  chord: 1600, breath: 1000, letter: 90,
  /** Before the next page, and so much longer the points stay for him at most */
  pause: 700, more: 3000,
  /** After the last "Fertig": time to change it after all */
  settle: 2500,
  /** One wrong answer: who has fallen for it, then whose it was. Less for each if there are many, all together at most `lies`. */
  who: 2600, liar: 3000, lies: 24_000,
  /** The wrong answers that nobody has believed */
  rest: 1800,
  /** Who has found the truth, and the truth itself */
  drum: 2400, truth: 4500,
  /** Points and the sentence about it, then it goes on by itself */
  points: 13_000,
  /** Everybody else is done, and the ones who are missing are gone: so long they may take to come back */
  gone: 45_000,
  /** So long the host waits before they may go on without somebody who is thinking */
  patience: 45_000,
  /** A time limit is over: so long the last thing that was typed may take to arrive */
  late: 1500,
};

/** Seconds for writing and for choosing, if the host wants that. 0: as long as everybody needs. */
export const LIMITS: readonly number[] = [0, 90, 60, 30];
