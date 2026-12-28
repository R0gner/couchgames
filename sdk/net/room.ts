/** One room on the server: the places, who computes, and the game as long as that is the server. No network and no clock in here. */
import { MOST_STATE, Puzzle, frame, pieces, read, retarget, unwrap, type By, type Bytes, type IceServer, type NetError, type ToDevice, type ToServer } from './frames';
import type { Data, Rules } from './game';
import { Hosting, NUMBERS, type About, type Action, type Happening, type Numbers } from './hosting';
import { Runner } from './runner';

/** A connection of a device to the server */
export interface Line { send(data: string | Bytes): void; close(): void; readonly backlog: number }

export interface RoomNumbers extends Numbers {
  /** A device that is gone keeps its place for so long */
  keep: number;
  /** A room in which nobody is waits for so long */
  empty: number;
  /** For so long nobody comes in while the page that computes is not heard */
  shut: number;
  /** The same if a page computes, which may go on without the server and come back with the game */
  away: number;
  /** Nobody has done anything for so long, see Game.idle: the room is closed */
  idle: number;
  /** So often a state is tried out, so that there is always one that can be loaded */
  proven: number;
  /** What a page says about somebody playing counts for so long after its last state */
  fresh: number;
  /** Nobody plays longer than this at a stretch: after it a room does not hold up a new version any more, whatever a page says */
  evening: number;
}
export const ROOM_NUMBERS: RoomNumbers = { ...NUMBERS, keep: 90_000, empty: 180_000, away: 3_600_000, shut: 5000, idle: 30 * 60_000, proven: 60_000, fresh: 30_000, evening: 4 * 3_600_000 };

/** Whoever has the token has the place. The digest only says whether it is the right one. */
export interface Key { token: string; digest: string }
interface Place extends Key { id: number; by: By; line: Line | null; goneAt: number; hello: unknown; /** The game knows it */ in: boolean; told: number }
/** Bytes that wait for a device: then it gets nothing quick any more */
const SLOW_LINE = 65_536;
const SAVED_MS = 250, MOST_SIGNAL = 16_384;
/** Bytes that wait between two who compute, of all devices. Whoever sends more has to come back and send it again. */
const MOST_HELD = 1_000_000;
/** So many new devices at once, and one more after so many milliseconds: everybody new brings the game back to the server */
const MOST_NEW = 16, NEW_MS = 5000;
/** A break of so long, and a new stretch begins */
const BREAK = 10 * 60_000;
/** A state that somebody brings along has to be here after so long */
const BRINGS = 30_000;
/** Above all numbers that anybody in the room before may have heard */
const LATER = 100;
const MOST_WHY = 100;
const NOWHERE = { send: (): void => undefined, backlog: (): number => 0 };

export class Room {
  private readonly hosting: Hosting;
  private readonly places = new Map<number, Place>();
  private count = 0;
  /** null while a page computes */
  private runner: Runner | null = null;
  /** Between two of them: the game stands still, and what arrives waits */
  private held: (() => void)[] | null = null;
  private heldBytes = 0;
  private news = MOST_NEW;
  private newsAt = 0;
  /** What everything goes on from if the page that computes is gone */
  private state: Bytes | null = null;
  private claims = false;
  private idles = 0;
  /** The last one that was loaded or made here, and when */
  private good: Bytes | null = null;
  private goodAt = 0;
  private stateAt = 0;
  /** This page brings the game along, until its state is here. change: the one of the state. */
  private brings: { id: number; change: number; until: number } | null = null;
  /** The stretch in which somebody plays */
  private since: number;
  private playedAt = -Infinity;
  private readonly puzzle: Puzzle;
  private savedAt = 0;
  private broken = false;
  emptyAt: number;
  readonly code: string;

  /** key: what the room is found by. shown: it is a code that people may read. */
  constructor(private readonly key: string, shown: boolean, private readonly rules: Rules, now: number, private readonly numbers: RoomNumbers = ROOM_NUMBERS, private readonly iceServers: readonly IceServer[] = []) {
    this.code = shown ? key : '';
    this.hosting = new Hosting(numbers);
    this.puzzle = new Puzzle(rules.state ?? MOST_STATE);
    this.since = this.emptyAt = now;
    this.runner = new Runner(rules, this.out);
  }

  private readonly out = {
    send: (id: number, data: Data, quick = false): void => {
      const line = this.places.get(id)?.line;
      if (line && !(quick && line.backlog > SLOW_LINE)) line.send(frame(this.hosting.change, 0, data, quick));
    },
    backlog: (id: number): number => this.places.get(id)?.line?.backlog ?? 0,
  };

