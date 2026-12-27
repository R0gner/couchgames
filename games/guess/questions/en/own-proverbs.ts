import type { WordQuestion } from '../../types';

/** The collection of proverbs that proves how they go on */
const PROVERBS = 'https://en.wikiquote.org/wiki/English_proverbs';

type Row = [id: string, text: string, answer: string, fact: string, also?: string[]];

/** Proverbs that only English has. Only those with one ending that everybody knows. Ids stay as they are for ever, and begin with en-. */
const rows: Row[] = [
  ['feather', 'Birds of a feather ...', 'flock together', 'Which explains why you are all sitting in the same living room.'],
  ['chickens', 'Don’t count your chickens ...', 'before they’re hatched', 'The same goes for your points in this game.', ['before they hatch', 'before they have hatched', 'before they are hatched']],
  ['stone', 'A rolling stone ...', 'gathers no moss', 'And yet the Rolling Stones have been around for a very long time.'],
  ['mice', 'When the cat’s away, ...', 'the mice will play', 'Nobody has ever asked the cat what it does in the meantime.', ['the mice play']],
];

export const ownProverbs: WordQuestion[] = rows.map(([id, text, answer, fact, also]) => ({
  kind: 'word', id: `word-en-${id}`, text, answer, fact, source: PROVERBS, ...(also ? { also } : {}),
}));
