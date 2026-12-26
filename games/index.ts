import type { Game } from '../frame/game';
import { bluff } from './bluff/rules';
import { guess } from './guess/rules';
import { painterGame } from './painter/rules';

/** What the server can play. Only rules, no views. */
export const games: Readonly<Record<string, Game>> = { [guess.id]: guess as Game, [bluff.id]: bluff as Game, [painterGame.id]: painterGame as Game };
