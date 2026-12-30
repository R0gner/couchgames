/** What is different between the kinds of questions, as far as the rules go. What they look like is in views/kinds.tsx. */
import { distance, townPoints } from './map/geo';
import { countryPoints, isCountry } from './map/countries';
import { secondsFor as amountSeconds } from './amounts/make';
import { drawnFor, isScene, type Drawn } from './amounts/scenes';
import type { Drawing } from './draw/drawing';
import * as drawing from './draw/make';
import * as seconds from './seconds/make';
import { secondsOff } from './seconds/rules';
import { checkOrder, mixed, orderPoints, rightOrder } from './order/rules';
import { checkWord, wordPoints } from './words/match';
import { agePoints, numberPoints, placePoints, ratioPoints, yearPoints } from './points';
import { hash } from './shared';
import type {
  AgeQuestion, AmountQuestion, CloseQuestion, CountryQuestion, DrawQuestion, NumberQuestion, OrderQuestion, PlaceQuestion, Question, Recording, SecondsQuestion, SoundQuestion,
  WordQuestion, YearQuestion,
} from './types';

export interface LatLon { lat: number; lon: number }
/** A number, a spot on the map, words, the code of a country or an order, or a drawing */
export type Guess = number | LatLon | string | Drawing;

export interface Kind<Q extends Question = Question> {
  /** The guess as it may be kept, null for nonsense. It comes straight from a browser. */
  check(value: unknown, today: number, q: Q): Guess | null;
  points(q: Q, guess: Guess, today: number): number;
  /** How far away: steps, years, kilometres. Not every kind has that. */
  off?(q: Q, guess: Guess): number;
  /** So many seconds the TV shows something, and then no more. The phones may answer after that. */
  seconds?(q: Q): number;
  /** Cannot be changed any more once it is sent */
  final?: true;
  /** What is left of the points after every hint that somebody has asked for. So many hints there are. */
  hints?: readonly number[];
  /**
   * More for the view during the question than its text. tv is only sent to the TV, phone only to the phones, both to everybody. Never the answer.
   * hints: so many this phone has asked for. The TV gets none before the answer, and then all of them.
   */
  tv?(q: Q, visible: boolean, hints: number): QuestionExtra;
  phone?(q: Q, visible: boolean, hints: number): QuestionExtra;
  both?(q: Q): QuestionExtra;
  /** All that belongs to the answer. Goes out only once it is revealed. */
  answer(q: Q): Answer;
}
export interface QuestionExtra {
  /** Which map */
  map?: 'world' | 'germany';
  /** Opaque name of the photo or the flag */
  picture?: string;
  /** What is to see of a country */
  show?: 'flag' | 'outline';
  /** What amounts/ draws, while it is visible: the things without their number */
  drawn?: Drawn;
  /** What draw/ shows, while it is visible */
  shape?: string;
  /** Opaque name of the file */
  sound?: string;
  /** Answers to choose from, or what has to be put in order */
  options?: string[];
  /** What stands above the first and below the last one of them */
  ends?: [string, string];
}
export interface Answer {
  value: Guess;
  /** The place */
  name?: string;
  fact?: string;
  /** What was measured, for each one in the right order */
  shown?: string[];
}

/** What there is to hear, if there is something */
export const recordingOf = (q: Question): Recording | undefined => {
  if (q.kind === 'sound') return q;
  return q.kind === 'year' || q.kind === 'country' ? q.sound : undefined;
};
/** Only the TV plays it, or whoever has everything on one page */
const heard = (q: Question): QuestionExtra => { const from = recordingOf(q); return from ? { sound: hash(from.file) } : {}; };

const whole = (value: unknown, from: number, to: number): number | null =>
  typeof value === 'number' && Number.isInteger(value) && value >= from && value <= to ? value : null;

const number: Kind<NumberQuestion> = {
  check: (v) => whole(v, 1, 999_999),
  points: (q, g) => numberPoints(q.scale, q.answer, g as number),
  off: (q, g) => Math.abs((g as number) - q.answer),
  answer: (q) => ({ value: q.answer, fact: q.fact }),
};
const drawnAmount = (q: AmountQuestion, visible: boolean): QuestionExtra => (visible && isScene(q.what) ? { drawn: drawnFor(q.what, q.answer, q.seed) } : {});
const amount: Kind<AmountQuestion> = {
  check: (v) => whole(v, 1, 999_999),
  points: (q, g) => ratioPoints(q.answer, g as number),
  off: (q, g) => Math.abs((g as number) - q.answer),
  seconds: (q) => amountSeconds(q.answer),
  tv: drawnAmount,
  phone: drawnAmount,
  answer: (q) => ({ value: q.answer }),
};
const year: Kind<YearQuestion> = {
  check: (v, today) => whole(v, 1000, today),
  points: (q, g, today) => yearPoints(q.year, g as number, today),
  off: (q, g) => Math.abs((g as number) - q.year),
  both: (q) => (q.picture ? { picture: hash(q.picture.file) } : {}),
  tv: heard,
  answer: (q) => ({ value: q.year, fact: q.fact }),
};
const place: Kind<PlaceQuestion> = {
  check: (v) => {
    const { lat, lon } = (v ?? {}) as Partial<LatLon>;
    if (typeof lat !== 'number' || typeof lon !== 'number' || !(Math.abs(lat) <= 90) || !(Math.abs(lon) <= 180)) return null;
    return { lat, lon };
  },
  points: (q, g) => (q.map === 'germany' ? townPoints : placePoints)(distance(q, g as LatLon)),
  off: (q, g) => Math.round(distance(q, g as LatLon)),
  both: (q) => ({ ...(q.map === 'germany' ? { map: 'germany' } : {}), ...(q.picture ? { picture: hash(q.picture.file) } : {}) }),
  answer: (q) => ({ value: { lat: q.lat, lon: q.lon }, name: q.name, fact: q.fact }),
};

