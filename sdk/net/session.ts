/**
 * The side of a device: one object for the game, whoever computes. It keeps the line to the server, the direct lines, and the game
 * itself while this page computes. No browser and no clock in here, both come in through World.
 */
import { MOST_STATE, Puzzle, asLast, frame, parsed, pieces, read, relay, unwrap, type By, type Bytes, type Direct as Said, type IceServer, type Into, type NetError, type ToDevice, type ToServer } from './frames';
import type { Data, Rules } from './game';
import type { About } from './hosting';
import { Runner } from './runner';

export interface Wire { send(data: string | Bytes): void; close(): void; readonly backlog: number }
export interface WireEvents { open(): void; message(data: string | Uint8Array): void; closed(): void }
/** A line to another page. What it needs to say to find it goes over the server. */
export interface DirectWire {
  send(data: string | Bytes, quick: boolean): void;
  signal(data: unknown): void;
  close(): void;
  readonly backlog: number;
}
export interface DirectEvents extends WireEvents { signal(data: unknown): void }
export interface World {
  now(): number;
  server(events: WireEvents): Wire;
  /** null: this device cannot. calls: it is the one that begins. */
  direct: ((events: DirectEvents, calls: boolean, iceServers?: readonly IceServer[]) => DirectWire) | null;
}

export interface SessionOptions {
  build: string;
  /** Where to: into a room, or back to the place that a page before this one had */
  into: Into | { token: string };
  /** What the game wants to know about this device when it comes in, see Game.join */
  hello?: unknown;
  /** The game itself, so that this page can compute it. Without it only others do. */
  rules?: Rules;
  /** How well this device could compute for others, 0: not at all */
  score?: number;
  /** The switch in the menu, on if it is not said */
  direct?: boolean;
  /** Optional ICE servers (e.g. a self-hosted STUN server) for direct lines across subnets or routers. */
  iceServers?: readonly IceServer[];
}
export interface SessionEvents {
  /** From whoever computes. Not everything that is quick arrives. */
  message(data: Data, quick: boolean): void;
  /** Something about the session itself: status, computes, reachable, code */
  changed?(): void;
  /** Somebody else computes: whatever was known is said again by the game, so what is there can be thrown away or go on */
  anew?(): void;
  /** It is over for this page. words: what the game has said, if it is 'refused'. */
  ended?(why: NetError, words?: string): void;
}
/** connecting: not in a room yet. away: whoever computes cannot be reached, it is being tried. */
export type Status = 'connecting' | 'on' | 'away' | 'ended';

const PING = 500, DIRECT_PING = 400, REPORT = 1000;
/** Pings without an answer, then a direct line is broken */
const UNANSWERED = 3;
/** The page that computes has not heard anything directly for so long */
const DEAF = 3000;
const CONNECT = 5000, SILENT = 4000, RETRY = 500, LONGEST_RETRY = 4000;
/** So often the state goes to the server, with others and alone */
const STATE = 300, STATE_ALONE = 2000, STATE_MARGIN = 50;
/** A page never computes further than this beyond what the server has, as long as others can reach the server and it cannot */
const AHEAD = 500;
/** So long after the last word from the server a device still says that it can be reached */
const REACHED = 900;
/** Milliseconds lost within the last SLOW_WITHIN: this device cannot keep up */
const SLOW = 1500, SLOW_WITHIN = 10_000;
/** So long may a state need until the server has it: the next one has to be there before the page is AHEAD of this one. So often in a row it may be longer. */
const MOST_TOOK = 230, MOST_LONG = 3;
/** Alone the way to the server is at most this part of the time taken by states */
const SHARE_ALONE = 4;
/** The page waits because its states take too long, although the server is heard: that counts so many times */
const TOO_SMALL = 3;
/** Bytes that wait to be sent before a part of a state goes behind them. Whatever is said in between does not wait long. */
const ROOM = 32_768;
/** Bytes on their way: then nothing quick goes behind them */
const MOST_ON_THE_WAY = 65_536;
/** So often in a row a game is brought along. If the server ends every time, it may be because of this game. */
const MOST_BROUGHT = 3;
const MOST_EARLY = 1000, MEASURED = 3;

