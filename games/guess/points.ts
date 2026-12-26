/** 100 for exactly right, and less and less the further away, but never quite nothing. Not rounded, so that the closest one can be told. See docs/guess.md. */
import type { NumberQuestion } from './types';

/** Twice or half as much is 46, four times as much or a quarter is 21 */
export const ratioPoints = (answer: number, guess: number): number =>
  guess > 0 && answer > 0 ? 100 * Math.exp(-Math.abs(Math.log(guess / answer)) / 0.9) : 0;

/** Half of the span away is 50, all of it is 25 */
export const numberPoints = (scale: NumberQuestion['scale'], answer: number, guess: number): number =>
  scale === 'ratio' ? ratioPoints(answer, guess) : 100 * Math.pow(0.25, Math.abs(guess - answer) / scale.span);

/** The older, the more generous. 1985: 10 years off is about 60, 1783: 50 years off is about 50. */
export const yearPoints = (year: number, guess: number, today: number): number =>
  100 * Math.pow(0.5, Math.abs(guess - year) / (7 + Math.max(0, today - year) * 0.17));

/** 10 years off is half of the points */
export const agePoints = (age: number, guess: number): number => 100 * Math.pow(0.5, Math.abs(guess - age) / 10);

/** 500 km off is 78, 2000 km 37 */
export const placePoints = (km: number): number => 100 * Math.exp(-km / 2000);

/** Whoever is closest gets at least this much, however far away everybody was. Wrong is wrong where there is no almost. */
export const CLOSEST = 20;

/** The points of one question for everybody, as whole numbers */
export function award(raw: Readonly<Record<string, number>>): Record<string, number> {
  const best = Math.max(...Object.values(raw)), out: Record<string, number> = {};
  for (const id of Object.keys(raw)) out[id] = Math.min(100, Math.max(raw[id] === best && best > 0 ? CLOSEST : 0, Math.round(raw[id]!)));
  return out;
}