  get connected(): boolean { return Array.from(this.places.values()).some((p) => p.line); }
  get dead(): boolean { return this.broken || !this.places.size; }
  /** Whoever computes now, 0 is the server, and the number of the change */
  get host(): number { return this.hosting.computes ?? 0; }
  get change(): number { return this.hosting.change; }
  get handover(): boolean { return this.hosting.handover; }
  /** A new version of the server would take the game away from somebody */
  playing(now: number): boolean {
    return !this.dead && now - this.since <= this.numbers.evening && this.plays(now);
  }
  private plays(now: number): boolean { return this.runner ? this.runner.game.playing : this.claims && now - this.stateAt < this.numbers.fresh; }
  /** Nobody has been here for so long that it makes room for others */
  mayGo(now: number): boolean { return !this.connected && now - this.emptyAt > this.numbers.empty; }
  /** Its connection counts */
  holds(id: number, line: Line): boolean { return !this.broken && this.places.get(id)?.line === line; }
  has(digest: string): boolean { return this.at(digest) !== undefined; }
  private at(digest: string): Place | undefined { return Array.from(this.places.values()).find((p) => p.digest === digest); }

  /** A new device. Returns its place, or why not. The game may still say no a moment later. */
  enter(line: Line, key: Key, by: By, hello: unknown, about: About, now: number): number | NetError {
    if (this.places.size >= this.rules.places) return 'full';
    if (this.brings || this.shut(now)) return 'away';
    this.news = Math.min(MOST_NEW, this.news + (now - this.newsAt) / NEW_MS);
    this.newsAt = now;
    if (this.news < 1) return 'busy';
    this.news--;
    const place: Place = { id: ++this.count, ...key, by, line, goneAt: 0, hello, in: false, told: 0 };
    this.places.set(place.id, place);
    this.on({ t: 'join', id: place.id, about }, now);
    this.let(place, now);
    return place.id;
  }
  private shut(now: number): boolean {
    if (!this.hosting.cutOff(now)) { this.shutAt = null; return false; }
    this.shutAt ??= now;
    return now - this.shutAt < this.numbers.shut;
  }
  private shutAt: number | null = null;

  /** The same device again, over a new line */
  back(line: Line, { token, digest }: Key, by: By, about: About, change: number, now: number): number | NetError {
    const place = this.at(digest);
    if (!place) return 'lost';
    if (this.brings) return 'away';
    // Of the same page, but over a line that it has given up already
    if (by.page && by.page === place.by.page && by.line < place.by.line) return 'moved';
    Object.assign(place, { token, by });
    const old = place.line;
    place.line = line;
    if (old) { tell(old, { t: 'error', code: 'moved' }); old.close(); this.on({ t: 'lost', id: place.id }, now); }
    this.greet(place);
    const before = this.change;
    this.on({ t: 'back', id: place.id, about, change }, now);
    // If somebody else computes since then, the game and everybody have been told so already
    if (this.change !== before || !place.in) return place.id;
    // Without a direct line it cannot play with the page that computes: it is told as soon as the server does. Not before, because
    // only the last state of the page says which of its messages are dealt with.
    if (this.host && change !== this.change) return place.id;
    this.tellChange(place);
    if (this.host === place.id) this.tellLeft();
    this.safely(() => this.runner?.game.here(place.id));
    return place.id;
  }
  /** A page has gone on after the room before this one was gone. Nobody computes until its state is here, then the server does. */
  bring(line: Line, key: Key, by: By, about: About, places: readonly [number, string][], change: number, now: number): number | NetError {
    const mine = places.find(([, digest]) => digest === key.digest);
    if (!mine) return 'lost';
    for (const [id, digest] of places) this.places.set(id, { id, token: '', digest, by: { page: '', line: 0 }, line: null, goneAt: now, hello: null, in: true, told: 0 });
    Object.assign(this.places.get(mine[0])!, { token: key.token, by, line });
    this.runner = null;
    this.brings = { id: mine[0], change, until: now + BRINGS };
    this.about = about;
    return mine[0];
  }
  private about: About | null = null;
  /** It is here. Checked like any other: if it cannot be loaded there is no room. */
  private brought(state: Bytes, now: number): void {
    const { id: mine, change } = this.brings!, about = this.about!;
    this.brings = this.about = null;
    try { this.runner = Runner.from(this.rules, this.out, state); } catch (e) { console.error('a state that was brought cannot be loaded', e); this.fail('lost'); return; }
    const { runner } = this, place = this.places.get(mine);
    if (!place || !runner.done.has(mine)) { this.fail('lost'); return; }
    this.state = this.good = state;
    this.goodAt = this.stateAt = now;
    this.hosting.goOnFrom(change + LATER);
    for (const id of Array.from(this.places.keys())) if (!runner.done.has(id)) this.places.delete(id);
    this.count = Math.max(...this.places.keys(), ...runner.done.keys());
    for (const id of this.places.keys()) this.on({ t: 'join', id, about: id === mine ? about : { score: 0, hidden: false, direct: true } }, now);
    for (const id of this.places.keys()) if (id !== mine) this.on({ t: 'lost', id }, now);
    this.greet(place);
    this.safely(() => this.everybody(runner, now));
  }
  /** The line has ended */
  lost(id: number, line: Line, now: number): void {
    const place = this.places.get(id);
    if (!place || place.line !== line) return;
    place.line = null;
    place.goneAt = now;
    if (!this.connected) this.emptyAt = now;
    if (this.runner && place.in) this.safely(() => this.runner!.game.away(id));
    this.on({ t: 'lost', id }, now);
  }

