/** Messages between browser and server. All of them are JSON. */
import type { Mode, Seat as ContractSeat } from '../sdk/contract';
import type { Choice } from '../lobby/fits';
import type { Language } from './content';
import type { PlayerId } from './game';
import type { FigureId } from './look';

/** No O, Q or I: they are taken for something else when they are read from the TV */
export const CODE_LENGTH = 4, CODE_ALPHABET = 'ABCDEFGHJKLMNPRSTUVWXYZ';
export const normalizeCode = (s: string) => Array.from(s.toUpperCase()).filter((c) => CODE_ALPHABET.includes(c)).join('').slice(0, CODE_LENGTH);
/**
 * A page that is older than the server goes on with it as long as both have the same number here, and loads itself again once nobody
 * plays. So it only goes up when an older page would no longer understand the server, or the other way round: a new message or a new
 * field that may be missing does not raise it.
 */
export const SPEAKS = 1;
export const MAX_PLAYERS = 8, NAME_LENGTH = 12;

export const cleanName = (name: unknown): string =>
  Array.from(String(name ?? '').replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim()).slice(0, NAME_LENGTH).join('').trim();

export type ErrorCode =
  | 'notFound' /** No session with this code */
  | 'full'
  | 'busy' /** The server takes no more */
  | 'version' /** The page is older than the server */
  | 'lost' /** The seat does not exist any more */
  | 'elsewhere' /** The same seat was opened somewhere else */
  | 'removed'; /** Whoever chooses has taken them out of the round. They may come again. */

/** What somebody can do about themselves, on their phone or with whatever they have in their hands at a screen */
export type Personal =
  | { t: 'leave' }
  /** Another figure, if nobody else has it */
  | { t: 'look'; look: string }
  | { t: 'name'; name: string }
  /** What somebody would like to play. null: nothing any more. */
  | { t: 'wish'; game: string | null }
  /** They sit out: they keep everything they have, but do not count and are in no game until they are back */
  | { t: 'rest'; on: boolean }
  /** Whether their phone may be a controller. If not they only wish and watch. */
  | { t: 'controller'; on: boolean }
  /** Whether their phone is far from the screen for all */
  | { t: 'away'; on: boolean }
  /** Whether their phone shows the figures to choose from, and nothing else can be done with it */
  | { t: 'choosing'; on: boolean };

/** What every page says first. speaks: SPEAKS of its version, left out by pages from before January 2027. */
interface From { build: string; speaks?: number }
/** page: another one every time the page is loaded. What it calls the controllers may be different from before then. */
interface FromScreen extends From { page?: string }