interface Peer {
  place: number;
  wire: DirectWire;
  open: boolean;
  /** It has ended. The peer stays as long as lines to this page are wanted, so that nothing begins by itself. */
  ended: boolean;
  way: number | null;
  answers: number;
  unanswered: number;
  pingAt: number;
  reportAt: number;
  heard: number;
  /** The other one can reach the server */
  server: boolean;
}

export class Session {
  status: Status = 'connecting';
  code = '';
  token = '';
  place = 0;
  change = 0;
  /** Whoever computes, 0 is the server */
  host = 0;
  private readonly rules: Rules | null;
  private readonly score: number;
  private readonly page = Math.random().toString(36).slice(2);
  private lines = 0;
  private wire: Wire | null = null;
  private wireOpen = false;
  private retryAt = 0;
  private tries = 0;
  private pingAt = 0;
  private heard = 0;
  /** In a room over the line that is there now */
  private inside = false;
  private wayServer: number | null = null;
  private hostWay: number | null = null;
  private serverIce: readonly IceServer[] = [];
  private direct: boolean;
  private hidden = false;
  /** Everything reliable that the server does not have for sure yet */
  private waiting: { n: number; data: Data }[] = [];
  private n = 0;
  private trying = 0;
  private readonly peers = new Map<number, Peer>();
  private runner: Runner | null = null;
  /** What it needs to bring the game along if the room is gone */
  private known: { room: string; places: [number, string][] } | null = null;
  /** It has just brought it along, and does not compute until it hears of it. If it does not, it goes on. */
  private brought: Runner | null = null;
  private bringing = 0;
  private offered: { change: number; runner: Runner } | null = null;
  private readonly puzzle: Puzzle;
  private stateAt = 0;
  /** The state that is on its way. Only one is at any time. took: how long the last one needed. */
  private sending: { time: number; at: number; rest: Bytes[]; sent: number } | null = null;
  private took = 0;
  /** So many in a row have needed too long */
  private long = 0;
  private savedTime = 0;
  /** The page computes on without the server, because nobody who is here can reach it either */
  private offline = false;
  private lost: { at: number; ms: number }[] = [];
  /** Came directly, but belongs to a change that the server has not told yet */
  private early: { from: number; data: Uint8Array }[] = [];
  private readonly jobs: (() => void)[] = [];
  private busy = false;

  constructor(private readonly world: World, private readonly options: SessionOptions, private readonly events: SessionEvents) {
    this.rules = options.rules ?? null;
    this.score = this.rules && world.direct ? options.score ?? 0 : 0;
    this.direct = options.direct ?? true;
    this.puzzle = new Puzzle(this.rules?.state ?? MOST_STATE);
    if ('token' in options.into) this.token = options.into.token;
  }

  // What the game uses

  /** Reliable: arrives exactly once and in order, whoever computes. quick: at once or not at all. */
  send(data: Data, quick = false): void {
    if (this.status === 'ended') return;
    // Checked here, so that a message that is too long fails where it is written
    frame(0, 0, data);
    this.do(() => {
      if (quick) { this.toHost(0, data, true); return; }
      const one = { n: ++this.n, data };
      this.waiting.push(one);
      this.toHost(one.n, data, false);
    });
  }
  get computes(): 'server' | 'page' | 'me' {
    if (!this.host) return 'server';
    return this.host === this.place ? 'me' : 'page';
  }
  /** Whether traffic to the computing page is currently relayed through the server */
  get relayed(): boolean { return !!this.host && this.host !== this.place && !this.hostPeer(); }
  /** Milliseconds there and back to whoever computes. null: not measured yet. */
  get way(): number | null {
    if (this.runner) return 0;
    if (!this.host) return this.wayServer;
    const direct = this.hostPeer()?.way;
    if (direct !== undefined && direct !== null) return direct;
    return this.wayServer !== null && this.hostWay !== null ? this.wayServer + this.hostWay : null;
  }
  /** The server can be reached. If not, nobody can come in, but whoever plays in the network goes on. */
  get reachable(): boolean { return this.inside; }
  get directAllowed(): boolean { return this.direct; }
  /** The switch in the menu. Off: everybody in the room plays over the server. */
  allowDirect(on: boolean): void { this.do(() => { this.direct = on; this.say({ t: 'switch', on }); }); }
  /** Leaves for good, the place is free */
  leave(): void { this.do(() => { this.lastWord(); this.say({ t: 'leave' }); this.close(); }); }

