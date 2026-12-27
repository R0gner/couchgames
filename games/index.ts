import type { Game } from '../frame/game';
import { bluff } from './bluff/rules';
import { guess } from './guess/rules';
import { painterGame } from './painter/rules';
import type { AllRounds } from '../sdk/rounds/room';

/** What the server can play. Only rules, no views. */
export const games: Readonly<Record<string, Game>> = { [guess.id]: guess as Game, [bluff.id]: bluff as Game, [painterGame.id]: painterGame as Game };

const questions = (state: unknown): number => (state as { questions: unknown[] }).questions.length;
/** The same games for the engine in sdk/rounds, with how many rounds a match has. Not in the rules, because those of running games may not change. */
export const rounds: AllRounds = {
  [guess.id]: { game: guess as Game, rounds: questions }, [bluff.id]: { game: bluff as Game, rounds: questions },
  [painterGame.id]: { game: painterGame as Game, rounds: (state) => (state as { things: unknown[] }).things.length },
};
