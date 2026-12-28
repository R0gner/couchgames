/**
 * An evening in simulated time: the real rooms and the real sessions, only the lines between them are pretended. Everything comes
 * from one seed, so whatever happens once happens again.
 */
import type { Game, Out, Rules } from '../game';
import { Line, row } from '../line';
import type { Room } from '../room';
import { Rooms } from '../rooms';
import { Session, type DirectEvents, type DirectWire, type Wire, type WireEvents, type World as Outside } from '../session';

export const TURN = 10, STEP = 50;
const SYSTEM = 65_536;
export function chance(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

/** Counts what everybody has sent. Every message says which one it is. */
export class Counting implements Game {
  time = 0;
  places: number[] = [];
  /** By page */
  counts: Record<string, number> = {};
  faults: string[] = [];
  /** Ticks, set by a test */
  idle = 0;
  constructor(private readonly out: Out, private readonly broken: () => boolean = () => false, private readonly size = 0, private readonly spoiled: () => boolean = () => false) {}
  join(place: number, hello: unknown): boolean | string { if (hello === 'unwelcome') return 'not you'; this.places.push(place); return true; }
  here(place: number): void { this.out.send(place, `here ${this.time}`); }
  away(): void { /* it keeps its place */ }
  leave(place: number): void { this.places = this.places.filter((p) => p !== place); }
  message(place: number, data: string | Uint8Array, quick: boolean): void {
    if (quick) return;
    const [page = '', n] = String(data).split(':'), before = this.counts[page] ?? 0;
    // After a state that nobody could load some are lost, but none may come twice
    if (this.lossy ? Number(n) <= before : Number(n) !== before + 1) this.faults.push(`place ${place} page ${page}: ${n} after ${before}`);
    this.counts[page] = Number(n);
  }
  /** Set by a test that spoils states */
  lossy = false;
  tick(): void { this.time++; for (const p of this.places) this.out.send(p, String(this.time), true); }
  save(): Uint8Array {
    const { time, places, counts, faults, lossy, idle } = this, text = new TextEncoder().encode(this.spoiled() ? 'spoiled' : JSON.stringify({ time, places, counts, faults, lossy, idle })), out = new Uint8Array(Math.max(this.size, text.length + 1));
    out.set(text);
    return out;
  }
  load(state: Uint8Array): void {
    if (this.broken()) throw new Error('on purpose');
    Object.assign(this, JSON.parse(new TextDecoder().decode(state.subarray(0, state.indexOf(0)))));
  }
  /** Two seconds each */
  get quiet(): boolean { return this.quietAt(this.time); }
  quietAt(time: number): boolean { return time % 80 < 40; }
  get playing(): boolean { return this.places.length > 0; }
}
/** size: bytes that the state has at least */
export const rulesOf = (broken?: () => boolean, size = 0, spoiled?: () => boolean): Rules => ({ make: (out) => new Counting(out, broken, size, spoiled), step: STEP, places: 8 });

/** A device with a page on it, sometimes */
export class Device {
  session: Session | null = null;
  page = '';
  sent = 0;
  token = '';
  hidden = false;
  /** Its page cannot do anything with a state */
  unable = false;
  /** Nobody can do anything with the states of its page */
  spoils = false;
  /** The game does not want it */
  unwelcome = false;
  words: string | undefined = undefined;
  frozenUntil = 0;
  cutUntil = 0;
  /** One way to the server, in milliseconds */
  way: number;
  /** To the server, in bytes per millisecond: 125 is one Mbit/s. From it, five times as much. */
  upload = Infinity;
  /** Up to so many milliseconds more for each way to the server */
  jitter = 0;
  readonly random: () => number;
  /** Everything that was sent to the server */
  uploaded = 0;
  ended = '';
  gone = false;
  readonly inbox: (() => void)[] = [];
  constructor(readonly name: string, readonly inside: boolean, readonly score: number, way: number) { this.way = way; this.random = row(1 + Math.floor(way * 1000)); }
}
interface Pair { a: Device; b: Device; state: 'open' | 'silent' | 'closed'; way: number }

export class World {
  now = 0;
  rooms: Rooms;
  readonly devices: Device[] = [];
  readonly random: () => number;
  code = '';
  /** By the names of both */
  readonly pairs = new Map<string, Pair>();
  private readonly due = new Map<number, (() => void)[]>();
  private readonly hearts = new Set<() => void>();
  private pages = 0;
  private readonly calls = new Map<number, { from: Device; open(other: End): void }>();

  constructor(seed: number, private readonly numbers = {}, readonly size = 0) {
    this.random = chance(seed);
    this.rooms = this.server();
  }
  private server(): Rooms { return new Rooms(rulesOf(() => this.crash(), this.size), { build: 'x', random: this.random, numbers: this.numbers, digest: (token) => `of ${token}` }); }
  /** The server begins anew and knows nothing */
  restart(): void {
    for (const d of this.devices) this.dropLine(d);
    this.rooms = this.server();
    this.begunAt = this.now;
  }
  /** Every state ends the server */
  crashes = false;
  crashed = 0;
  private crash(): boolean { if (this.crashes) { this.crashed++; this.at(this.now, () => this.restart()); } return false; }
  /** When the server has begun */
  begunAt = 0;
  get room(): Room | undefined { return this.rooms.find(this.code); }

  at(time: number, what: () => void): void {
    const slot = Math.max(Math.ceil(time / TURN), this.now / TURN + 1), there = this.due.get(slot);
    if (there) there.push(what); else this.due.set(slot, [what]);
  }
  step(): void {
    this.now += TURN;
    const slot = this.now / TURN, now = this.due.get(slot) ?? [];
    this.due.delete(slot);
    for (const what of now) what();
    if (this.now % 2000 === 0) for (const heart of Array.from(this.hearts)) heart();
    for (const d of this.devices) {
      if (d.frozenUntil > this.now) continue;
      for (const what of d.inbox.splice(0)) what();
      if (!d.hidden || this.now % 1000 === 0) d.session?.turn();
      if (d.session) { d.token = d.session.token || d.token; if (d.session.code) this.code = d.session.code; }
    }
    this.rooms.turn(this.now);
  }
  run(ms: number, check: () => void = () => undefined): void { for (const end = this.now + ms; this.now < end;) { this.step(); check(); } }

  /** Something arrives at a device, or later if its page is busy. Not at all if there is another page by now. */
  private to(d: Device, page: string, what: () => void): void {
    const one = () => { if (d.page === page) what(); };
    if (d.frozenUntil > this.now || d.inbox.length) d.inbox.push(one); else one();
  }

  add(d: Device): Device { this.devices.push(d); this.open(d); return d; }
  open(d: Device): void {
    d.page = `p${++this.pages}`;
    d.sent = 0;
    d.ended = '';
    d.hidden = false;
    d.session = new Session(this.outside(d, d.page), {
      build: 'x', into: d.token ? { token: d.token } : this.code ? { code: this.code } : { create: true }, rules: rulesOf(() => d.unable, this.size, () => d.spoils), score: d.score, hello: d.unwelcome ? 'unwelcome' : undefined,
    }, { message: () => undefined, ended: (why, words) => { d.ended = why; d.words = words; } });
  }
  /** With a goodbye, or as if the plug was pulled */
  shut(d: Device, bye: boolean): void {
    if (bye) d.session?.bye();
    d.page = '';
    d.session = null;
    d.inbox.length = 0;
    for (const [, p] of this.pairsOf(d)) if (bye) this.closePair(p); else p.state = 'silent';
  }
  send(d: Device): void { if (d.session && d.session.status !== 'ended') d.session.send(`${d.page}:${++d.sent}`); }

  private outside(d: Device, page: string): Outside {
    return { now: () => this.now, server: (events) => this.serverLine(d, page, events), direct: d.score || d.inside ? (events, calls) => this.direct(d, page, events, calls) : null };
  }

  /** As with TCP: in order, and what is sent while nothing gets through arrives later */
  private serverLine(d: Device, page: string, events: WireEvents): Wire {
    const world = this;
    let up = true, cut = false, heard = this.now, busy = 0, busyBack = 0;
    const shape = { ping: 2 * d.way, jitter: d.jitter }, there = new Line(shape, d.random), here = new Line(shape, d.random);
    const arrives = (line: Line): number => line.arrival(Math.max(this.now, d.cutUntil));
    // The line is taken for as long as it needs for all the bytes before
    const through = (before: number, size: number, speed: number): number => Math.max(before, this.now, d.cutUntil) + size / speed;
    const closeHere = (): void => { if (cut) return; up = false; cut = true; this.hearts.delete(heart); this.at(this.now + d.way, () => { connection.closed(this.now); this.to(d, page, () => events.closed()); }); };
    // What the server has said before it closes still arrives
    const ends = (): void => { if (!up) return; up = false; this.hearts.delete(heart); this.at(Math.max(arrives(here), here.arrival(busyBack)), () => { if (cut) return; cut = true; connection.closed(this.now); this.to(d, page, () => events.closed()); }); };
    const { rooms } = this, connection = rooms.connect({
      send: (data) => { if (up) { busyBack = through(busyBack, data.length, d.upload * 5); this.at(Math.max(arrives(here), here.arrival(busyBack)), () => this.to(d, page, () => { if (!cut) events.message(data); })); } },
      close: ends, backlog: 0,
    }, '', this.now);
    // Whoever is not there any more is noticed after a while
    const heart = (): void => {
      if (d.page === page && d.cutUntil <= this.now && d.frozenUntil <= this.now) heard = this.now;
      if (this.now - heard > 20_000 || (d.page !== page && d.cutUntil <= this.now)) closeHere();
    };
    this.hearts.add(heart);
    this.wires.set(d, closeHere);
    this.at(arrives(there) + d.way, () => { if (up && this.rooms === rooms) this.to(d, page, () => events.open()); });
    return {
      send: (data) => { if (!up) return; d.uploaded += data.length; busy = through(busy, data.length, d.upload); this.at(Math.max(arrives(there), there.arrival(busy)), () => { if (!cut && this.rooms === rooms && !connection.message(data, this.now)) throw new Error(`${d.name} has been sent away`); }); },
      // Whatever was sent before still arrives
      close: () => { if (!up) return; up = false; this.hearts.delete(heart); this.at(Math.max(arrives(there), there.arrival(busy)), () => { if (!cut) { cut = true; connection.closed(this.now); } }); },
      // What the system has taken already is not seen
      get backlog() { return d.upload === Infinity ? 0 : Math.max(0, (busy - world.now) * d.upload - SYSTEM); },
    };
  }
  private readonly wires = new Map<Device, () => void>();
  /** The line to the server ends, and both sides notice */
  dropLine(d: Device): void { this.wires.get(d)?.(); }

  pairsOf(d: Device): [Device, Pair][] { return Array.from(this.pairs.values()).filter((p) => p.a === d || p.b === d).map((p) => [p.a === d ? p.b : p.a, p]); }
  closePair(p: Pair): void { p.state = 'closed'; this.closers.get(p)?.(); }
  private readonly closers = new Map<Pair, () => void>();

  private direct(d: Device, page: string, events: DirectEvents, calls: boolean): DirectWire {
    let other: End | null = null, open = false, over = false, last = 0;
    const me: End = {
      device: d,
      got: (data) => this.to(d, page, () => { if (open && !over) events.message(data); }),
      open: () => this.to(d, page, () => { if (!over) { open = true; events.open(); } }),
      closed: () => this.to(d, page, () => { if (!over) { over = true; events.closed(); } }),
    };
    const id = Math.floor(this.random() * 2 ** 31);
    if (calls) this.ends.set(id, me);
    if (calls) this.at(this.now + 1, () => this.to(d, page, () => {
      this.calls.set(id, { from: d, open: (o) => { other = o; } });
      events.signal({ type: 'offer', id });
    }));
    return {
      signal: (data) => {
        const { id: call } = data as { id: number }, from = this.calls.get(call);
        if (!from || calls) return;
        this.calls.delete(call);
        const caller = from.from;
        // From outside nothing gets through, and nobody is told so
        if (!caller.inside || !d.inside) return;
        const pair: Pair = { a: caller, b: d, state: 'open', way: TURN };
        this.pairs.set([caller.name, d.name].sort().join(), pair);
        from.open(me);
        const them = this.ends.get(call)!;
        other = them;
        this.closers.set(pair, () => { this.at(this.now + 1, () => { me.closed(); them.closed(); }); });
        this.at(this.now + 30, () => { me.open(); them.open(); });
        events.signal({ type: 'answer' });
      },
      send: (data, quick) => {
        const pair = other && this.pairs.get([d.name, other.device.name].sort().join());
        if (over || !other || !pair || pair.state !== 'open') return;
        const to = other, arrives = quick ? this.now + pair.way : last = Math.max(last, this.now + pair.way);
        this.at(arrives, () => { if (pair.state === 'open') to.got(data); });
      },
      close: () => { if (over) return; over = true; const to = other; if (to) this.at(this.now + 1, () => to.closed()); },
      get backlog() { return 0; },
    };
  }
  private readonly ends = new Map<number, End>();
}
interface End { device: Device; got(data: string | Uint8Array): void; open(): void; closed(): void }