  // What the page tells

  setHidden(on: boolean): void {
    this.do(() => {
      if (on === this.hidden) return;
      this.hidden = on;
      // Without the server nobody else could go on. It asks for the state when it is back.
      if (on && this.reached()) this.lastWord(); else this.say({ t: 'hidden', on });
    });
  }
  /** The page is about to close, the place is kept */
  bye(): void { this.do(() => { this.lastWord(); this.say({ t: 'bye' }); this.close(); }); }
  /** The device was asleep, or the network is back: do not wait any longer */
  wake(): void { this.do(() => { this.retryAt = 0; }); }

  /** To be called all the time: at least as often as the game has a step */
  turn(): void { this.do(() => { if (this.status !== 'ended') this.pass(this.world.now()); }); }

  /** One thing after the other: a game that answers while it is being called does not get into itself */
  private do(job: () => void): void {
    this.jobs.push(job);
    if (this.busy) return;
    this.busy = true;
    try { for (let next = this.jobs.shift(); next; next = this.jobs.shift()) next(); } finally { this.busy = false; }
  }
  private tell(what: 'changed' | 'anew'): void { this.jobs.push(() => this.events[what]?.()); }
  private setStatus(status: Status): void {
    if (status === this.status || this.status === 'ended') return;
    this.status = status;
    this.tell('changed');
  }
  private end(why: NetError, words?: string): void {
    if (this.status === 'ended') return;
    this.close();
    this.jobs.push(() => this.events.ended?.(why, words));
  }
  private close(): void {
    this.setStatus('ended');
    this.runner = this.offered = this.brought = null;
    for (const p of this.peers.values()) p.wire.close();
    this.peers.clear();
    const { wire } = this;
    this.wire = null;
    this.inside = this.wireOpen = false;
    wire?.close();
  }

  // The line to the server

  private say(message: ToServer): void { if (this.wire && this.wireOpen) this.wire.send(JSON.stringify(message)); }
  private connect(now: number): void {
    this.heard = now;
    this.lines++;
    this.wireOpen = false;
    const mine = (job: () => void) => () => this.do(() => { if (this.wire === wire) job(); });
    const wire: Wire = this.world.server({
      open: mine(() => { this.wireOpen = true; this.heard = this.world.now(); this.introduce(); }),
      message: (data) => mine(() => {
        this.heard = this.world.now();
        if (typeof data !== 'string') { this.bytes(0, data); return; }
        const m = parsed<ToDevice>(data);
        if (m) this.fromServer(m);
      })(),
      closed: mine(() => this.hangUp()),
    });
    this.wire = wire;
  }
  private introduce(): void {
    const { build, into, hello } = this.options, { about, by } = this;
    if (this.token) { this.say({ t: 'back', build, token: this.token, about, change: this.playsOn() ? this.change : 0, by }); return; }
    if (!('token' in into)) this.say({ t: 'enter', build, into, hello: hello ?? null, about, by });
  }
  /** Without the server: it computes itself, or has a direct line to whoever does */
  private playsOn(): boolean { return !!this.runner || !!this.hostPeer(); }
  /** The server has said something a moment ago */
  private reached(): boolean { return this.inside && this.world.now() - this.heard < REACHED; }
  private hostPeer(): Peer | null {
    const p = this.host ? this.peers.get(this.host) : undefined;
    return p && p.open && !p.ended ? p : null;
  }
  private hangUp(): void {
    const { wire } = this;
    this.wire = null;
    this.inside = this.wireOpen = false;
    this.offered = this.sending = null;
    if (this.brought) { this.runner = this.brought; this.runner.rest(); this.brought = null; }
    wire?.close();
    this.retryAt = this.world.now() + Math.min(LONGEST_RETRY, RETRY * 2 ** this.tries++);
    this.look();
    this.tell('changed');
  }
  /** Whether whoever computes can be reached */
  private look(): void {
    if (this.status === 'connecting') return;
    this.setStatus((this.host ? this.playsOn() || this.inside : this.inside) ? 'on' : 'away');
  }

