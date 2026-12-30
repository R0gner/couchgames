/** "Press stop after 12 seconds". Everybody measures on their own phone. Free of the DOM. */
import type { Language } from '../../../frame/content';
import type { SecondsQuestion } from '../types';
import { secondsText, textsIn } from './texts/index';

export const SHORTEST = 4, LONGEST = 25;
/** Longer than that nobody waits, the phone sends this and the server takes no more */
export const MOST = 99;

export function makeSeconds(random: () => number, language: Language = 'de'): SecondsQuestion {
  const { secondsFacts, secondsText } = textsIn[language], answer = SHORTEST + Math.floor(random() * (LONGEST - SHORTEST + 1));
  return { kind: 'seconds', id: `seconds-${answer}`, text: secondsText.question(answer), answer, fact: secondsFacts[Math.floor(random() * secondsFacts.length)]! };
}

/** Seconds with one digit after the point, null for nonsense */
export const checkSeconds = (value: unknown): number | null =>
  typeof value === 'number' && value >= 0.1 && value <= MOST && Math.round(value * 10) / 10 === value ? value : null;

/** 5 % off is 84, 20 % 50, half as long or twice as long 7 to 9 */
export const secondsPoints = (answer: number, guess: number): number => {
  const off = Math.abs(Math.log(guess / answer));
  return 100 * Math.exp(-off / 0.27);
};

/** Tenths, without 0.30000000000000004 */
export const secondsOff = (answer: number, guess: number): number => Math.round(Math.abs(guess - answer) * 10) / 10;

export const formatSeconds = (seconds: number): string => `${secondsText.value(seconds)} ${secondsText.unit}`;
