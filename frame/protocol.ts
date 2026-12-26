/** Messages between browser and server. All of them are JSON. */
import type { PlayerId } from './game';
import type { FigureId } from './look';

/** No O, Q or I: they are taken for something else when they are read from the TV */
export const CODE_LENGTH = 4, CODE_ALPHABET = 'ABCDEFGHJKLMNPRSTUVWXYZ';
export const normalizeCode = (s: string) => Array.from(s.toUpperCase()).filter((c) => CODE_ALPHABET.includes(c)).join('').slice(0, CODE_LENGTH);
export const MAX_PLAYERS = 8, NAME_LENGTH = 12;

export const cleanName = (name: unknown): string =>
  Array.from(String(name ?? '').replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim()).slice(0, NAME_LENGTH).join('').trim();

export const EARLIEST_BIRTH = 1900;
/** A year in which somebody at the table can be born, undefined for everything else */
export const cleanBorn = (year: unknown, now: number): number | undefined =>
  typeof year === 'number' && Number.isInteger(year) && year >= EARLIEST_BIRTH && year <= new Date(now).getUTCFullYear() ? year : undefined;

export type ErrorCode =
  | 'notFound' /** No session with this code */
  | 'full'
  | 'busy' /** The server takes no more */
  | 'version' /** The page is older than the server */
  | 'lost' /** The seat does not exist any more */
  | 'elsewhere'; /** The same seat was opened somewhere else */

export type ClientMessage =
  /** A TV that begins a new evening */
  | { t: 'create'; build: string; seen?: string[] }
  /** A TV that shows a session */
  | { t: 'watch'; code: string; build: string }
  | { t: 'join'; code: string; name: string; look?: string; /** Year of birth, never sent back to anybody */ born?: number; build: string }
  | { t: 'resume'; token: string; build: string }
  | { t: 'leave' }
  /** Another figure, if nobody else has it */
  | { t: 'look'; look: string }
  /** Host only */
  | { t: 'start'; game: string; /** Left out: like the last time */ option?: string | number }
  | { t: 'lobby' }
  /** Something for the game */
  | { t: 'move'; move: unknown };

export interface Seat {
  id: PlayerId;
  name: string;
  color: number;
  look: FigureId;
  here: boolean;
  /** Of the whole evening, games that are over */
  points: number;
}

export interface SessionView {
  code: string;
  players: Seat[];
  host: PlayerId | null;
  /** null: everybody is choosing what to play */
  game: string | null;
  /** The game has ended and its result is still shown */
  over: boolean;
  /** How many games have been played to the end */
  played: number;
  /** The seat of this phone, null on a TV */
  you: PlayerId | null;
}

export type ServerMessage =
  | { t: 'joined'; code: string; token: string | null }
  | { t: 'state'; session: SessionView; view: unknown }
  /** For the TV to keep: questions this household has seen */
  | { t: 'seen'; ids: string[] }
  /** Now and then, so that a page notices a dead connection */
  | { t: 'beat' }
  | { t: 'error'; code: ErrorCode; build?: string };
