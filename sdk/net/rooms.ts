/** All rooms of a server: codes, tokens, limits, and who is behind which connection. No network and no clock in here. */
import { MOST_AT_ONCE, parsed, type Into, type NetError, type ToServer } from './frames';
import type { Rules } from './game';
import type { About } from './hosting';
import { Owners, WrongCodes } from './limits';
import { ROOM_NUMBERS, Room, tell, type Line, type RoomNumbers } from './room';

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
  numbers?: Partial<RoomNumbers>;
}
/** One connection, from its first message to its end */
export interface Connection {
  /** false: it has said too much, or something that none of our pages says. It has to go. */
  message(data: string | Uint8Array, now: number): boolean;
  closed(now: number): void;
}

const MOST_ROOMS = 20;
/** Messages: so many at once, and so many in a millisecond over time. A page sends about 60 a second, a state comes in parts. */
const BURST = 1500, PER_MS = 0.4;
/** Bytes: a state three times a second, and a few of them at once */
const MOST_BYTES = 6_000_000, BYTES_PER_MS = 4000;
const MOST_HELLO = 8192, SCORE = 1000, NAME = { least: 16, most: 100 };

export class Rooms {
  private readonly rooms = new Map<string, Room>();
  private readonly owners = new Owners(this.rooms);
  private readonly wrong = new WrongCodes();
  private readonly numbers: RoomNumbers;
  private tidyAt = 0;

  constructor(private readonly rules: Rules, private readonly options: RoomsOptions) { this.numbers = { ...ROOM_NUMBERS, ...options.numbers }; }

  get size(): number { return this.rooms.size; }
  /** So many would lose something now */
  playing(now: number): number { return Array.from(this.rooms.values()).filter((r) => r.playing(now)).length; }
  /** For tests */
  find(code: string): Room | undefined { return this.rooms.get(code); }

  /** address: of the household, empty for whoever has no limits. See limits.ts */
  connect(line: Line, address: string, now: number): Connection {
    let at: { room: Room; id: number } | null = null, messages = BURST, bytes = MOST_BYTES, last = now;
    const enough = (size: number, t: number): boolean => {
      messages = Math.min(BURST, messages + (t - last) * PER_MS) - 1;
      bytes = Math.min(MOST_BYTES, bytes + (t - last) * BYTES_PER_MS) - size;
      last = t;
      return messages >= 0 && bytes >= 0;
    };
    const first = (m: ToServer, t: number): boolean => {
      if (m.t !== 'enter' && m.t !== 'back') return true;
      const found = this.into(m, line, address, t);
      if (typeof found === 'string') tell(line, { t: 'error', code: found }); else at = found;
      return true;
    };
    return {
      message: (data, t) => {
        if (data.length > MOST_AT_ONCE || !enough(data.length, t)) return false;
        const m = typeof data === 'string' ? parsed<ToServer>(data) : data;
        if (!m) return false;
        if (at) { at.room.receive(at.id, line, m, t); return true; }
        return m instanceof Uint8Array || first(m, t);
      },
      closed: (t) => { at?.room.lost(at.id, line, t); },
    };
  }

  private into(m: Extract<ToServer, { t: 'enter' | 'back' }>, line: Line, address: string, now: number): { room: Room; id: number } | NetError {
    if (m.build !== this.options.build) return 'version';
    const about = checked(m.about);
    if (m.t === 'back') {
      const token = String(m.token), room = Array.from(this.rooms.values()).find((r) => r.has(token));
      if (!room) return 'lost';
      const id = room.back(line, token, about, Number(m.change), now);
      return typeof id === 'string' ? id : { room, id };
    }
    if (JSON.stringify(m.hello ?? null).length > MOST_HELLO) return 'full';
    const room = this.room(m.into, address, now);
    if (typeof room === 'string') return room;
    const id = room.enter(line, this.token(), m.hello, about, now);
    return typeof id === 'string' ? id : { room, id };
  }
  private room(into: Into | undefined, address: string, now: number): Room | NetError {
    if (!into || typeof into !== 'object') return 'notFound';
    if ('create' in into) return this.open(this.code(), true, address, now);
    if ('name' in into) {
      const { name } = into;
      if (typeof name !== 'string' || name.length < NAME.least || name.length > NAME.most) return 'notFound';
      // No code has a space in it, so nobody can type one of these
      return this.rooms.get(`name ${name}`) ?? this.open(`name ${name}`, false, address, now);
    }
    if (this.wrong.tooMany(address, now)) return 'busy';
    const code = normalizeCode(String(into.code)), room = this.rooms.get(code);
    if (room) return room;
    this.wrong.add(address, code, now);
    return 'notFound';
  }
  private open(key: string, shown: boolean, address: string, now: number): Room | NetError {
    if (!this.owners.room(address) || this.rooms.size >= (this.options.most ?? MOST_ROOMS)) return 'busy';
    const room = new Room(shown ? key : '', this.rules, now, this.numbers);
    this.rooms.set(key, room);
    this.owners.add(address, room);
    return room;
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
  }
}

function checked(about: Partial<About> | undefined): About {
  const score = Number(about?.score);
  return { score: score > 0 ? Math.min(SCORE, score) : 0, hidden: about?.hidden === true, direct: about?.direct !== false };
}
