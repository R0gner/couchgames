/** All rooms of a server: codes, tokens, limits, and who is behind which connection. No network and no clock in here. */
import { MOST_AT_ONCE, MOST_STATE, parsed, type By, type IceServer, type Into, type NetError, type ToServer } from './frames';
import type { Rules } from './game';
import type { About } from './hosting';
import { Owners, WrongCodes } from './limits';
import { ROOM_NUMBERS, Room, tell, type Key, type Line, type RoomNumbers } from './room';

/** No letters that look like others */
export const CODE_ALPHABET = 'ABCDEFGHJKLMNPRSTUVWXYZ', CODE_LENGTH = 4;
export const normalizeCode = (s: string): string => Array.from(s.toUpperCase()).filter((c) => CODE_ALPHABET.includes(c)).join('').slice(0, CODE_LENGTH);

export interface RoomsOptions {
  /** Pages of another build are sent away: a state only fits to the same rules */
  build: string;
  /** Rooms at the same time */
  most?: number;
  /** 0 up to below 1, so that nobody can guess what comes next */
  random(): number;
  /** Of a token, so that nobody can work the token out of it. serve() brings one. */
  digest?(token: string): string;
  numbers?: Partial<RoomNumbers>;
  /** Optional ICE servers (e.g. a self-hosted STUN server) advertised to joining clients */
  iceServers?: readonly IceServer[];
}
/** One connection, from its first message to its end */
export interface Connection {
  /** false: it has said too much, or something that none of our pages says. It has to go. */
  message(data: string | Uint8Array, now: number): boolean;
  closed(now: number): void;
  /** It has a place in a room */
  readonly inside: boolean;
}

const MOST_ROOMS = 20;
/** Messages: so many at once, and so many in a millisecond over time. A page sends about 60 a second, a state comes in parts. */
const BURST = 1500, PER_MS = 0.4;
/** Bytes over time: of the page that computes, with a state three times a second, and of all others */
const STATES_PER_MS = 4000, BYTES_PER_MS = 100;
/** What a page needs to find another one. Of more than that nothing is passed on. */
const SIGNALS = 300, SIGNALS_PER_MS = 0.01;
/** Rooms that one address opens at once, and one more after so many milliseconds */
const MOST_OPENED = 20, OPENED_MS = 5000;
/** No code has a space in it */
const NAMED = 'name ';
const MOST_DIGEST = 100, MOST_CHANGE = 2 ** 31;
const MOST_HELLO = 8192, SCORE = 1000, NAME = { least: 16, most: 100 };

export class Rooms {
  private readonly rooms = new Map<string, Room>();
  private readonly owners = new Owners(this.rooms);
  private readonly wrong = new WrongCodes();
  private readonly numbers: RoomNumbers;
  /** By address: how many rooms it may still open */
  private readonly opened = new Map<string, { left: number; at: number }>();
  private tidyAt = 0;

  constructor(private readonly rules: Rules, private readonly options: RoomsOptions) { this.numbers = { ...ROOM_NUMBERS, ...options.numbers }; }

  get size(): number { return this.rooms.size; }
  /** So many would lose something now */
  playing(now: number): number { return Array.from(this.rooms.values()).filter((r) => r.playing(now)).length; }
  /** So many are computed by the page of somebody */
  get hosted(): number { return Array.from(this.rooms.values()).filter((r) => r.host).length; }
  /** For tests */
  find(code: string): Room | undefined { return this.rooms.get(code); }

  /** address: of the household, empty for whoever has no limits. See limits.ts */
  connect(line: Line, address: string, now: number): Connection {
    const most = 1.5 * (this.rules.state ?? MOST_STATE);
    let at: { room: Room; id: number } | null = null, messages = BURST, bytes = most, signals = SIGNALS, last = now;
    const enough = (size: number, t: number): boolean => {
      messages = Math.min(BURST, messages + (t - last) * PER_MS) - 1;
      bytes = Math.min(most, bytes + (t - last) * (at && at.room.host === at.id ? STATES_PER_MS : BYTES_PER_MS)) - size;
      signals = Math.min(SIGNALS, signals + (t - last) * SIGNALS_PER_MS);
      last = t;
      return messages >= 0 && bytes >= 0;
    };
    const first = (m: ToServer, t: number): boolean => {
      if (m.t !== 'enter' && m.t !== 'back' && m.t !== 'bring') return true;
      const found = this.into(m, line, address, t);
      if (typeof found === 'string') tell(line, { t: 'error', code: found }); else at = found;
      return true;
    };
    return {
      message: (data, t) => {
        if (data.length > MOST_AT_ONCE || !enough(data.length, t)) return false;
        const m = typeof data === 'string' ? parsed<ToServer>(data) : data;
        if (!m) return false;
        if (at && !(m instanceof Uint8Array) && m.t === 'signal' && --signals < 0) return true;
        if (at) { at.room.receive(at.id, line, m, t); return true; }
        return m instanceof Uint8Array || first(m, t);
      },
      get inside() { return !!at?.room.holds(at.id, line); },
      closed: (t) => { at?.room.lost(at.id, line, t); },
    };
  }

