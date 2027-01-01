/** What the session knows, in the words of the library, and what the library wants, as messages to the server. */
import { useMemo } from 'preact/hooks';
import type { ClientMessage, LobbyView, Personal } from '../../frame/protocol';
import { AWAY, companyOf } from '../company';
import { RULES } from '../fits';
import { list } from '../list';
import type { LibraryGame, State, Want } from './library/data';

const pictures = import.meta.glob<string>('./library/pictures/*.svg', { query: '?url', import: 'default', eager: true });
/**
 * A game from another address brings its icon, a square one. It is somebody else's file, so it gets no address here where it could be
 * opened as a page: it is a part of the script, and as a picture nothing in it runs.
 */
const icons = import.meta.glob<string>('../others/*.{svg,png}', { query: '?inline', import: 'default', eager: true });
const iconOf = (id: string): string => Object.entries(icons).find(([file]) => file.replace(/^.*\/|\.\w+$/g, '') === id)?.[1] ?? '';
const COLORS: Readonly<Record<string, string>> = { guess: '#ff9d84', bluff: '#9fd8c0', painter: '#f4b6c8', recall: '#a9d6f5', rotbox: '#2f3441', morituri: '#2a1a13', sidera: '#1a3157' };
export const library: readonly LibraryGame[] = list.map(({ description, link }) => {
  const picture = pictures[`./library/pictures/${description.id}.svg`];
  return { description, icon: picture ?? iconOf(description.id), picture, color: COLORS[description.id] ?? '#cdb9ea', link };
});
export const gameOf = (id: string): LibraryGame | undefined => library.find((g) => g.description.id === id);

export const address = (): string => `${location.host}${location.pathname}`.replace(/\/$/, '');
/** at: a screen that somebody far away has for themselves. Whoever scans its code is there as well. */
export const joinLink = (code: string, at?: string): string => `${location.origin}${location.pathname}#${code}${at ? `.${at}` : ''}`;

/** Whether they have a controller or the keyboard of this screen in their hands. pad: this controller. */
export const hasHere = ({ held, screen }: LobbyView, person: string, what: 'controller' | 'keyboard', pad?: number): boolean => !!held[person]?.some((h) => h.screen === screen && h.with === what && (pad === undefined || (h.with === 'controller' && h.pad === pad)));
/** Whose browser this is: of the owner of the phone, and on a screen of whoever has the keyboard. As long as it belongs to nobody it does what the host does, so it is theirs if they sit here without a phone. */
export function ownerOf(session: LobbyView): string | undefined {
  const { you, host, held, phones } = session;
  return you ?? Object.keys(held).find((id) => hasHere(session, id, 'keyboard')) ?? (host && !(host in phones) && hasHere(session, host, 'controller') ? host : undefined);
}

export const isFar = ({ screens, screen }: LobbyView): boolean => screens.some((s) => s.id === screen && s.far);

export function useLibrary(session: LobbyView): State {
  const { players, host, screens, held, phones, watching, gone, resting, focus, last, wishes, modes, code, screen } = session;
  // The server sends everything anew after every change, but most of it stays the same
  const who = JSON.stringify([players, host, screens, held, phones, watching, gone, resting]);
  const company = useMemo(() => companyOf(session), [who]);
  return { games: library, company, focus, last, wishes, modes, phonePads: RULES.phonePads, code, address: address(), link: joinLink(code, isFar(session) ? screen! : undefined), awayLink: joinLink(code, AWAY) };
}

/** null: nothing for the server. from: a screen speaks for whoever sits at it, a phone only for its owner. */
export function messageOf(want: Want, from: 'screen' | 'phone'): ClientMessage | null {
  const own = (person: string, say: Personal): ClientMessage => (from === 'screen' ? { t: 'for', person, say } : say);
  switch (want.t) {
    case 'focus': return { t: 'focus', game: want.game };
    case 'start': return { t: 'start', game: want.game };
    case 'mode': return { t: 'mode', game: want.game, mode: want.mode };
    case 'host': return { t: 'host', person: want.person };
    case 'free': return { t: 'free', person: want.person };
    case 'resting': return { t: 'resting', person: want.person, on: want.on };
    case 'rest': return own(want.person, { t: 'rest', on: want.on });
    case 'join': return want.with === 'keyboard' ? { t: 'sit', with: 'keyboard' } : { t: 'sit', with: 'controller', pad: want.pad };
    case 'wish': return own(want.person, { t: 'wish', game: want.game });
    case 'look': return own(want.person, { t: 'look', look: want.figure });
    case 'name': return own(want.person, { t: 'name', name: want.name });
    case 'leave': return own(want.person, { t: 'leave' });
    case 'myself': return null;
  }
}
