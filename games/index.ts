import type { Game } from '../frame/game';
import { byHash } from '../frame/hash';
import { content as bluffs } from './bluff/questions/index';
import { bluff } from './bluff/rules';
import { OPENING_IDS } from './bluff/show';
import { ids as guesses } from './guess/ids';
import { guess } from './guess/rules';
import { content as things } from './painter/questions/index';
import { painterGame } from './painter/rules';
import { content as signs } from './recall/questions/index';
import { recall } from './recall/rules';
import type { AllRounds } from '../sdk/rounds/room';

/** What the server can play. Only rules, no views. */
export const games: Readonly<Record<string, Game>> = { [guess.id]: guess as Game, [bluff.id]: bluff as Game, [painterGame.id]: painterGame as Game, [recall.id]: recall as Game };

/**
 * Which way every game is played, one line for each: 'frame' as a page of its own that the lobby shows, 'old' inside of the page
 * of the lobby. The old way goes once a whole evening was played with the new one (#26). `/?old` on the TV takes it for one evening.
 */
const ways: Readonly<Record<string, 'frame' | 'old'>> = {
  guess: 'frame',
  bluff: 'frame',
  painter: 'frame',
  recall: 'frame',
};
export const frames: readonly string[] = Object.keys(ways).filter((id) => ways[id] === 'frame');

const questions = (state: unknown): number => (state as { questions: unknown[] }).questions.length;
/** The same games for the engine in sdk/rounds, with how many rounds a match has and what devices remember. Not in the rules, because those of running games may not change. */
export const rounds: AllRounds = {
  [guess.id]: { game: guess as Game, rounds: questions, known: byHash(guesses) }, [bluff.id]: { game: bluff as Game, rounds: questions, known: byHash([...bluffs.ids, ...OPENING_IDS]) },
  [painterGame.id]: { game: painterGame as Game, rounds: (state) => (state as { things: unknown[] }).things.length, known: byHash(things.ids) },
  [recall.id]: { game: recall as Game, rounds: (state) => (state as { signs: unknown[] }).signs.length, known: byHash(signs.ids) },
};