  /** Whatever a device sends. The line is asked for so that nothing old comes in. */
  receive(id: number, line: Line, data: ToServer | Uint8Array, now: number): void {
    const place = this.places.get(id);
    if (!place || place.line !== line || this.broken) return;
    this.on({ t: 'heard', id }, now);
    if (data instanceof Uint8Array) this.bytes(place, data, now); else this.message(place, data, now);
  }
  private bytes(place: Place, bytes: Uint8Array, now: number): void {
    const got = read(bytes), { brings } = this;
    if (brings) {
      if (got?.t !== 'state' || got.change !== brings.change || place.id !== brings.id) return;
      const state = this.puzzle.add(got);
      if (state) this.brought(state, now);
      return;
    }
    if (!got || got.change !== this.change) return;
    if (got.t === 'data') {
      if (!place.in) return;
      const deal = () => this.runner?.message(place.id, got.n, got.data, got.quick);
      if (this.held) {
        if (got.quick) return;
        this.heldBytes += bytes.length;
        // Left out it would be missing for ever: the device sends it again when it is back
        if (this.heldBytes > MOST_HELD) { place.line?.close(); this.lost(place.id, place.line!, now); return; }
        this.held.push(deal);
        return;
      }
      this.safely(deal);
      return;
    }
    if (got.t === 'relay') {
      if (!place.in || !this.host) return;
      const toId = place.id === this.host ? got.peer : (got.peer === this.host ? this.host : 0);
      const target = toId && toId !== place.id ? this.places.get(toId) : undefined;
      if (target?.in && target.line && !(got.quick && target.line.backlog > SLOW_LINE)) target.line.send(retarget(bytes, place.id));
      return;
    }
    if (place.id !== this.hosting.computes) return;
    const whole = this.puzzle.add(got), wrapped = whole && unwrap(whole);
    if (!wrapped || !whole) return;
    this.arrived = { bytes: whole, playing: wrapped.playing, idle: wrapped.idle };
    this.on({ t: 'state', id: place.id, change: got.change, last: got.last }, now);
    this.arrived = null;
    if (!this.runner) for (const p of this.places.values()) this.saved(p, wrapped.done.get(p.id) ?? 0, wrapped.time, p.id === place.id);
  }
  /** Until it is decided whether it counts */
  private arrived: { bytes: Bytes; playing: boolean; idle: number } | null = null;