export type ClientMessage =
  /** A TV that begins a new evening */
  | FromScreen & { t: 'create'; /** Secret of this page: after a reload it is the same screen, with everybody who sits at it */ screen?: string; language?: Language; /** Plays every game in the old way, without frames (#26) */ old?: boolean; /** A phone without any TV: whoever holds it sits there at once */ name?: string; look?: string }
  /** A TV that shows a session. far: somebody has it for themselves, away from the others. */
  | FromScreen & { t: 'watch'; code: string; far?: boolean; screen?: string; /** Somebody plays on this one alone, with its keyboard and mouse, and is called that */ name?: string; look?: string }
  /** Before joining: who sits there without a phone? at: the screen whose code was scanned, AWAY, or left out for the screen for all. */
  | From & { t: 'who'; code: string; at?: string }
  /** seat: the phone belongs to somebody who sits there already. at: the screen whose code was scanned, or AWAY. */
  | From & { t: 'join'; code: string; name: string; seat?: PlayerId; at?: string; look?: string; language?: Language }
  | From & { t: 'resume'; token: string }
  | Personal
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
  /** From the host or from a TV: how a game is played, where both are possible */
  | { t: 'mode'; game: string; mode: Choice }
  /** From the host or from a TV: somebody sits out, or is back */
  | { t: 'resting'; person: PlayerId; on: boolean }
  /** From the host or from a TV: somebody is not in the round any more, and whatever they had in their hands belongs to nobody. Their phone is told so. */
  | { t: 'free'; person: PlayerId }
  /** From a screen: the controllers that are connected to it, by their index. names: what the browser calls each of them. */
  | { t: 'pads'; pads: number[]; names?: string[] }
  /** From a screen: everybody with a controller there says anew which one is theirs, one after the other */
  | { t: 'sort' }
  /** The one who is asked for their controller now is not there */
  | { t: 'skip' }
  /** Somebody plays: in the game in its frame something was really pressed or moved. Once a minute at most. */
  | { t: 'acted' }
  /** From a screen: somebody has pressed something that belongs to nobody */
  | { t: 'sit'; with: 'controller'; pad: number }
  /** name, look: of whoever is signed in with this browser. They count for a new seat, and the look only if nobody has it. */
  | { t: 'sit'; with: 'keyboard'; name?: string; look?: string }
  /** From a phone: whoever sits there without a phone is the same person. Their controller or keyboard comes to this seat, the other one is gone. */
  | { t: 'same'; person: PlayerId }
  /** From a screen, for somebody who sits at it */
  | { t: 'for'; person: PlayerId; say: Personal }
  /** Out of a game in a frame, and in again. everybody: only from the host of the visit or from a TV, it ends for all. */
  | { t: 'out'; visit: string; everybody: boolean }
  | { t: 'in'; visit: string }
  /** What a game in a frame has said about a match. Every device may bring it, the first one counts. */
  | { t: 'result'; visit: string; result: unknown }
  /** From a phone that is a controller, for the screen where the game runs. What is in it: frame/remote.ts. The server only hands it on. */
  | { t: 'pad'; pad: string }
  /** The page of a phone is not looked at: its screen is off, or another app is in front. It may still be connected for a long time. */
  | { t: 'hidden'; on: boolean }
  /** To connect the two directly. person: whom the answer of a screen is for. */
  | { t: 'wire'; wire: string; person?: PlayerId }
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
  /** Those of them whose phone will be their controller once they have chosen a figure */
  choosing: PlayerId[];
  /** Together at one screen, or everybody on their own device */
  mode: Mode;
  /** Who plays at this device. On a TV usually nobody. */
  seats: VisitSeat[];
  /** This device shows the game: the picture for all, or whatever its people play with */
  shown: boolean;
  /** Everything is on this device, while others look at a picture for all */
  own: boolean;
  /** This phone is a controller for a screen */
  pad: boolean;
}
export type VisitSeat = Pick<ContractSeat, 'person' | 'key' | 'input' | 'pad'>;

/** What somebody has in their hands at a screen. pad: from LOST on it is not known at the moment which one it is. name: what the browser calls it. */
export type Hold = { with: 'controller'; screen: string; pad: number; name?: string; /** Its number before it was lost */ was?: number } | { with: 'keyboard'; screen: string };
export const LOST = 32;
export interface ScreenView { id: string; /** Somebody has it for themselves, away from the others */ far: boolean }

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
  /** Everything that people can look at: TVs, laptops */
  screens: ScreenView[];
  /** Which of them this one is, null on a phone */
  screen: string | null;
  /** Who has to press a button at this screen, so that everybody has their own controller again. The first of them is asked now. Empty on a phone. */
  asks: PlayerId[];
  /** By person: controllers and keyboards. Nobody is in it who has neither. */
  held: Record<PlayerId, Hold[]>;
  /** Everybody who has a phone, and the screen whose code it has scanned, or AWAY */
  phones: Record<PlayerId, string | null>;
  /** Whose phones shall not be controllers */
  watching: PlayerId[];
  /** Who has been away for so long that nobody waits for them */
  gone: PlayerId[];
  /** Who sits out */
  resting: PlayerId[];
  /** Whose phone shows the figures to choose from */
  choosing: PlayerId[];
  /** Who has not said a name yet and is called like their figure */
  unnamed: PlayerId[];
  /** By game: what the host has chosen, where both are possible */
  modes: Record<string, Choice>;
  /** The game that the host is looking at, null as long as nobody has looked at any */
  focus: string | null;
  /** The game they have played last */
  last: string | null;
  /** By person: the game they would like to play */
  wishes: Record<PlayerId, string>;
}

export type Unclaimed = Pick<Seat, 'id' | 'name' | 'color' | 'look'> & { named: boolean };

export type ServerMessage =
  | { t: 'joined'; code: string; token: string | null }
  /** named: they have said what they are called */
  | { t: 'who'; people: Unclaimed[]; /** There is a screen for all, so a phone may be near it or not */ screen: boolean }
  | { t: 'state'; session: LobbyView; view: unknown }
  /** person: whose phone it was, left out if a screen has answered */
  | { t: 'pad'; person: PlayerId; pad: string }
  | { t: 'wire'; person?: PlayerId; wire: string }
  /** The page is older than the server, and may go on for now */
  | { t: 'newer'; build: string }
  /** Now and then, so that a page notices a dead connection */
  | { t: 'beat' }
  | { t: 'error'; code: ErrorCode; build?: string };
