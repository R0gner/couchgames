/** What the session knows, in the words of the library, and what the library wants, as messages to the server. */
import { useMemo } from 'preact/hooks';
import type { ClientMessage, LobbyView } from '../../frame/protocol';
import { list } from '../list';
import type { Company, Device, LibraryGame, State, Want } from './library/data';

const pictures = import.meta.glob<string>('./library/pictures/*.svg', { query: '?url', import: 'default', eager: true });
const COLORS: Readonly<Record<string, string>> = { guess: '#ff9d84', bluff: '#9fd8c0', painter: '#f4b6c8', rotbox: '#2f3441' };
export const library: readonly LibraryGame[] = list.map(({ description, link }) => {
  const picture = pictures[`./library/pictures/${description.id}.svg`]!;
  return { description, icon: picture, picture, color: COLORS[description.id] ?? '#fff', link };
});
export const gameOf = (id: string): LibraryGame | undefined => library.find((g) => g.description.id === id);

/** The picture that all look at, and the one that somebody far away has for themselves. Nobody sits at that one: it is not known who has it. */
export const TV = 'tv', FAR = 'far';
const HOME = 'home';

export function companyOf({ players, host, watched }: Pick<LobbyView, 'players' | 'host' | 'watched'>): Company {
  const phone = (id: string): string => `phone-${id}`;
  return {
    host,
    people: players.map((p) => ({ id: p.id, name: p.name, color: p.color, figure: p.look, here: p.here, inputs: [{ with: 'phone', device: phone(p.id) }] })),
    devices: [
      ...(watched ? [{ id: TV, place: HOME, screen: true }] : []), { id: FAR, place: FAR, screen: true },
      ...players.map((p): Device => ({ id: phone(p.id), place: HOME, screen: false })),
    ],
  };
}

export const address = (): string => `${location.host}${location.pathname}`.replace(/\/$/, '');
export const joinLink = (code: string): string => `${location.origin}${location.pathname}#${code}`;

const NONE = {};
export function useLibrary(session: LobbyView): State {
  const { players, host, watched, focus, last, back, wishes, code } = session;
  // The server sends everything anew after every change, but most of it stays the same
  const who = JSON.stringify([players, host, watched]);
  const company = useMemo(() => companyOf({ players, host, watched }), [who]);
  return { games: library, company, focus, last, back, wishes, modes: NONE, phonePads: false, takesPads: false, code, address: address(), link: joinLink(code) };
}

/** null: nothing for the server */
export function messageOf(want: Want): ClientMessage | null {
  switch (want.t) {
    case 'focus': return { t: 'focus', game: want.game };
    case 'start': return { t: 'start', game: want.game };
    // Only the phone of a person wishes, so it is always theirs
    case 'wish': return { t: 'wish', game: want.game };
    case 'host': return { t: 'host', person: want.person };
    default: return null;
  }
}