  private message(place: Place, m: ToServer, now: number): void {
    const { id } = place;
    switch (m.t) {
      case 'ping':
        if (isMs(m.way)) this.on({ t: 'way', id, ms: m.way }, now);
        if (place.line) tell(place.line, this.host ? { t: 'pong', at: Number(m.at) || 0, host: this.hosting.wayOf(this.host) } : { t: 'pong', at: Number(m.at) || 0 });
        return;
      case 'hidden': case 'switch': this.on({ t: m.t, id, on: m.on === true }, now); return;
      case 'slow': this.on({ t: 'slow', id }, now); return;
      case 'line':
        // Of itself, or the page of a line that has ended
        if (m.of === id && (m.ms === null || isMs(m.ms))) { this.on({ t: 'line', id, to: Number(m.to), ms: m.ms }, now); return; }
        if (m.to === id && m.ms === null) this.on({ t: 'line', id: Number(m.of), to: id, ms: null }, now);
        return;
      case 'signal': {
        // Only between the page that is tried and the others
        const to = this.places.get(m.to), { trying } = this.hosting;
        if (!to?.line || trying === null || (to.id === trying) === (id === trying) || JSON.stringify(m.data ?? null).length > MOST_SIGNAL) return;
        tell(to.line, { t: 'signal', from: id, data: m.data });
        return;
      }
      case 'confirm': case 'refuse': this.on({ t: m.t, id, change: Number(m.change) }, now); return;
      case 'leave': this.leave(place, now); return;
      case 'bye': if (place.line) this.lost(id, place.line, now); return;
    }
  }
  private leave(place: Place, now: number): void {
    this.places.delete(place.id);
    if (!this.connected) this.emptyAt = now;
    if (this.runner && place.in) this.safely(() => this.runner!.leave(place.id));
    this.on({ t: 'leave', id: place.id }, now);
    this.tellLeft();
  }

  /** As often as the game has a step, or more often */
  turn(now: number): void {
    if (this.broken) return;
    if (this.brings) { if (!this.connected || now > this.brings.until) this.fail('lost'); return; }
    if (this.safely(() => this.plays(now))) {
      if (now - this.playedAt > BREAK) this.since = now;
      this.playedAt = now;
    }
    if (!this.connected) {
      // A page that computes goes on without the server
      if (now - this.emptyAt > (this.runner ? this.numbers.empty : this.numbers.away)) this.places.clear();
      this.runner?.rest();
      return;
    }
    // While a page computes, whoever has no line to the server may still play there
    if (this.runner) for (const p of Array.from(this.places.values())) if (!p.line && now - p.goneAt > this.numbers.keep) this.leave(p, now);
    if (this.runner && !this.held) this.safely(() => { this.runner!.turn(now); });
    if ((this.safely(() => this.runner?.idle) ?? this.idles) * this.rules.step > this.numbers.idle) { this.fail('idle'); return; }
    if (this.runner) this.on({ t: 'quiet', on: !!this.safely(() => this.runner!.game.quiet) }, now); else this.on({ t: 'time' }, now);
    if (!this.runner || now - this.savedAt < SAVED_MS) return;
    this.savedAt = now;
    for (const p of this.places.values()) this.saved(p, this.runner.done.get(p.id) ?? 0, this.runner.time, false);
  }
  /** The device may forget what it has sent up to here */
  private saved(p: Place, n: number, time: number, always: boolean): void {
    if (!p.line || (!always && n === p.told)) return;
    p.told = n;
    tell(p.line, { t: 'saved', n, time });
  }

