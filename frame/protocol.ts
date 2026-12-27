/** Messages between browser and server. All of them are JSON. */
import type { Language } from './content';
import type { PlayerId } from './game';
import type { FigureId } from './look';

/** No O, Q or I: they are taken for something else when they are read from the TV */
export const CODE_LENGTH = 4, CODE_ALPHABET = 'ABCDEFGHJKLMNPRSTUVWXYZ';
export const normalizeCode = (s: string) => Array.from(s.toUpperCase()).filter((c) => CODE_ALPHABET.includes(c)).join('').slice(0, CODE_LENGTH);
export const MAX_PLAYERS = 8, NAME_LENGTH = 12;

export const cleanName = (name: unknown): string =>
  Array.from(String(name ?? '').replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim()).slice(0, NAME_LENGTH).join('').trim();

export type ErrorCode =
  | 'notFound' /** No session with this code */
  | 'full'
  | 'busy' /** The server takes no more */
  | 'version' /** The page is older than the server */
  | 'lost' /** The seat does not exist any more */
  | 'elsewhere'; /** The same seat was opened somewhere else */

export type ClientMessage =
  /** A TV that begins a new evening */
  | { t: 'create'; build: string; seen?: string[]; language?: Language; /** Plays every game in the old way, without frames (#26) */ old?: boolean }
  /** A TV that shows a session. far: somebody has it for themselves, away from the others. */
  | { t: 'watch'; code: string; far?: boolean; build: string }
  | { t: 'join'; code: string; name: string; look?: string; language?: Language; build: string }
  | { t: 'resume'; token: string; build: string }
  | { t: 'leave' }
  /** Another figure, if nobody else has it */
  | { t: 'look'; look: string }
  /** For what everybody reads together. From the host or from a TV, not during a game. */
  | { t: 'language'; language: Language }
  /** From the host or from a TV, not during a game */
  | { t: 'start'; game: string; /** Only in the old way. Left out: like the last time */ option?: unknown }
  /** The game that is looked at, before one is chosen */
  | { t: 'focus'; game: string }
  /** Somebody else chooses from now on */
  | { t: 'host'; person: PlayerId }
  /** Host only, in the old way */
  | { t: 'lobby' }
  /** What somebody would like to play. null: nothing any more. */
  | { t: 'wish'; game: string | null }
  /** Out of a game in a frame, and in again. everybody: only from the host of the visit or from a TV, it ends for all. */
  | { t: 'out'; visit: string; everybody: boolean }
  | { t: 'in'; visit: string }
  /** What a game in a frame has said about a match. Every device may bring it, the first one counts. */
  | { t: 'result'; visit: string; result: unknown }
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

/** A game that is played in a frame. Without the secrets of the others. */
export interface VisitView {
  id: string;
  game: string;
  /** What several people read together, it stays the same for the whole visit */
  shared: Language;
  revision: number;
  /** Decides in the game: the first one of those who are in it */
  host: PlayerId;
  /** Who is in it. Whoever has left is still in the session. */
  people: PlayerId[];
  /** Of the person at this device, null if they are not in it and on a TV */
  key: string | null;
}

export interface SessionView {
  code: string;
  players: Seat[];
  host: PlayerId | null;
  /** null: everybody is choosing what to play, or plays in a frame */
  game: string | null;
  /** The game has ended and its result is still shown */
  over: boolean;
  /** How many games have been played to the end */
  played: number;
  /** The game that was being played could not go on after a new version of it */
  renewed: boolean;
  /** For what everybody reads together: the TV and the questions */
  language: Language;
  /** Games that still ask in another language than that, by id */
  otherwise: string[];
  /** The seat of this phone, null on a TV */
  you: PlayerId | null;
}

/** What the lobby gets. The games do not know about the rest. */
export interface LobbyView extends SessionView {
  /** The games that are played in a frame, by id */
  framed: string[];
  visit: VisitView | null;
  /** There is something that all can look at, a TV or the picture of somebody far away */
  watched: boolean;
  /** The game that the host is looking at, null as long as nobody has looked at any */
  focus: string | null;
  /** The game they have played last */
  last: string | null;
  /** They have just come back from it, and nobody has chosen anything since then */
  back: boolean;
  /** By person: the game they would like to play */
  wishes: Record<PlayerId, string>;
}

export type ServerMessage =
  | { t: 'joined'; code: string; token: string | null }
  | { t: 'state'; session: LobbyView; view: unknown }
  /** For the TV to keep: questions this household has seen */
  | { t: 'seen'; ids: string[] }
  /** Now and then, so that a page notices a dead connection */
  | { t: 'beat' }
  | { t: 'error'; code: ErrorCode; build?: string };
