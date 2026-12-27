/**
 * What the library is told and what it reports. It keeps nothing and connects to nothing: whoever uses it hands in a State and
 * answers a Want with a new one. The words are those of the contract (docs/platform.md, sdk/contract.ts).
 */
import type { FigureId } from '../../../frame/look';
import type { Description, Mode } from '../../../sdk/contract';

/** A connected browser */
export interface Device {
  id: string;
  /** Everybody with the same place is in the same room and can look at the same screen */
  place: string;
  /** Large enough for several people to look at: a TV, a laptop. false: a phone. */
  screen: boolean;
}

/** Something that somebody has in their hands, always at a device. A phone can be `phone`, `touch` and `controller` of the contract. */
export type Held =
  /** pad: its index in navigator.getGamepads() of that device */
  | { with: 'controller'; device: string; pad: number }
  | { with: 'keyboard'; device: string }
  | { with: 'phone'; device: string };

export interface Member {
  id: string;
  name: string;
  /** Index in COLORS */
  color: number;
  figure: FigureId;
  /** false: their device sleeps, or their controller is gone */
  here: boolean;
  inputs: Held[];
}

/** Everybody who spends the evening together. More than the `Group` of the contract, which is only for a game. */
export interface Company {
  people: Member[];
  devices: Device[];
  /** Whoever chooses. null: nobody is there yet. */
  host: string | null;
}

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
  modes: Readonly<Record<string, Mode>>;
  /** Phones can be controllers (#30) */
  phonePads: boolean;
  /** Whoever presses something on a controller or a keyboard takes a seat (#27) */
  takesPads: boolean;
  /** Of the session, to join */
  code: string;
  /** What is typed in, without https:// */
  address: string;
  /** What is in the QR code */
  link: string;
}

export type Want =
  | { t: 'focus'; game: string }
  /** Into the game, everybody */
  | { t: 'start'; game: string; mode: Mode }
  | { t: 'mode'; game: string; mode: Mode }
  /** null: no wish any more */
  | { t: 'wish'; person: string; game: string | null }
  /** Somebody else chooses from now on */
  | { t: 'host'; person: string }
  /** Somebody at this device has pressed something that belongs to nobody yet */
  | { t: 'join'; with: 'controller'; pad: number }
  | { t: 'join'; with: 'keyboard' }
  /** Another figure, name or language for whoever holds this phone */
  | { t: 'myself' };

export type Send = (want: Want) => void;

export const placeOf = (company: Company, person: Member): string => {
  const places = new Map(company.devices.map((d) => [d.id, d.place]));
  for (const h of person.inputs) { const place = places.get(h.device); if (place !== undefined) return place; }
  return '';
};

/** Who is where, the place of this device first, then the largest */
export function placesOf(company: Company, here?: string): { place: string; people: Member[] }[] {
  const rooms = new Map<string, Member[]>();
  const known = company.people.map((p) => placeOf(company, p)), host = company.people.findIndex((p) => p.id === company.host);
  // Nobody is far away only because their device is gone
  const usual = known[host] || known.find(Boolean) || '';
  company.people.forEach((p, i) => { const place = known[i] || usual; rooms.set(place, [...(rooms.get(place) ?? []), p]); });
  return Array.from(rooms, ([place, people]) => ({ place, people })).sort((a, b) => Number(b.place === here) - Number(a.place === here) || b.people.length - a.people.length);
}
