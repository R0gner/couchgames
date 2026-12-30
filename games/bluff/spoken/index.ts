/**
 * What the presenter says about a question, by its id. Only German (#93), and a question without an entry is played as well.
 *
 * ask: a sentence with a gap does not work aloud, so these are other words for it. They never say more about the answer than the
 *   sentence does, and make clear at the end what is missing.
 * tell: with the solution. The right answer in a whole sentence, then the story behind it: nothing but what `truth` and `fact` say, at most 150 characters.
 *
 * A new file is one more line in each half. The endings are there because tools/spoken.ts reads this without Vite.
 */
import type { Spoken } from '../types.ts';
import { chosen } from './chosen.ts';
import { old1 } from './old-1.ts';
import { old2 } from './old-2.ts';
import { third } from './third.ts';

export const files: readonly Readonly<Record<string, Spoken>>[] = [
  chosen,
  old1,
  old2,
  third,
];
export const spoken: Readonly<Record<string, Spoken>> = Object.assign({}, ...files);
