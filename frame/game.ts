/** What a game has to be, for the frame to be able to play it. The state is plain JSON, everything else comes in through the context. */

import type { FigureId } from './look';

export type PlayerId = string;

export interface PlayerInfo {
  id: PlayerId;
  name: string;
  /** Index into the colours of the frame, different for everybody */
  color: number;
  /** Their figure, different for everybody */
  look: FigureId;
  /** false while the phone sleeps or is gone: do not wait for it for long */
  here: boolean;
}

export interface Context {
  /** Milliseconds, only for differences */
  now: number;
  /** 0 to below 1 */
  random(): number;
  /** Everybody who takes part, in the order in which they have joined */
  players: readonly PlayerInfo[];
  host: PlayerId;
  /** Ids of content that this group has seen lately. The frame remembers what a game reports as used. */
  seen: ReadonlySet<string>;
  use(id: string): void;
}

/** At most this many points for one question or round, and for a whole game. Somebody average gets about half. */
export const ROUND_POINTS = 100, GAME_POINTS = 1000;

export interface Game<State = unknown, ScreenView = unknown, PhoneView = unknown> {
  id: string;
  players: { min: number; max: number };
  start(ctx: Context): State;
  /** Something was tapped. It comes straight from a browser: check it, and ignore what makes no sense. */
  move(state: State, player: PlayerId, move: unknown, ctx: Context): void;
  /** About four times per second */
  tick(state: State, ctx: Context): void;
  /** What the TV may know, and what one phone may know. Never an answer that is not revealed yet. */
  screen(state: State, ctx: Context): ScreenView;
  phone(state: State, player: PlayerId, ctx: Context): PhoneView;
  /** Points of everybody once it is over, 0 to GAME_POINTS */
  result(state: State): Record<PlayerId, number> | null;
}
