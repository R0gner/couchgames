/** 0 to 100 for a round. What comes out for tables of every size is in docs/bluff.md, balance.test.ts plays it. */
import { ROUND_POINTS } from '../../frame/game';

/** For finding the truth */
export const FOUND = 80;
/** For everybody who has fallen for the own answer. With two there is only one who could, so it counts more. */
export const fooledPoints = (players: number): number => (players > 2 ? 40 : 60);

export const roundPoints = (found: boolean, fooled: number, players: number): number =>
  Math.min(ROUND_POINTS, (found ? FOUND : 0) + fooled * fooledPoints(players));
