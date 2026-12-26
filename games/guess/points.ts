import type { NumberQuestion } from './types';

const clamp = (points: number) => Math.max(0, Math.min(100, Math.round(points)));

/** Twice or half as much is 50, four times as much or a quarter is 0 */
export const ratioPoints = (answer: number, guess: number): number => {
  if (guess <= 0 || answer <= 0) return guess === answer ? 100 : 0;
  return clamp(100 - 50 * Math.abs(Math.log2(guess / answer)));
};

export const numberPoints = (scale: NumberQuestion['scale'], answer: number, guess: number): number =>
  scale === 'ratio' ? ratioPoints(answer, guess) : clamp(100 * (1 - Math.abs(guess - answer) / scale.span));

/** The older, the more generous. 1985: 10 years off is about 60, 1783: 50 years off is about 50. */
export const yearPoints = (year: number, guess: number, today: number): number => {
  const age = Math.max(0, today - year), half = 7 + age * 0.17;
  return clamp(100 * Math.pow(0.5, Math.abs(guess - year) / half));
};

/** 500 km off is 78, 2000 km 37 */
export const placePoints = (km: number): number => clamp(100 * Math.exp(-km / 2000));
