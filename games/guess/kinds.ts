/** What is different between the kinds of questions, as far as the rules go. What they look like is in views/kinds.tsx. */
import { distance } from './map/geo';
import { numberPoints, placePoints, ratioPoints, yearPoints } from './points';
import type { AmountQuestion, NumberQuestion, PlaceQuestion, Question, YearQuestion } from './types';

export interface LatLon { lat: number; lon: number }
export type Guess = number | LatLon;

export interface Kind<Q extends Question = Question> {
  /** The guess as it may be kept, null for nonsense. It comes straight from a browser. */
  check(value: unknown, today: number): Guess | null;
  points(q: Q, guess: Guess, today: number): number;
  /** How far away: steps, years, kilometres */
  off(q: Q, guess: Guess): number;
  /** All that belongs to the answer. Goes out only once it is revealed. */
  answer(q: Q): Answer;
}
export interface Answer {
  value: Guess;
  /** The place */
  name?: string;
  fact?: string;
}

const whole = (value: unknown, from: number, to: number): number | null =>
  typeof value === 'number' && Number.isInteger(value) && value >= from && value <= to ? value : null;

const number: Kind<NumberQuestion> = {
  check: (v) => whole(v, 1, 999_999),
  points: (q, g) => numberPoints(q.scale, q.answer, g as number),
  off: (q, g) => Math.abs((g as number) - q.answer),
  answer: (q) => ({ value: q.answer, fact: q.fact }),
};
const amount: Kind<AmountQuestion> = {
  check: number.check,
  points: (q, g) => ratioPoints(q.answer, g as number),
  off: (q, g) => Math.abs((g as number) - q.answer),
  answer: (q) => ({ value: q.answer }),
};
const year: Kind<YearQuestion> = {
  check: (v, today) => whole(v, 1000, today),
  points: (q, g, today) => yearPoints(q.year, g as number, today),
  off: (q, g) => Math.abs((g as number) - q.year),
  answer: (q) => ({ value: q.year, fact: q.fact }),
};
const place: Kind<PlaceQuestion> = {
  check: (v) => {
    const { lat, lon } = (v ?? {}) as Partial<LatLon>;
    if (typeof lat !== 'number' || typeof lon !== 'number' || !(Math.abs(lat) <= 90) || !(Math.abs(lon) <= 180)) return null;
    return { lat, lon };
  },
  points: (q, g) => placePoints(distance(q, g as LatLon)),
  off: (q, g) => Math.round(distance(q, g as LatLon)),
  answer: (q) => ({ value: { lat: q.lat, lon: q.lon }, name: q.name, fact: q.fact }),
};

/** Kinds that are not there yet must not be switched on in PLAN */
const kinds: Partial<Record<Question['kind'], unknown>> = { number, amount, year, place };
export const kindOf = (q: Question): Kind => kinds[q.kind] as Kind;
