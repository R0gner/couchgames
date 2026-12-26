/** The questions of "Schätz mal". Texts are German, everything has a source. */

interface Base {
  /** Never changes and is never used again: what a group has already seen is remembered by it */
  id: string;
  /** The question, at most 90 characters */
  text: string;
  /** Shown with the answer: one surprising or funny sentence, at most 140 characters */
  fact: string;
  /** Address of the page that proves the answer */
  source: string;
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

/** Where was this photo taken? Tapped on the map of the world. */
export interface PlaceQuestion extends Base {
  kind: 'place';
  lat: number;
  lon: number;
  /** "Niagarafälle, Kanada" */
  name: string;
  picture: Picture;
}

/** What year is it from? Typed in with the keypad, 1000 to this year. */
export interface YearQuestion extends Base {
  kind: 'year';
  year: number;
  picture: Picture;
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

export type Question = NumberQuestion | PlaceQuestion | YearQuestion | AmountQuestion;
