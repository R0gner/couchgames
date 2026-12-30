/**
 * What the library is told and what it reports. It keeps nothing and connects to nothing: whoever uses it hands in a State and
 * answers a Want with a new one. The words are those of the contract (docs/platform.md, sdk/contract.ts).
 */
import type { FigureId } from '../../../frame/look';
import type { Description } from '../../../sdk/contract';
import type { Choice } from '../../fits';
import type { Company } from '../../company';

export { placeOf, placesOf, type Company, type Device, type Held, type Member } from '../../company';

export interface LibraryGame {
  description: Description;
  /** Address of the icon, as the lobby keeps it */
  icon: string;
  /** Address of a wide picture (16:9, what matters in the middle). Without one the icon is shown on this colour. */
  picture?: string;
  color: string;
  /** A page of its own that knows nothing about the lobby yet (#7): it is only opened, whatever anybody has in their hands */
  link?: string;
}

export interface State {
  games: readonly LibraryGame[];
  company: Company;
  /** The game the host is looking at. null: the first one. */
  focus: string | null;
  /** Played last on this evening */
  last: string | null;
  /** They have just come back from it */
  back: boolean;
  /** By person: the game they would like to play */
  wishes: Readonly<Record<string, string>>;
  /** By game: what the host has chosen, where both are possible */
  modes: Readonly<Record<string, Choice>>;
  /** Phones can be controllers */
  phonePads: boolean;
  /** Of the session, to join */
  code: string;
  /** What is typed in, without https:// */
  address: string;
  /** What is in the QR code */
  link: string;
  /** For somebody who is somewhere else */
  awayLink: string;
}

export type Want =
  | { t: 'focus'; game: string }
  /** Into the game, everybody */
  | { t: 'start'; game: string; mode: Choice }
  | { t: 'mode'; game: string; mode: Choice }
  /** null: no wish any more */
  | { t: 'wish'; person: string; game: string | null }
  /** Somebody else chooses from now on */
  | { t: 'host'; person: string }
  /** Somebody at this device has pressed something that belongs to nobody yet */
  | { t: 'join'; with: 'controller'; pad: number }
  | { t: 'join'; with: 'keyboard' }
  /** Somebody who sits at this device changes something about themselves */
  | { t: 'look'; person: string; figure: FigureId }
  | { t: 'name'; person: string; name: string }
  /** Somebody who sits at this device does not play with it any more. Without a phone their seat is free again. */
  | { t: 'leave'; person: string }
  /** The same about sitting out for a while. on: false: they are back. */
  | { t: 'rest'; person: string; on: boolean }
  /** From the host, about anybody */
  | { t: 'resting'; person: string; on: boolean }
  /** From the host: somebody is not in the round any more */
  | { t: 'free'; person: string }
  /** Another figure, name or language for whoever holds this phone */
  | { t: 'myself' };

export type Send = (want: Want) => void;