  private fromServer(m: ToDevice): void {
    switch (m.t) {
      case 'welcome':
        ({ code: this.code, token: this.token, place: this.place } = m);
        this.serverIce = validIce(m.iceServers);
        this.tries = 0;
        this.inside = true;
        // What has happened between the pages in the meantime
        this.stateAt = 0;
        for (const p of this.peers.values()) { p.reportAt = 0; if (p.ended) this.sayEnded(p); }
        return;
      case 'change': this.changeTo(m.change, m.host, m.done); return;
      case 'pong':
        this.wayServer = smooth(this.wayServer, this.world.now() - m.at);
        if (typeof m.host === 'number' && m.host >= 0) this.hostWay = m.host;
        if (m.host === null) this.hostWay = null;
        return;
      case 'saved':
        // A page that was loaded again does not count behind the one before it yet: this is about messages of that one
        if (this.status !== 'connecting') this.saved(m.n);
        this.arrived(m.time);
        return;
      case 'try': this.tryTo(m.host); return;
      case 'signal': this.signalled(m.from, m.data); return;
      case 'ask': if (m.change === this.change) this.stop(); return;
      case 'left': this.runner?.leave(m.place); return;
      case 'places': this.known = { room: m.room, places: m.places }; this.bringing = 0; return;
      case 'error': this.refused(m.code, m.why); return;
    }
  }
  private refused(code: NetError, words?: string): void {
    // The room is gone, but not the game. Whoever computes brings it along, and the others come back as soon as it is there.
    if (code === 'lost' && this.runner && this.known && this.bringing < MOST_BROUGHT) { this.bring(this.runner, this.known); return; }
    if (code === 'lost' && this.hostPeer()) { this.tries = 1; this.hangUp(); return; }
    // Too many are there right now: no reason to lose a place that this page has already
    if (code !== 'away' && !(code === 'busy' && this.token)) { this.end(code, words); return; }
    this.tries = 1;
    this.hangUp();
  }
  private bring(runner: Runner, { room, places }: { room: string; places: [number, string][] }): void {
    this.say({ t: 'bring', build: this.options.build, token: this.token, about: this.about, room, places, change: this.change, by: this.by });
    for (const piece of pieces(this.change, runner.save(), true)) this.wire?.send(piece);
    this.runner = this.sending = null;
    this.brought = runner;
    this.bringing++;
    this.look();
  }
  private get by(): By { return { page: this.page, line: this.lines }; }
  private get about(): About { return { score: this.score, hidden: this.hidden, direct: this.direct }; }
  private saved(n: number): void { while (this.waiting.length && this.waiting[0]!.n <= n) this.waiting.shift(); }

  private changeTo(change: number, host: number, done: number): void {
    if (change < this.change) return;
    const same = change === this.change && this.status !== 'connecting', { offered } = this;
    // A page that was loaded again goes on counting behind the one before it
    if (this.status === 'connecting') { this.n += done; for (const w of this.waiting) w.n += done; }
    this.saved(done);
    if (!same) {
      this.change = change;
      this.host = host;
      this.offered = this.brought = null;
      this.runner = null;
      this.jobs.push(() => this.events.anew?.());
      if (host && host === this.place && offered?.change === change) this.start(offered.runner);
    }
    // It has no game to go on with: a page that was loaded again. The server takes over when it hears that.
    if (host === this.place && !this.runner) this.say({ t: 'slow' });
    if (this.status === 'connecting') this.status = 'on';
    this.look();
    this.tell('changed');
    if (!same || !host) for (const { n, data } of this.waiting) this.toHost(n, data, false);
    for (const { from, data } of this.early.splice(0)) this.jobs.push(() => this.bytes(from, data));
  }

