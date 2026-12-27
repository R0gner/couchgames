/** What the rules need of this kind. Free of the DOM. */
import type { Language } from '../../../frame/content';
import type { SecondsQuestion } from '../types';
import { checkSeconds, makeSeconds, secondsPoints } from './rules';

export const secondsMaker = (random: () => number, language: Language = 'de') => (_ctx: unknown, _n: number): SecondsQuestion => makeSeconds(random, language);
/** Seconds with tenths, or null */
export const check = checkSeconds;
export const points = (question: SecondsQuestion, guess: number): number => secondsPoints(question.answer, guess);
