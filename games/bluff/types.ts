import type { Language } from '../../frame/content';

/** What the presenter says about a question: spoken/index.ts */
export interface Spoken { ask: string; tell: string }

/** One question of "Wer flunkert?" */
export interface BluffQuestion {
  /** Stays as it is for ever, the TV remembers what it has shown */
  id: string;
  /** With one gap, written as "..." */
  text: string;
  /** What belongs into the gap. So strange that a wrong answer can stand next to it. */
  truth: string;
  /**
   * Whatever else means the truth. Articles, endings and typing mistakes need no entry, a single telling word is enough:
   * whatever contains it is not taken. If that would forbid good inventions, "=" in front of it: "=Wäsche" is only "Wäsche", not "Wäsche aufhängen".
   */
  also?: readonly string[];
  /** Three wrong answers that sound just as true, for whoever has no idea and to fill up */
  lies: readonly [string, string, string];
  /** One or two short sentences for the end */
  fact: string;
  /** The page that proves it */
  source: string;
  /** Only in German, and not for every question */
  spoken?: Spoken;
  /** Which language the words are in, German if it is left out. Set while they are put together, never written down. */
  language?: Language;
}

/** The words of a question in another language, as questions/<language>/ has them */
export type BluffWords = [text: string, truth: string, also: string[], lies: [string, string, string], fact: string];