  // Whoever computes

  private toHost(n: number, data: Data, quick: boolean): void {
    if (this.host && this.host === this.place) {
      const { runner, place } = this;
      if (runner) this.jobs.push(() => { if (this.runner === runner) runner.message(place, n, data, quick); });
      return;
    }
    if (this.host) {
      const peer = this.hostPeer();
      if (peer) { peer.wire.send(frame(this.change, n, data, quick), quick); return; }
      if (this.inside && this.wire && !(quick && this.wire.backlog > MOST_ON_THE_WAY)) this.wire.send(relay(this.change, n, this.host, data, quick));
      return;
    }
    if (this.inside && this.wire && !(quick && this.wire.backlog > MOST_ON_THE_WAY)) this.wire.send(frame(this.change, n, data, quick));
  }
  /** from: 0 is the server, otherwise directly from this place */
  private bytes(from: number, bytes: Uint8Array): void {
    const got = read(bytes);
    if (!got) return;
    if (got.t === 'state') {
      if (from) return;
      const whole = this.puzzle.add(got);
      if (whole) this.offer(got.change, whole);
      return;
    }
    if (got.t === 'relay') {
      if (from) return;
      if (got.change > this.change) { if (this.early.length < MOST_EARLY) this.early.push({ from: 0, data: bytes }); return; }
      if (got.change !== this.change) return;
      if (this.runner) {
        if (!got.peer || got.peer === this.place) return;
        const p = this.peers.get(got.peer);
        if (p?.open && !p.ended) this.ended(p);
        this.runner.message(got.peer, got.n, got.data, got.quick);
        return;
      }
      if (got.peer === this.host) this.jobs.push(() => this.events.message(got.data, got.quick));
      return;
    }
    if (got.change > this.change && from) { if (this.early.length < MOST_EARLY) this.early.push({ from, data: bytes }); return; }
    if (got.change !== this.change) return;
    if (this.runner) { if (from) this.runner.message(from, got.n, got.data, got.quick); return; }
    if (from === this.host) this.jobs.push(() => this.events.message(got.data, got.quick));
  }