  private on(what: Happening, now: number): void {
    this.actions.push(...this.hosting.on(what, now));
    if (this.acting) return; // in the order in which it was decided
    this.acting = true;
    for (let next = this.actions.shift(); next; next = this.actions.shift()) this.act(next, now);
    this.acting = false;
  }
  private readonly actions: Action[] = [];
  private acting = false;
  private act(action: Action, now: number): void {
    switch (action.do) {
      case 'try': for (const p of this.places.values()) if (p.line) tell(p.line, { t: 'try', host: action.host ?? 0 }); return;
      case 'give': {
        const line = this.places.get(action.to)?.line, state = this.safely(() => this.runner!.save());
        if (!state) return;
        this.state = this.good = state;
        this.goodAt = this.stateAt = now;
        this.held = [];
        this.heldBytes = 0;
        if (line) for (const piece of pieces(action.change, state, true)) line.send(piece);
        return;
      }
      case 'goOn': this.release(); return;
      case 'keep': if (this.arrived) {
        this.state = this.arrived.bytes;
        this.claims = this.arrived.playing;
        this.idles = this.arrived.idle;
        this.stateAt = now;
        if (now - this.goodAt >= this.numbers.proven) this.prove(now);
      } return;
      case 'ask': { const line = this.places.get(action.from)?.line; if (line) tell(line, { t: 'ask', change: this.change }); return; }
      case 'change': if (action.host === null) this.take(now); else this.give(); return;
    }
  }
  /** The server goes on itself, as if nothing had been */
  private release(): void {
    const held = this.held ?? [];
    this.held = null;
    this.runner?.rest();
    for (const deal of held) this.safely(deal);
  }
  /** A page computes from now on, with the state it was given */
  private give(): void {
    this.claims = this.runner?.game.playing ?? false;
    this.idles = this.runner?.idle ?? 0;
    this.runner = null;
    this.held = null; // they send it again, to the page
    for (const p of this.places.values()) this.tellChange(p);
    this.tellLeft();
    const line = this.places.get(this.host)?.line;
    if (line) tell(line, { t: 'places', room: this.key, places: Array.from(this.places.values(), ({ id, digest }) => [id, digest]) });
  }
  /** Now and then a state of a page is tried out, so that there is one to fall back to that is not too old */
  private prove(now: number): void {
    this.goodAt = now;
    try { Runner.from(this.rules, NOWHERE, this.state!); this.good = this.state; } catch (e) { console.error('a state of a page cannot be loaded', e); }
  }
  /**
   * The page that computes hears who has left. Not only at that moment: it may just have been given a state in which they still are,
   * or have had no line. To hear it twice does nothing.
   */
  private tellLeft(): void {
    const line = this.places.get(this.host)?.line, state = line && this.state && unwrap(this.state);
    if (state) for (const place of state.done.keys()) if (!this.places.has(place)) tell(line, { t: 'left', place });
  }
  /** The server computes from the state that counts */
  private take(now: number): void {
    this.puzzle.clear();
    this.shutAt = null;
    this.held = null;
    const runner = this.goesOn();
    if (!runner) return;
    this.runner = runner;
    this.safely(() => this.everybody(runner, now));
    for (const p of Array.from(this.places.values())) if (!p.in) this.let(p, now);
  }
  /** From the last state. If nothing can be done with it, from the last one that was fine: a bad one does not cost the room. */
  private goesOn(): Runner | undefined {
    try { return Runner.from(this.rules, this.out, this.state!); } catch (e) { console.error('the last state cannot be loaded', e); }
    const runner = this.safely(() => Runner.from(this.rules, this.out, this.good!));
    if (!runner) return undefined;
    this.state = this.good;
    // The devices have forgotten what they were told is dealt with. It is lost, and what comes after it counts.
    for (const p of this.places.values()) if (runner.done.has(p.id)) runner.done.set(p.id, Math.max(p.told, runner.done.get(p.id)!));
    return runner;
  }
  /** Told who computes now, and what the game says to them */
  private everybody(runner: Runner, now: number): void {
    // Somebody may have left since
    for (const id of Array.from(runner.done.keys())) if (!this.places.has(id)) runner.leave(id);
    for (const p of this.places.values()) {
      if (!p.in) continue;
      this.tellChange(p);
      if (p.line) runner.game.here(p.id); else { runner.game.away(p.id); p.goneAt = now; }
    }
  }
  /** Somebody new comes into the game, as soon as the server computes: nobody new has a direct line */
  private let(place: Place, now: number): void {
    const { runner } = this;
    if (!runner || place.in || !this.places.has(place.id)) return;
    const said = this.safely(() => runner.join(place.id, place.hello));
    place.hello = null;
    if (this.broken) return;
    if (said !== true) {
      if (place.line) { tell(place.line, typeof said === 'string' ? { t: 'error', code: 'refused', why: said.slice(0, MOST_WHY) } : { t: 'error', code: 'full' }); place.line.close(); }
      this.leave(place, now);
      return;
    }
    place.in = true;
    this.greet(place);
    this.tellChange(place);
    this.safely(() => runner.game.here(place.id));
  }
  private greet({ line, token, id }: Place): void {
    if (!line) return;
    tell(line, this.iceServers.length ? { t: 'welcome', code: this.code, token, place: id, iceServers: this.iceServers } : { t: 'welcome', code: this.code, token, place: id });
  }
  private tellChange(p: Place): void {
    if (!p.line) return;
    const done = this.runner?.done.get(p.id) ?? (this.state && unwrap(this.state)?.done.get(p.id)) ?? 0;
    p.told = done;
    tell(p.line, { t: 'change', change: this.change, host: this.host, done });
  }

  /** A game that fails costs only its own room */
  private safely<T>(what: () => T): T | undefined {
    if (this.broken) return undefined;
    try { return what(); } catch (e) {
      console.error('a room has failed', e);
      this.fail('broken');
      return undefined;
    }
  }
  /** Everybody has to go */
  fail(code: NetError): void {
    this.broken = true;
    for (const { line } of this.places.values()) if (line) { tell(line, { t: 'error', code }); line.close(); }
  }
}

export const tell = (line: Line, message: ToDevice): void => line.send(JSON.stringify(message));
const isMs = (v: unknown): v is number => typeof v === 'number' && v >= 0 && v < 60_000;
