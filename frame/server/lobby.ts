/** The server of the lobby, at /ws: sessions with a code of four letters. Until the games have moved (#26) it plays them as well. */
import { randomBytes, randomInt } from 'node:crypto';
import { Keeper } from '../../server/keep';
import { Owners, WrongCodes } from '../../server/limits';
import type { House, Line, Link, Part } from '../../server/part';
import type { Description } from '../../sdk/contract';
import type { Games } from '../../sdk/rounds/play';
import { CODE_ALPHABET, CODE_LENGTH, SPEAKS, normalizeCode, type ClientMessage, type ErrorCode, type ServerMessage } from '../protocol';
import { Session, sessionsOf, type Member } from './session';

/** frames: the games that are played in a frame, by id. all: every game that stands in the library. */
export function lobbyPart(games: Games, frames: readonly string[], all: readonly Description[], house: House): Part {
  const keeper = new Keeper(sessionsOf(games, frames, all), house.folder, house.rules), sessions = keeper.load(house.now(), house.random);
  const owners = new Owners(sessions), wrong = new WrongCodes();

  function newCode(): string {
    for (;;) {
      const code = Array.from({ length: CODE_LENGTH }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('');
      // /#test is the page to try things out
      if (!sessions.has(code) && code !== 'TEST') return code;
    }
  }

  const newToken = (): string => randomBytes(16).toString('hex');
  /** In a new session there is always room */
  const seated = (m: Member | 'full'): Member | null => (m === 'full' ? null : m);

  function connect(link: Link, close: () => void, address = ''): Line {
    let session: Session | null = null, member: Member | null = null, misses = 0;
    const fail = (code: ErrorCode) => link.send(JSON.stringify({ t: 'error', code, build: house.build }));

    const enter = (msg: ClientMessage, now: number): void => {
      if (!('build' in msg)) return;
      if (msg.build !== house.build) {
        if (msg.speaks !== SPEAKS) { fail('version'); return; }
        link.send(JSON.stringify({ t: 'newer', build: house.build } satisfies ServerMessage));
      }
      switch (msg.t) {
        case 'create': {
          if (!owners.room(address) || sessions.size >= house.most) { fail('busy'); return; }
          const code = newCode();
          session = new Session(code, games, now, house.random, frames, all);
          if (msg.old === true) session.inTheOldWay();
          sessions.set(code, session);
          owners.add(address, session);
          session.speak(msg.language);
          if (msg.name) member = seated(session.join(link, msg.name, newToken(), now, msg.look, msg.language)); else session.watch(link, now, false, msg.screen, undefined, undefined, msg.page);
          return;
        }
        case 'resume': {
          for (const s of sessions.values()) { member = s.resume(link, String(msg.token), now); if (member) { session = s; return; } }
          fail(Array.from(sessions.values()).some((s) => s.wasRemoved(String(msg.token))) ? 'removed' : 'lost');
          return;
        }
        default: {
          if (wrong.tooMany(address, now)) { fail('busy'); return; }
          const code = normalizeCode(String(msg.code)), target = sessions.get(code);
          if (!target) { wrong.add(address, code, now); fail('notFound'); if (++misses > 15) close(); return; } // makes guessing codes pointless
          if (msg.t === 'who') { link.send(JSON.stringify({ t: 'who', people: target.phoneless(msg.at).map(({ id, name, color, look, named }) => ({ id, name, color, look, named })), screen: target.lookedAt } satisfies ServerMessage)); return; }
          if (msg.t === 'watch') { session = target; target.watch(link, now, msg.far === true, msg.screen, msg.name, msg.look, msg.page); return; }
          const joined = target.join(link, msg.name, newToken(), now, msg.look, msg.language, msg.seat, msg.at);
          if (joined === 'full') { fail('full'); return; }
          session = target;
          member = joined;
        }
      }
    };

    return {
      message(message) {
        const msg = message as ClientMessage;
        if (!session) { enter(msg, house.now()); return; }
        if (msg.t === 'pad' || msg.t === 'wire') { if (!member || member.link === link) session.relay(member ?? link, msg); return; }
        if (msg.t === 'result') { session.result(link, msg.visit, msg.result); return; }
        if (!member) { session.onScreen(link, msg, house.now()); return; }
        if (member.link !== link) return; // late mail from before a reconnect
        session.message(member, msg, house.now());
        if (msg.t === 'leave') { session = null; member = null; }
      },
      closed() { session?.disconnect(link, house.now()); },
    };
  }

  return {
    connect,
    tick() {
      const now = house.now();
      wrong.tidy(now);
      for (const [code, session] of sessions) {
        try { session.tick(now); } catch (e) { console.error('a session failed', e); }
        if (session.dead) sessions.delete(code);
      }
    },
    save: (stopping) => keeper.save(sessions, stopping),
    get playing() { return Array.from(sessions.values()).filter((s) => s.playing).length; },
    get size() { return sessions.size; },
  };
}