  /** The server would like this page to compute */
  private offer(change: number, state: Bytes): void {
    const { rules } = this;
    if (!rules || this.hidden) { this.say({ t: 'refuse', change }); return; }
    try {
      const runner = Runner.from(rules, this.out, state);
      this.offered = { change, runner };
      this.savedTime = unwrap(state)!.time;
      this.say({ t: 'confirm', change });
    } catch (e) {
      console.error('the state cannot be loaded', e);
      this.say({ t: 'refuse', change });
    }
  }
  private readonly out = {
    send: (place: number, data: Data, quick = false): void => {
      if (place === this.place) { this.jobs.push(() => this.events.message(data, quick)); return; }
      const p = this.peers.get(place);
      if (p?.open && !p.ended) {
        if (!(quick && p.wire.backlog > MOST_ON_THE_WAY)) p.wire.send(frame(this.change, 0, data, quick), quick);
        return;
      }
      if (this.inside && this.wire && !(quick && this.wire.backlog > MOST_ON_THE_WAY)) this.wire.send(relay(this.change, 0, place, data, quick));
    },
    backlog: (place: number): number => {
      const p = this.peers.get(place);
      return p?.open && !p.ended ? p.wire.backlog : this.wire?.backlog ?? 0;
    },
  };
  private start(runner: Runner): void {
    this.runner = runner;
    this.lost = [];
    this.sending = null;
    this.took = this.long = 0;
    this.offline = false;
    this.stateAt = this.world.now();
    this.jobs.push(() => { if (this.runner === runner) for (const place of runner.done.keys()) runner.game.here(place); });
  }
  /** Stops computing, with a last word to the server. All of it at once: soon this page may not run any more. */
  private stop(): void {
    const { runner, wire, sending } = this;
    this.runner = this.sending = null;
    if (!runner || !wire || !this.inside) return;
    // The state that is on its way is there earlier than a new one, if at least half of it is sent
    const total = sending ? sending.rest.length + sending.sent : 0;
    const rest = sending && sending.rest.length && sending.sent >= total / 2 ? sending.rest.map(asLast) : pieces(this.change, runner.save(), true);
    for (const piece of rest) wire.send(piece);
  }
  /** The server has to know first why: then it does not wait longer for the state than for any other page */
  private lastWord(): void {
    this.say({ t: 'hidden', on: true });
    this.stop();
  }
  private sendState(runner: Runner, now: number): void {
    this.stateAt = now;
    if (this.inside) this.sending = { time: runner.time, at: now, rest: pieces(this.change, runner.save(), false), sent: 0 };
  }
  private pour(): void {
    const { sending, wire } = this;
    while (sending?.rest.length && wire && wire.backlog < ROOM) { wire.send(sending.rest.shift()!); sending.sent++; }
  }
  private arrived(time: number): void {
    this.savedTime = time;
    const { sending } = this;
    if (!sending || time < sending.time) return;
    this.took = this.world.now() - sending.at;
    this.long = this.took > MOST_TOOK ? this.long + 1 : 0;
    this.sending = null;
  }
  private compute(runner: Runner, now: number): void {
    const others = Array.from(this.peers.values()).filter((p) => p.open && !p.ended), reached = now - this.heard < AHEAD && this.inside;
    if (reached) this.offline = false;
    // If others can reach the server and this page cannot, if any peer is relayed via the server, or if all of them are gone at once, the server computes soon or already
    const relayed = others.length < runner.done.size - 1;
    const held = !this.offline && runner.done.size > 1 && (relayed || !others.length || others.some((p) => p.server));
    if (!held && !reached) this.offline = true;
    const until = held ? this.savedTime + AHEAD / this.rules!.step : Infinity, lost = runner.turn(now, until);
    this.setStatus(!reached && runner.time >= until ? 'away' : 'on');
    if (lost && this.inside) this.lost.push({ at: now, ms: reached && runner.time >= until ? lost * TOO_SMALL : lost });
    this.lost = this.lost.filter((l) => now - l.at < SLOW_WITHIN);
    const shared = runner.done.size > 1, late = this.lost.reduce((sum, l) => sum + l.ms, 0) > SLOW || (shared && this.long >= MOST_LONG);
    if (this.reached() && late) { this.stop(); this.say({ t: 'slow' }); return; }
    // The longer it takes, the earlier the next one has to begin
    const pause = shared ? Math.min(STATE, AHEAD - this.took - STATE_MARGIN) : Math.max(STATE_ALONE, this.took * SHARE_ALONE);
    if (!this.sending && now - this.stateAt >= pause) this.sendState(runner, now);
    this.pour();
  }

  // Direct lines

