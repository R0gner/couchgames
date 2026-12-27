/** The server for games in rounds, at /ws?rounds. A room for every visit, opened by the first page that brings it. */
import { Keeper } from '../../server/keep';
import { Owners } from '../../server/limits';
import type { House, Line, Link, Part } from '../../server/part';
import type { Language } from '../../frame/content';
import { isLanguage } from '../../frame/texts/language';
import { CONTRACT, fromLobby, type Start } from '../contract';
import type { FromPage, RoundsError, ToPage } from './protocol';
import { Room, roomsOf, type AllRounds } from './room';

const languageOf = (wanted: string): Language => isLanguage(wanted) ? wanted : 'en';
/** Goes through the same check as in the page: nothing here comes from the lobby itself */
const checked = (message: unknown) => (message && typeof message === 'object' ? fromLobby({ ...message, couchgames: CONTRACT }) : null);

export function roundsPart(all: AllRounds, house: House): Part {
  const keeper = new Keeper(roomsOf(all), house.folder, house.rules), rooms = keeper.load(house.now(), house.random), owners = new Owners(rooms);

  /** The room of this visit, a new one if there is none yet */
  function roomFor(start: Start, game: string, address: string): Room | RoundsError {
    const there = rooms.get(start.visit);
    if (there) return there.game === game ? there : 'refused';
    if (!owners.room(address) || rooms.size >= house.most) return 'busy';
    const room = new Room(start.visit, all[game]!, languageOf(start.shared), house.now(), house.random);
    rooms.set(start.visit, room);
    owners.add(address, room);
    return room;
  }

  function connect(link: Link, close: () => void, address = ''): Line {
    let room: Room | null = null;
    const fail = (code: RoundsError): void => { link.send(JSON.stringify({ t: 'error', code, build: house.build } satisfies ToPage)); close(); };
    const enter = (m: Extract<FromPage, { t: 'enter' }>): void => {
      if (m.build !== house.build) { fail('version'); return; }
      const start = checked(m.start);
      if (start?.t !== 'start' || typeof m.game !== 'string' || !Object.prototype.hasOwnProperty.call(all, m.game)) { fail('refused'); return; }
      const found = roomFor(start, m.game, address);
      if (typeof found === 'string') { fail(found); return; }
      const no = found.enter(link, start, m.seen, house.now());
      if (no) { fail(no); return; }
      room = found;
    };
    return {
      message(message) {
        const m = message as FromPage;
        if (m.t === 'enter') { if (!room) enter(m); return; }
        if (!room) return;
        if (m.t !== 'group') { room.message(link, m, house.now()); return; }
        const news = checked(m);
        if (news?.t === 'group') room.message(link, news, house.now());
      },
      closed() { room?.disconnect(link, house.now()); },
    };
  }

  return {
    connect,
    tick() {
      const now = house.now();
      for (const [visit, room] of rooms) {
        try { room.tick(now); } catch (e) { console.error('a room failed', e); }
        if (room.dead) rooms.delete(visit);
      }
    },
    save: (stopping) => keeper.save(rooms, stopping),
    get playing() { return Array.from(rooms.values()).filter((r) => r.playing).length; },
    get size() { return rooms.size; },
  };
}
