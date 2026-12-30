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
  /**
   * The same photo, recording or thing asked in another way: the year of a piece of music, and its name. All of them have the same word here, like
   * "music-aida". Never two of them in one game, and one comes only once there is nothing left that is entirely new.
   */
  about?: string;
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

/** A sound in games/guess/sounds/: MP3, 4 to 8 seconds and 120 KB at most, music and anthems up to 15, speech up to 30 seconds and 240 KB */
export interface Recording {
  file: string;
  /** How long it is */
  seconds: number;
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

/**
 * What year is it from? Typed in with the keypad, 1000 to this year. With a photo, with music, or only in words.
 * clues-... is a riddle of three things that happened in the same year, at most 140 characters.
 */
export interface YearQuestion extends Base {
  kind: 'year';
  year: number;
  picture?: Picture;
  /** music-... : when was this played for the first time? */
  sound?: Recording;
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
  /** Shown with the answer, like that of the others. Chosen from the language files of this kind. */
  fact?: string;
}

/** Which country is it? Tapped on the map of the world, the whole country lights up. */
export interface CountryQuestion extends Base {
  kind: 'country';
  /** What there is to see, or to hear: its anthem, or somebody who speaks as they do there */
  show: 'flag' | 'outline' | 'anthem' | 'speech';
  /** ISO 3166 alpha-2, upper case: "PE" */
  country: string;
  /** Others that are just as right, for a language of several countries */
  also?: string[];
  /** For an anthem and for speech */
  sound?: Recording;
  /** An anthem alone is too hard: the colours of the flag, in an order that does not say anything */
  colors?: FlagColor[];
  /** "Peru" */
  name: string;
}

export type FlagColor = 'black' | 'blue' | 'gold' | 'green' | 'lightblue' | 'orange' | 'red' | 'white' | 'yellow';

/** How old is this person on the photo? Typed in with the keypad, 1 to 120. The text does not say the year. */
export interface AgeQuestion extends Base {
  kind: 'age';
  answer: number;
  /** "Konrad Adenauer" */
  name: string;
  picture: Picture;
}

/**
 * Who is this on the photo? The name is typed in if nearly everybody knows it. Otherwise there are four answers, and all of them are people
 * who could be on this photo. The text does not say the name, at most 40 characters.
 */
export interface WhoQuestion extends Base {
  kind: 'who';
  /** "Angela Merkel", at most 30 characters, 26 with options */
  answer: string;
  /** What is just as right: "Merkel". The last word of the name has to be enough. */
  also?: string[];
  /** Exactly four, the right one is among them. Left out: it is typed. */
  options?: string[];
  picture: Picture;
}

/** Press stop after so many seconds, measured on the phone. Made up by chance, not written down. */
export interface SecondsQuestion {
  kind: 'seconds';
  id: string;
  text: string;
  /** 4 to 25 */
  answer: number;
  /** Shown with the answer, like that of the others. Chosen from the language files of this kind. */
  fact?: string;
}

/** Draw a shape from memory. The shapes are a list in draw/. */
export interface DrawQuestion {
  kind: 'draw';
  id: string;
  text: string;
  shape: string;
  /** Shown with the answer, like that of the others. Chosen from the language files of this kind. */
  fact?: string;
}

/** The rest of a proverb, typed in. The text is its beginning: "Morgenstund hat ..." */
export interface WordQuestion extends Base {
  kind: 'word';
  answer: string;
  /** Other endings that are just as right */
  also?: string[];
}

/**
 * Four things that have to be put in order, by weight, by speed, by price, by whatever can be measured. The text begins with "Sortiere" and says
 * by what, at most 70 characters. What it asks for is at the top: the heaviest, the fastest, the most.
 */
export interface OrderQuestion extends Base {
  kind: 'order';
  /** What is compared, one word like "weight". The more different ones there are, the better. */
  by: string;
  /** What stands above the first and below the last one: ["am schwersten", "am leichtesten"], at most 20 characters each */
  ends: [top: string, bottom: string];
  /** Exactly four in the right order, from top to bottom. The name at most 24 characters. shown: the value in words, "5,4 Tonnen", at most 16. */
  things: OrderThing[];
}
export interface OrderThing { name: string; value: number; shown: string }

/** A part of a photo: its left edge, its upper edge and its width, all from 0 to 1. It is as wide for its height as the whole photo. */
export type Crop = [left: number, top: number, width: number];

/**
 * Something seen from very near: what is it? Four answers. Three pictures in games/guess/closeups/, cut out of the same photo:
 * <name>-1.webp is so near that hardly anybody knows it, -2 shows more, -3 shows all of it. The text at most 40 characters.
 */
export interface CloseQuestion extends Base {
  kind: 'close';
  /** file: the <name> of the three */
  picture: Picture;
  /** Where -1 and -2 are in -3 */
  crops: [near: Crop, wider: Crop];
  /** Exactly four, the right one is among them */
  options: string[];
  answer: string;
}
/** The same, but the picture slowly gets wider while everybody is guessing. The earlier, the more points. Made from the ones above in questions/zoom.ts. */
export interface ZoomQuestion extends Omit<CloseQuestion, 'kind'> { kind: 'zoom' }

/**
 * What is to be heard? Four answers, one of them is right. The file is in games/guess/sounds/, MP3.
 * music-... is about a piece of music: what it is called, who wrote it, where everybody knows it from.
 */
export interface SoundQuestion extends Base, Recording {
  kind: 'sound';
  /** Exactly four, the right one is among them. The game shuffles them. */
  options: string[];
  answer: string;
}

export type Question =
  | NumberQuestion | PlaceQuestion | YearQuestion | AmountQuestion
  | CountryQuestion | AgeQuestion | WhoQuestion | SecondsQuestion | DrawQuestion | WordQuestion | SoundQuestion | OrderQuestion | CloseQuestion | ZoomQuestion;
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
  /**
   * options: in the same order as the German ones, null if it is typed. Some are typed in German and have four answers here:
   * whom everybody in Germany knows, not everybody abroad does.
   */
  who: [text: string, answer: string, also: string[], options: [string, string, string, string] | null, fact: string];
  /** options: in the same order as the German ones, so the right one is where it was */
  sound: [text: string, options: [string, string, string, string], fact: string];
  /** things: name and value of each, in the same order as the German ones */
  order: [text: string, ends: [string, string], things: [name: string, shown: string][], fact: string];
  /** options: in the same order as the German ones */
  close: [text: string, options: [string, string, string, string], fact: string];
  zoom: [text: string, options: [string, string, string, string], fact: string];
  word: never;
}