  private tryTo(host: number): void {
    this.trying = host;
    for (const [place, p] of this.peers) {
      // The page that is tried keeps those that stand, everybody else keeps only the one to it
      if (host && !p.ended && (host === this.place || place === host)) { p.reportAt = 0; continue; }
      p.wire.close();
      this.peers.delete(place);
    }
    if (host && host !== this.place && this.world.direct && this.direct && !this.peers.has(host)) this.line(host, true);
  }
  private iceServers(): readonly IceServer[] {
    const own = this.options.iceServers ?? [];
    return this.serverIce.length ? [...own, ...this.serverIce] : own;
  }
  private line(place: number, calls: boolean): Peer {
    const now = this.world.now(), old = this.peers.get(place);
    old?.wire.close();
    const mine = (job: () => void) => () => this.do(() => { if (this.peers.get(place) === peer && !peer.ended) job(); });
    const peer: Peer = {
      place, open: false, ended: false, way: null, answers: 0, unanswered: 0, pingAt: 0, reportAt: 0, heard: now, server: false,
      wire: this.world.direct!({
        open: mine(() => { peer.open = true; peer.heard = this.world.now(); if (place === this.host) { this.look(); this.tell('changed'); } }),
        signal: (data) => mine(() => this.say({ t: 'signal', to: place, data }))(),
        message: (data) => mine(() => { peer.heard = this.world.now(); this.heardDirectly(peer, data); })(),
        closed: mine(() => this.ended(peer)),
      }, calls, this.iceServers()),
    };
    this.peers.set(place, peer);
    return peer;
  }
  private signalled(from: number, data: unknown): void {
    const { trying } = this;
    if (!this.world.direct || !this.direct || !trying || (trying === this.place) === (from === trying)) return;
    let peer = this.peers.get(from);
    // A new call: the other page has begun anew
    if (trying === this.place && isCall(data)) peer = this.line(from, false);
    if (peer && !peer.ended) peer.wire.signal(data);
  }
  private heardDirectly(peer: Peer, data: string | Uint8Array): void {
    if (typeof data !== 'string') { this.bytes(peer.place, data); return; }
    const m = parsed<Said>(data);
    if (!m) return;
    if (m.t === 'ping') { peer.server = m.server === true; peer.wire.send(JSON.stringify({ t: 'pong', at: m.at } satisfies Said), true); return; }
    if (m.t !== 'pong') return;
    peer.unanswered = 0;
    peer.answers++;
    peer.way = smooth(peer.way, this.world.now() - m.at);
  }
  private ended(peer: Peer): void {
    peer.ended = true;
    peer.wire.close();
    this.sayEnded(peer);
    this.look();
    if (peer.place === this.host) {
      this.tell('changed');
      if (this.inside) for (const { n, data } of this.waiting) this.toHost(n, data, false);
    }
  }
  private sayEnded({ place }: Peer): void {
    const mine = this.trying === this.place;
    this.say({ t: 'line', of: mine ? place : this.place, to: mine ? this.place : place, ms: null });
  }

  private pass(now: number): void {
    if (this.wire && now - this.heard > (this.wireOpen ? SILENT : CONNECT)) this.hangUp();
    if (!this.wire && now >= this.retryAt) this.connect(now);
    if (this.inside && now - this.pingAt >= PING) {
      this.pingAt = now;
      this.say({ t: 'ping', at: now, way: this.wayServer });
    }
    for (const p of Array.from(this.peers.values())) if (p.open && !p.ended) this.care(p, now);
    const { runner } = this;
    if (!runner) return;
    try { this.compute(runner, now); } catch (e) {
      // The server goes on from the last state
      console.error('the game has failed in this page', e);
      this.runner = null;
      this.say({ t: 'slow' });
    }
  }
  private care(p: Peer, now: number): void {
    if (this.trying === this.place) { if (now - p.heard > DEAF) this.ended(p); return; }
    if (now - p.pingAt >= DIRECT_PING) {
      if (p.unanswered >= UNANSWERED) { this.ended(p); return; }
      p.pingAt = now;
      p.unanswered++;
      p.wire.send(JSON.stringify({ t: 'ping', at: now, server: this.reached() } satisfies Said), true);
    }
    if (p.answers < MEASURED || now - p.reportAt < REPORT) return;
    p.reportAt = now;
    this.say({ t: 'line', of: this.place, to: p.place, ms: p.way });
  }
}

const smooth = (old: number | null, ms: number): number => (old === null ? ms : old + (ms - old) * 0.2);
/** Whoever begins sends this first */
const isCall = (data: unknown): boolean => !!data && typeof data === 'object' && (data as { type?: unknown }).type === 'offer';
function validIce(list: unknown): readonly IceServer[] {
  if (!Array.isArray(list)) return [];
  const out: IceServer[] = [];
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const { urls, username, credential } = item as Partial<IceServer>;
    const okUrls = typeof urls === 'string' || (Array.isArray(urls) && urls.every((u) => typeof u === 'string'));
    if (!okUrls) continue;
    const entry: IceServer = { urls };
    if (typeof username === 'string') entry.username = username;
    if (typeof credential === 'string') entry.credential = credential;
    out.push(entry);
  }
  return out;
}