const secondsKind: Kind<SecondsQuestion> = {
  check: (v) => seconds.check(v),
  points: (q, g) => seconds.points(q, g as number),
  off: (q, g) => secondsOff(q.answer, g as number),
  final: true,
  answer: (q) => ({ value: q.answer }),
};

const draw: Kind<DrawQuestion> = {
  check: (v) => drawing.check(v),
  points: (q, g) => drawing.points(q, g as Drawing),
  seconds: () => drawing.SHOW_SECONDS,
  tv: (q, visible) => (visible ? { shape: q.shape } : {}),
  phone: (q, visible) => (visible ? { shape: q.shape } : {}),
  answer: (q) => ({ value: '', name: q.shape }),
};
const age: Kind<AgeQuestion> = {
  check: (v) => whole(v, 1, 120),
  points: (q, g) => agePoints(q.answer, g as number),
  off: (q, g) => Math.abs((g as number) - q.answer),
  both: (q) => ({ picture: hash(q.picture.file) }),
  answer: (q) => ({ value: q.answer, name: q.name, fact: q.fact }),
};
/** An outline could simply be compared with the map, so it is gone before the map is there */
export const OUTLINE_SECONDS = 8;
const outlined = (q: CountryQuestion, visible: boolean): QuestionExtra => (q.show === 'outline' && visible ? { picture: hash(q.country), show: q.show } : {});
const country: Kind<CountryQuestion> = {
  check: (v) => (isCountry(v) ? v : null),
  points: (q, g) => Math.max(...[q.country, ...(q.also ?? [])].map((code) => countryPoints(code, g as string))),
  seconds: (q) => (q.show === 'outline' ? OUTLINE_SECONDS : 0),
  both: (q) => (q.show === 'flag' ? { picture: hash(q.country), show: q.show } : {}),
  tv: (q, visible) => ({ ...outlined(q, visible), ...heard(q) }),
  phone: outlined,
  answer: (q) => ({ value: q.country, name: q.name, fact: q.fact }),
};
/** Four answers, one is right. In an order that does not say anything, and is the same everywhere. */
const chosen = {
  check: (v: unknown, _today: number, q: { options: string[] }) => (typeof v === 'string' && q.options.includes(v) ? v : null),
  points: (q: { answer: string }, g: Guess) => (g === q.answer ? 100 : 0),
  answer: (q: { answer: string; fact: string }) => ({ value: q.answer, fact: q.fact }),
};
const tiles = (q: { id: string; options: string[] }): string[] => q.options.slice().sort((a, b) => (hash(q.id + a) < hash(q.id + b) ? -1 : 1));
const sound: Kind<SoundQuestion> = { ...chosen, both: (q) => ({ options: tiles(q) }), tv: heard };
/** The nearest of the three pictures, and one that shows more for every hint */
const nearer = (q: CloseQuestion, _visible: boolean, hints: number): QuestionExtra => ({ picture: hash(`${q.picture.file}-${1 + hints}.webp`) });
const close: Kind<CloseQuestion> = { ...chosen, hints: [0.7, 0.4], both: (q) => ({ options: tiles(q) }), tv: nearer, phone: nearer };
const order: Kind<OrderQuestion> = {
  check: checkOrder,
  points: (q, g) => orderPoints(q, g as string),
  both: (q) => ({ options: mixed(q).map((place) => q.things[place]!.name), ends: q.ends }),
  answer: (q) => ({ value: rightOrder(q), shown: q.things.map((t) => t.shown), fact: q.fact }),
};
const word: Kind<WordQuestion> = {
  check: (v) => checkWord(v),
  points: (q, g) => wordPoints(q, g as string),
  answer: (q) => ({ value: q.answer, fact: q.fact }),
};

/** Kinds that are not there yet must not be switched on in PLAN */
const kinds: Partial<Record<Question['kind'], unknown>> = { number, amount, year, place, seconds: secondsKind, draw, age, country, sound, word, order, close };
export const kindOf = (q: Question): Kind => kinds[q.kind] as Kind;
