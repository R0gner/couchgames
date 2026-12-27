/** The questions of "Schätz mal". The files of questions/ are German, questions/<language>/ has the words for others. Everything has a source. */
import type { Language } from '../../frame/content';

interface Base {
  /** Never changes and is never used again: what a group has already seen is remembered by it */
  id: string;
  /** The question, at most 90 characters */
  text: string;
  /** Shown with the answer: one surprising or funny sentence, at most 140 characters */
  fact: string;
  /** Address of the page that proves the answer */
  source: string;
  /**
   * The year it belongs to, for whoever was around then: when a song came out, when a price was paid, when somebody was famous.
   * Left out for what is timeless, and for questions about years: there it is the answer, see eraOf().
   */
  era?: number;
  /** Which language the words are in, German if it is left out. Set while they are put together, never written down. */
  language?: Language;
}

/** A photo in games/guess/pictures/, WebP, 1600 px wide at most, 250 KB at most. It must not give the answer away, look for signs and dates in it. */
export interface Picture {
  file: string;
  /** Author, licence like "CC BY-SA 4.0" and the page it is from */
  author: string;
  license: string;
  origin: string;
}

/** Typed in with the keypad. Whole numbers from 1 to 999999, larger ones with another unit ("Millionen"). */
export interface NumberQuestion extends Base {
  kind: 'number';
  answer: number;
  /** After the number, like "Stufen", "Meter" or "D-Mark" */
  unit: string;
  /**
   * How far away counts as how bad. ratio: twice or half as much is always the same mistake, for almost everything.
   * span: this far away is a quarter of the points, half as far is half of them, for percentages and the like.
   */
  scale: 'ratio' | { span: number };
}

/**
 * Where is it? Tapped on a map. With a photo ("Wo wurde das aufgenommen?"), or without: then the text says it all,
 * the name of a town or a riddle (at most 140 characters). The id says what it is: place-... for a photo, town-..., riddle-...
 */
export interface PlaceQuestion extends Base {
  kind: 'place';
  lat: number;
  lon: number;
  /** "Niagarafälle, Kanada" */
  name: string;
  picture?: Picture;
  /** Which map the phone and the reveal show, without it the world */
  map?: 'world' | 'germany';
}

/** What year is it from? Typed in with the keypad, 1000 to this year. With a photo, or only in words. */
export interface YearQuestion extends Base {
  kind: 'year';
  year: number;
  picture?: Picture;
}

/** How many are there? The picture is drawn by us and only visible for some seconds, see amounts/. Made up by chance, not written down. */
export interface AmountQuestion {
  kind: 'amount';
  id: string;
  text: string;
  answer: number;
  unit: string;
  /** Which drawing, and what it is arranged by */
  what: string;
  seed: number;
}

/** Which country is it? Tapped on the map of the world, the whole country lights up. */
export interface CountryQuestion extends Base {
  kind: 'country';
  show: 'flag' | 'outline';
  /** ISO 3166 alpha-2, upper case: "PE" */
  country: string;
  /** "Peru" */
  name: string;
}

/** How old is this person on the photo? Typed in with the keypad, 1 to 120. The text does not say the year. */
export interface AgeQuestion extends Base {
  kind: 'age';
  answer: number;
  /** "Konrad Adenauer" */
  name: string;
  picture: Picture;
}

/** Press stop after so many seconds, measured on the phone. Made up by chance, not written down. */
export interface SecondsQuestion {
  kind: 'seconds';
  id: string;
  text: string;
  /** 4 to 25 */
  answer: number;
}

/** Draw a shape from memory. The shapes are a list in draw/. */
export interface DrawQuestion {
  kind: 'draw';
  id: string;
  text: string;
  shape: string;
}

/** The rest of a proverb, typed in. The text is its beginning: "Morgenstund hat ..." */
export interface WordQuestion extends Base {
  kind: 'word';
  answer: string;
  /** Other endings that are just as right */
  also?: string[];
}

/** What is to be heard? Four answers, one of them is right. The file is in games/guess/sounds/, MP3. */
export interface SoundQuestion extends Base {
  kind: 'sound';
  file: string;
  /** How long the sound is */
  seconds: number;
  author: string;
  license: string;
  origin: string;
  /** Exactly four, the right one is among them. The game shuffles them. */
  options: string[];
  answer: string;
}

export type Question =
  | NumberQuestion | PlaceQuestion | YearQuestion | AmountQuestion
  | CountryQuestion | AgeQuestion | SecondsQuestion | DrawQuestion | WordQuestion | SoundQuestion;
/** Those that are written down in questions/ */
export type WrittenQuestion = Exclude<Question, AmountQuestion | SecondsQuestion | DrawQuestion>;

/**
 * The words of a question in another language, as questions/<language>/ has them. The answer never changes, so it is not in here.
 * Proverbs and the like have none: they only exist in one language.
 */
export interface WordsOf {
  number: [text: string, unit: string, fact: string];
  /** name: "Niagara Falls, Canada" */
  place: [text: string, name: string, fact: string];
  year: [text: string, fact: string];
  /** The text is always the same and the name comes from the map */
  country: [fact: string];
  /** name: "Pope Francis" */
  age: [text: string, name: string, fact: string];
  /** options: in the same order as the German ones, so the right one is where it was */
  sound: [text: string, options: [string, string, string, string], fact: string];
  word: never;
}
