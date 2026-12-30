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
import { FIRST, shareAt, widerAt } from './close/zoom';
import { checkWord, wordPoints } from './words/match';
import { agePoints, numberPoints, placePoints, ratioPoints, yearPoints } from './points';
import { hash } from './shared';
import type {
  AgeQuestion, AmountQuestion, CloseQuestion, CountryQuestion, Crop, DrawQuestion, FlagColor, NumberQuestion, OrderQuestion, PlaceQuestion, Question, Recording, SecondsQuestion,
  SoundQuestion, WhoQuestion, WordQuestion, YearQuestion, ZoomQuestion,
} from './types';

export interface LatLon { lat: number; lon: number }
/** A number, a spot on the map, words, the code of a country or an order, or a drawing */
export type Guess = number | LatLon | string | Drawing;

/** When a view is made */
export interface Moment {
  /** What is only there for some seconds is there */
  visible: boolean;
  /** Milliseconds since the question appeared, or how long it was open */
  ms: number;
  /** Whoever sees this may see all of the picture: the TV once the guesses are shown, a phone with its points */
  over: boolean;
}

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
  /** What an answer is still worth after so many milliseconds, from 1 down to 0. Only for the kinds where being early counts. */
  share?(ms: number): number;
  /** More points for the first one who is right */
  first?: number;
  /** Before the answer all of the picture is shown, and that takes some time */
  unveils?: true;
  /** More for the view during the question than its text. tv is only sent to the TV, phone only to the phones, both to everybody. Never the answer. */
  tv?(q: Q, moment: Moment): QuestionExtra;
  phone?(q: Q, moment: Moment): QuestionExtra;
  both?(q: Q, moment: Moment): QuestionExtra;
  /** All that belongs to the answer. Goes out only once it is revealed. */
  answer(q: Q): Answer;
}
export interface QuestionExtra {
  /** Which map */
  map?: 'world' | 'germany';
  /** Opaque name of the photo or the flag */
  picture?: string;
  /** For something from very near: the names of the pictures that show more, as far as they may be seen, and where the nearer ones are in the last one */
  wider?: string[];
  crops?: Crop[];
  /** So many seconds it has been getting wider */
  at?: number;
  /** What is to see of a country */
  show?: 'flag' | 'outline';
  /** What amounts/ draws, while it is visible: the things without their number */
  drawn?: Drawn;
  /** What draw/ shows, while it is visible */
  shape?: string;
  /** Opaque name of the file */
  sound?: string;
  /** Of the flag */
  colors?: FlagColor[];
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
const drawnAmount = (q: AmountQuestion, { visible }: Moment): QuestionExtra => (visible && isScene(q.what) ? { drawn: drawnFor(q.what, q.answer, q.seed) } : {});
const amount: Kind<AmountQuestion> = {
  check: (v) => whole(v, 1, 999_999),
  points: (q, g) => ratioPoints(q.answer, g as number),
  off: (q, g) => Math.abs((g as number) - q.answer),
  seconds: (q) => amountSeconds(q.answer),
  tv: drawnAmount,
  phone: drawnAmount,
  answer: (q) => ({ value: q.answer, fact: q.fact }),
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
  answer: (q) => ({ value: q.answer, fact: q.fact }),
};

const draw: Kind<DrawQuestion> = {
  check: (v) => drawing.check(v),
  points: (q, g) => drawing.points(q, g as Drawing),
  seconds: () => drawing.SHOW_SECONDS,
  tv: (q, { visible }) => (visible ? { shape: q.shape } : {}),
  phone: (q, { visible }) => (visible ? { shape: q.shape } : {}),
  answer: (q) => ({ value: '', name: q.shape, fact: q.fact }),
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
const outlined = (q: CountryQuestion, { visible }: Moment): QuestionExtra => (q.show === 'outline' && visible ? { picture: hash(q.country), show: q.show } : {});
const country: Kind<CountryQuestion> = {
  check: (v) => (isCountry(v) ? v : null),
  points: (q, g) => Math.max(...[q.country, ...(q.also ?? [])].map((code) => countryPoints(code, g as string))),
  seconds: (q) => (q.show === 'outline' ? OUTLINE_SECONDS : 0),
  both: (q) => ({ ...(q.show === 'flag' ? { picture: hash(q.country), show: q.show } : {}), ...(q.colors ? { colors: q.colors } : {}) }),
  tv: (q, moment) => ({ ...outlined(q, moment), ...heard(q) }),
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
const cut = (q: CloseQuestion | ZoomQuestion, n: number): string => hash(`${q.picture.file}-${n}.webp`);
/** The nearest of the three pictures, and as many of the wider ones as may be seen */
const near = (q: CloseQuestion | ZoomQuestion, wider: number): QuestionExtra => ({ options: tiles(q), picture: cut(q, 1), crops: q.crops, wider: [cut(q, 2), cut(q, 3)].slice(0, wider) });
const close: Kind<CloseQuestion> = { ...chosen, unveils: true, both: (q, { over }) => near(q, over ? 2 : 0) };
const zoom: Kind<ZoomQuestion> = {
  ...chosen, unveils: true, share: shareAt, first: FIRST,
  // Whole seconds, so that not every look at it is a new message. The pages reckon on from there.
  both: (q, { ms, over }) => ({ ...near(q, over ? 2 : widerAt(ms, q.crops)), at: over ? ms / 1000 : Math.floor(ms / 1000) }),
};
/** Typed if nearly everybody knows who it is, otherwise chosen */
const who: Kind<WhoQuestion> = {
  check: (v, today, q) => (q.options ? chosen.check(v, today, { options: q.options }) : checkWord(v)),
  points: (q, g) => (q.options ? chosen.points(q, g) : wordPoints({ ...q, text: '' }, g as string)),
  both: (q) => ({ picture: hash(q.picture.file), ...(q.options ? { options: tiles({ id: q.id, options: q.options }) } : {}) }),
  answer: chosen.answer,
};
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
const kinds: Partial<Record<Question['kind'], unknown>> = { number, amount, year, place, seconds: secondsKind, draw, age, who, country, sound, word, order, close, zoom };
export const kindOf = (q: Question): Kind => kinds[q.kind] as Kind;
