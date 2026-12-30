/** Who spends the evening together, what they have in their hands, and where they are. For the server and for the pages: no DOM, no network. */
import type { FigureId } from '../frame/look';
import type { LobbyView } from '../frame/protocol';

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
  /** Away for so long that nobody waits for them: they do not decide what fits, and how it is played */
  gone?: boolean;
  /** They sit out: they are there, with everything they have, but do not count either */
  rests?: boolean;
  inputs: Held[];
  /** Their phone shall not be a controller: where it would have to be one they only watch */
  watches?: boolean;
}

/** Everybody who spends the evening together. More than the `Group` of the contract, which is only for a game. */
export interface Company {
  people: Member[];
  devices: Device[];
  /** Whoever chooses. null: nobody is there yet. */
  host: string | null;
}

export const placeOf = (company: Company, person: Member): string => {
  const places = new Map(company.devices.map((d) => [d.id, d.place]));
  for (const h of person.inputs) { const place = places.get(h.device); if (place !== undefined) return place; }
  return '';
};

/** Those who count for a game. If nobody is there at all, everybody does who does not sit out: the shelves do not move while all phones sleep. Nor do they if everybody sits out. */
export function around(company: Company): Company {
  const play = company.people.filter((p) => !p.rests), there = play.filter((p) => !p.gone), people = there.length ? there : play;
  return people.length && people.length < company.people.length ? { ...company, people } : company;
}

/** Who is where, the place of this device first, then the largest */
export function placesOf(company: Company, here?: string): { place: string; people: Member[] }[] {
  const rooms = new Map<string, Member[]>();
  const known = company.people.map((p) => placeOf(company, p)), host = company.people.findIndex((p) => p.id === company.host);
  // Nobody is far away only because their device is gone
  const usual = known[host] || known.find(Boolean) || '';
  company.people.forEach((p, i) => { const place = known[i] || usual; rooms.set(place, [...(rooms.get(place) ?? []), p]); });
  return Array.from(rooms, ([place, people]) => ({ place, people })).sort((a, b) => Number(b.place === here) - Number(a.place === here) || b.people.length - a.people.length);
}

const HOME = 'home';
/** Where a phone says it is that is not near the screen for all. Instead of the id of a screen. */
export const AWAY = 'away';
/**
 * The same for the server and for every page. Everybody is at home, in front of the same TV. Only a screen that somebody has for
 * themselves is a place of its own, with whoever sits at it or has joined there with a phone, and so is a phone that is away.
 */
export function companyOf({ players, host, screens, held, phones, watching = [], gone = [], resting = [] }: Pick<LobbyView, 'players' | 'host' | 'screens' | 'held' | 'phones'> & Partial<Pick<LobbyView, 'watching' | 'gone' | 'resting'>>): Company {
  const phone = (id: string): string => `phone-${id}`, far = new Set(screens.filter((s) => s.far).map((s) => s.id));
  const placeAt = (screen: string | null | undefined): string => (screen && far.has(screen) ? screen : HOME);
  return {
    host,
    people: players.map((p) => ({ id: p.id, name: p.name, color: p.color, figure: p.look, here: p.here, ...(gone.includes(p.id) ? { gone: true } : {}), ...(resting.includes(p.id) ? { rests: true } : {}), ...(watching.includes(p.id) ? { watches: true } : {}), inputs: [
      ...(held[p.id] ?? []).map((h): Held => (h.with === 'keyboard' ? { with: 'keyboard', device: h.screen } : { with: 'controller', device: h.screen, pad: h.pad })),
      ...(p.id in phones ? [{ with: 'phone' as const, device: phone(p.id) }] : []),
    ] })),
    devices: [
      ...screens.map((s): Device => ({ id: s.id, place: placeAt(s.id), screen: true })),
      // With a controller at a screen, the phone is where the screen is
      ...players.filter((p) => p.id in phones).map((p): Device => ({ id: phone(p.id), place: !held[p.id]?.length && phones[p.id] === AWAY ? phone(p.id) : placeAt(held[p.id]?.[0]?.screen ?? phones[p.id]), screen: false })),
    ],
  };
}
export const phoneOf = (person: string): string => `phone-${person}`;
