/** Music and the presenter (#93). Here is what is heard when, by name. What plays it is views/show.ts. */
import { hash } from '../../frame/hash.ts';
import type { Spoken } from './types.ts';
import { choosing, openings } from './texts/spoken/de.ts';

export const SHOWS = ['off', 'music', 'presenter'] as const;
export type Show = (typeof SHOWS)[number];

/** Who speaks, as the script that makes the recordings knows them */
export const VOICE = 'freddy';
/** A recording is called after who says what. So one that no longer fits its text is not found, and it is silent instead of wrong. */
export const nameOf = (spoken: string): string => hash(`${VOICE}: ${spoken}`);

export const OPENINGS: readonly string[] = openings.map((lines) => lines.join(' '));
export const CHOOSING = choosing;
/** Music, by the names in the list of recordings. The theme goes with the opening, and the pieces for thinking take turns from round to round, so none comes twice in a row. A game begins with another one each time. One more is one more name here. */
export const THEMES = ['theme-swing', 'theme-sly'] as const;
export const THINKING = ['think-rogue', 'think-oboe', 'think-bassoon', 'think-pluck', 'think-detective', 'think-flute'] as const;

/** Under these a device remembers which opening it has heard, like a question */
export const OPENING_IDS: readonly string[] = OPENINGS.map((_, i) => `bluff-opening-${i + 1}`);

/** Every line there is, for whoever records them */
export const linesOf = (questions: Readonly<Record<string, Spoken>>): readonly string[] => [...OPENINGS, CHOOSING, ...Object.values(questions).flatMap(({ ask, tell }) => [ask, tell])];
