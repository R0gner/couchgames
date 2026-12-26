import type { Game } from '../frame/game';
import { guess } from './guess/rules';

/** What the server can play. Only rules, no views. */
export const games: Readonly<Record<string, Game>> = { [guess.id]: guess as Game };