  private into(m: Extract<ToServer, { t: 'enter' | 'back' | 'bring' }>, line: Line, address: string, now: number): { room: Room; id: number } | NetError {
    if (m.build !== this.options.build) return 'version';
    const about = checked(m.about);
    const by = byOf(m.by);
    if (m.t === 'bring') return this.bring(m, by, line, about, address, now);
    if (m.t === 'back') {
      const key = this.keyOf(String(m.token)), room = Array.from(this.rooms.values()).find((r) => r.has(key.digest));
      if (!room) return 'lost';
      const id = room.back(line, key, by, about, Number(m.change), now);
      return typeof id === 'string' ? id : { room, id };
    }
    if (JSON.stringify(m.hello ?? null).length > MOST_HELLO) return 'full';
    const room = this.room(m.into, address, now);
    if (typeof room === 'string') return room;
    const id = room.enter(line, this.keyOf(this.token()), by, m.hello, about, now);
    return typeof id === 'string' ? id : { room, id };
  }
  private keyOf(token: string): Key { return { token, digest: this.options.digest?.(token) ?? token }; }
  /** A page brings the game of a room that is not there any more. It is opened again under the same code, with the same places. */
  private bring(m: Extract<ToServer, { t: 'bring' }>, by: By, line: Line, about: About, address: string, now: number): { room: Room; id: number } | NetError {
    const { room: key, places, change } = m;
    if (!isKey(key) || this.rooms.has(key) || !arePlaces(places, this.rules.places) || !(Number.isInteger(change) && change > 0 && change < MOST_CHANGE)) return 'lost';
    if (this.wrong.tooMany(address, now)) return 'busy';
    const shown = !key.startsWith(NAMED);
    if (shown) this.wrong.add(address, key, now);
    const room = this.open(key, shown, address, now);
    if (typeof room === 'string') return room;
    const id = room.bring(line, this.keyOf(String(m.token)), by, about, places, change, now);
    return typeof id === 'string' ? id : { room, id };
  }
  private room(into: Into | undefined, address: string, now: number): Room | NetError {
    if (!into || typeof into !== 'object') return 'notFound';
    if ('create' in into) return this.open(this.code(), true, address, now);
    if ('name' in into) {
      const { name } = into;
      if (typeof name !== 'string' || name.length < NAME.least || name.length > NAME.most) return 'notFound';
      // No code has a space in it, so nobody can type one of these
      return this.rooms.get(NAMED + name) ?? this.open(NAMED + name, false, address, now);
    }
    if (this.wrong.tooMany(address, now)) return 'busy';
    const code = normalizeCode(String(into.code)), room = this.rooms.get(code);
    if (room) return room;
    this.wrong.add(address, code, now);
    return into.again === true && code.length === CODE_LENGTH ? this.open(code, true, address, now) : 'notFound';
  }
  private open(key: string, shown: boolean, address: string, now: number): Room | NetError {
    if (!this.mayOpen(address, now) || !this.owners.room(address) || !this.space(now)) return 'busy';
    const room = new Room(key, shown, this.rules, now, this.numbers, this.options.iceServers);
    this.rooms.set(key, room);
    this.owners.add(address, room);
    return room;
  }
  /** If all are taken, the one makes room that has waited the longest for a page to come back */
  private space(now: number): boolean {
    if (this.rooms.size < (this.options.most ?? MOST_ROOMS)) return true;
    const [oldest] = Array.from(this.rooms).filter(([, r]) => r.mayGo(now)).sort(([, a], [, b]) => a.emptyAt - b.emptyAt);
    return !!oldest && this.rooms.delete(oldest[0]);
  }
  private mayOpen(address: string, now: number): boolean {
    if (!address) return true;
    const { left, at } = this.opened.get(address) ?? { left: MOST_OPENED, at: now }, may = Math.min(MOST_OPENED, left + (now - at) / OPENED_MS);
    if (may < 1) return false;
    this.opened.set(address, { left: may - 1, at: now });
    return true;
  }
  private code(): string {
    for (;;) {
      const code = Array.from({ length: CODE_LENGTH }, () => CODE_ALPHABET[Math.floor(this.options.random() * CODE_ALPHABET.length)]).join('');
      if (!this.rooms.has(code)) return code;
    }
  }
  private token(): string { return Array.from({ length: 32 }, () => Math.floor(this.options.random() * 16).toString(16)).join(''); }

  /** All the time, at least as often as the game has a step */
  turn(now: number): void {
    for (const [key, room] of this.rooms) {
      room.turn(now);
      if (room.dead) this.rooms.delete(key);
    }
    if (now - this.tidyAt < 10_000) return;
    this.tidyAt = now;
    this.wrong.tidy(now);
    for (const [address, { at }] of this.opened) if (now - at > MOST_OPENED * OPENED_MS) this.opened.delete(address);
  }
}

function checked(about: Partial<About> | undefined): About {
  const score = Number(about?.score);
  return { score: score > 0 ? Math.min(SCORE, score) : 0, hidden: about?.hidden === true, direct: about?.direct !== false };
}
function isKey(key: unknown): key is string {
  if (typeof key !== 'string') return false;
  if (!key.startsWith(NAMED)) return key.length === CODE_LENGTH && normalizeCode(key) === key;
  const { length } = key.slice(NAMED.length);
  return length >= NAME.least && length <= NAME.most;
}
function arePlaces(places: unknown, most: number): places is [number, string][] {
  if (!Array.isArray(places) || places.length > most) return false;
  const fine = places.every((p) => Array.isArray(p) && p.length === 2 && Number.isInteger(p[0]) && p[0] > 0 && p[0] < MOST_CHANGE && typeof p[1] === 'string' && p[1].length > 0 && p[1].length <= MOST_DIGEST);
  return fine && [0, 1].every((i) => new Set(places.map((p: unknown[]) => p[i])).size === places.length);
}
const byOf = (by: Partial<By> | undefined): By => ({ page: typeof by?.page === 'string' ? by.page.slice(0, 20) : '', line: Number(by?.line) || 0 });
