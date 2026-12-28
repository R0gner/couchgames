/**
 * Who computes a room: the server, or the page of one of the devices in it. One of these for every room, on the server, and nobody
 * else decides. It knows neither lines nor clocks: what happens comes in with its time, what has to be done comes out.
 *
 * The rule: a page computes as long as it clearly lowers the group's round-trip time over the server, either with direct lines
 * to every other device or with a subset of peers relayed through the server within the fairness caps. A device alone is the
 * simplest case of that. In every other case the server does, and always in doubt.
 */

/** Milliseconds, unless it says something else */
export interface Numbers {
  /** The lines have to be good for so long before a page computes */
  good: number;
  /** A page that shall compute has so long to say that it has the state. Until then nobody computes. */
  confirm: number;
  /** A page that shall stop has so long to send its state one last time */
  ask: number;
  /** It has longer if it was alone until now, or was not heard for a moment: what the server has may be old then */
  askLonger: number;
  /** Whoever computes and says nothing for so long, while others are heard, does not any more */
  silent: number;
  /** The same if its line has ended, but the page has not said goodbye */
  closed: number;
  /** Nobody at all was heard for so long: then it was the server that could not be reached, and not the page. A hidden page speaks once a second. */
  outage: number;
  dozing: number;
  /** After that the others are back, and the one who computes has so long to come back as well */
  back: number;
  /** So long are lines to one page tried, before it is the turn of another one */
  tried: number;
  /** After a change back because of a fault, and twice as long after each further one, but never longer than `longest` */
  wait: number;
  longest: number;
  /** A direct line (or the group average) is clearly shorter if it takes at most this part of the way over the server */
  clearly: number;
  /** Maximum round-trip time tolerated for a peer relayed through the server. 0: never relay. */
  fairCap: number;
  /** Maximum extra round-trip time a relayed peer may pay above its own way to the server (the host's way to the server). */
  fairExtra: number;
}
export const NUMBERS: Numbers = { good: 3000, confirm: 500, ask: 300, askLonger: 2000, silent: 1000, closed: 300, outage: 900, dozing: 1900, back: 5000, tried: 6000, wait: 5000, longest: 60_000, clearly: 0.6, fairCap: 120, fairExtra: 60 };

/** What a device says about itself */
export interface About {
  /** How well it could compute for others, 0: not at all. Phones and tablets are always 0. */
  score: number;
  hidden: boolean;
  /** The switch in the menu. No: only over the server, for everybody. */
  direct: boolean;
}

export type Happening =
  | { t: 'join'; id: number; about: About }
  /** change: in which one the page takes part at the moment, 0 for a page that has only just been loaded */
  | { t: 'back'; id: number; about: About; change: number }
  | { t: 'leave' | 'lost' | 'heard' | 'slow'; id: number }
  | { t: 'hidden' | 'switch'; id: number; on: boolean }
  /** There and back over the server */
  | { t: 'way'; id: number; ms: number }
  /** The direct line between id and the page `to`: how long there and back takes, null if there is none any more */
  | { t: 'line'; id: number; to: number; ms: number | null }
  /** A moment in which nobody notices a short stop */
  | { t: 'quiet'; on: boolean }
  /** last: the page has stopped computing with it */
  | { t: 'state'; id: number; change: number; last: boolean }
  | { t: 'confirm' | 'refuse'; id: number; change: number }
  | { t: 'time' };

/** Why the server computes again */
export type Why = 'joined' | 'left' | 'switch' | 'gone' | 'hidden' | 'slow' | 'line' | 'worse' | 'silent' | 'ended';

export type Action =
  /** Everybody opens a direct line to this page, unless they have one, and closes all others. null: no lines. */
  | { do: 'try'; host: number | null }
  /** The server stops computing, holds what arrives, and gives its state to this page */
  | { do: 'give'; to: number; change: number }
  /** The page has not confirmed: the server goes on as if nothing had been */
  | { do: 'goOn' }
  /** The state that has just arrived counts from now on */
  | { do: 'keep' }
  /** This page shall send its state one last time and stop */
  | { do: 'ask'; from: number }
  /** From now on `host` computes, null is the server, from the state that counts. Everybody has to know. */
  | { do: 'change'; host: number | null; change: number; why: Why | null };

interface Device extends About {
  id: number;
  /** It has a line to the server */
  here: boolean;
  /** So often it has not confirmed in time */
  late: number;
  /** It has once been too slow. That stays: nobody wants to try it again in the middle of a game. */
  slow: boolean;
  way: number | null;
  /** To the page that is tried, or computes */
  line: number | null;
  /** It has only just come and had no line so far */
  fresh: boolean;
  /** It is back, but has not heard who computes since it was gone. It hears it as soon as the server does, so until then its line does not count. */
  behind: boolean;
  /** It has to be told to open a line, for the first time or again */
  untold: boolean;
  /** When it was heard last */
  heard: number;
  /** When it was heard for the first time after the one who computes was heard last, and whether nobody could reach the server until then */
  after: { at: number; outage: boolean } | null;
  /** Its line to the server has ended since the one who computes was heard last */
  cut: boolean;
}
type Phase =
  | { t: 'server' }
  /** Between server and page: nobody computes, everything is held */
  | { t: 'up'; to: number; change: number; since: number }
  | { t: 'page'; host: number; since: number }
  /** Between page and server: the page still computes, until its last state is here */
  | { t: 'down'; host: number; since: number; began: number; why: Why; longer: boolean };

/** Somebody has come, has left, or wants it like that. After all others it takes longer until the next try, so that it does not swing. */
const NO_FAULT: ReadonlySet<Why> = new Set(['joined', 'left', 'switch']);
/** After so many times `longest` without a fault everything before is forgotten */
const FORGET = 5;
/** After so many tries without a confirmation in time it is not tried again */
const MOST_LATE = 3;

export class Hosting {
  private readonly devices = new Map<number, Device>();
  private phase: Phase = { t: 'server' };
  private quiet = false;
  /** Whom lines are tried to, or stand to */
  private host: number | null = null;
  private triedSince = 0;
  /** These have been tried without success */
  private readonly failed = new Set<number>();
  private failedAt = 0;
  private readySince: number | null = null;
  private notBefore = 0;
  private faults = 0;
  /** After a silence so many states have to come until one is surely new: the first one may have been on its way for all that time */
  private behind = 0;
  /** Before that silence nobody could reach the server, so the page that computes may have gone on for long */
  private out = false;
  /** All numbers that were ever given out. One that was refused is never used again. */
  private counted = 1;
  /** Goes up whenever somebody else computes. Whatever comes from before is ignored. */
  change = 1;

  constructor(private readonly numbers: Numbers = NUMBERS) {}

  /** The page that computes, null: the server */
  get computes(): number | null { return this.phase.t === 'page' || this.phase.t === 'down' ? this.phase.host : null; }
  /** The page that everybody opens a line to, or has one to */
  get trying(): number | null { return this.host; }
  /** Between two of them */
  get handover(): boolean { return this.phase.t === 'up' || this.phase.t === 'down'; }
  /** Measured way to the server of a device, if known */
  wayOf(id: number): number | null { return this.devices.get(id)?.way ?? null; }
  /** The page that computes is not heard, so nobody can come in now: soon it is back, or the server computes */
  cutOff(now: number): boolean {
    const host = this.computes === null ? undefined : this.devices.get(this.computes);
    return !!host && now - host.heard > this.numbers.silent;
  }

  /** The game was in a room before this one: whatever comes from there is older than this */
  goOnFrom(change: number): void { this.change = this.counted = change; }

  on(what: Happening, now: number): Action[] {
    const actions: Action[] = [];
    this.note(what, now, actions);
    this.settle(now, actions);
    return actions;
  }

  private note(what: Happening, now: number, actions: Action[]): void {
    switch (what.t) {
      case 'time': return;
      case 'quiet': this.quiet = what.on; return;
      case 'join':
        this.devices.set(what.id, { ...what.about, id: what.id, here: true, slow: false, late: 0, way: null, line: null, fresh: true, behind: false, untold: true, heard: now, after: null, cut: false });
        this.anew();
        return;
    }
    const d = this.devices.get(what.id);
    if (!d) return;
    switch (what.t) {
      case 'heard': this.hear(d, now); return;
      case 'back':
        // Its direct line lives on without the server, but not in a page that was loaded again
        if (what.change !== this.change || this.computes === null) { d.line = null; d.untold = true; }
        d.behind = this.computes !== null && what.change !== this.change;
        Object.assign(d, what.about);
        d.here = true;
        this.hear(d, now);
        if (this.computes === d.id && what.change !== this.change) this.take('gone', now, actions);
        this.anew();
        return;
      case 'lost':
        d.here = false;
        d.cut = true;
        if (this.computes === null) d.line = null;
        return;
      case 'leave':
        this.devices.delete(d.id);
        this.anew();
        return;
      case 'hidden': d.hidden = what.on; if (!what.on) this.failed.delete(d.id); return;
      case 'slow': d.slow = true; return;
      case 'switch': d.direct = what.on; this.anew(); return;
      case 'way': d.way = what.ms; return;
      case 'line':
        if (what.to !== this.host || d.id === this.host || d.behind) return;
        // It stood until now: worth another try
        if (what.ms === null && d.line !== null) { d.untold = true; this.triedSince = now; }
        if (what.ms !== null) d.fresh = false;
        d.line = what.ms;
        return;
      case 'state':
        if (d.id !== this.computes || what.change !== this.change) return;
        actions.push({ do: 'keep' });
        this.behind = Math.max(0, this.behind - 1);
        if (what.last) this.take(this.phase.t === 'down' ? this.phase.why : 'ended', now, actions);
        return;
      case 'confirm':
        if (this.phase.t !== 'up' || this.phase.change !== what.change || this.phase.to !== d.id || !this.ready(d, now)) return;
        this.phase = { t: 'page', host: d.id, since: now };
        this.behind = 0;
        this.change = what.change;
        for (const o of this.devices.values()) o.fresh = false;
        this.listenAnew();
        actions.push({ do: 'change', host: d.id, change: this.change, why: null });
        return;
      case 'refuse':
        if (this.phase.t !== 'up' || this.phase.change !== what.change || this.phase.to !== d.id) return;
        // It has the state of this very game and cannot do anything with it: that will not get better
        d.slow = true;
        return;
    }
  }
  private hear(d: Device, now: number): void {
    const outage = d.hidden ? this.numbers.dozing : this.numbers.outage, was = d.cut || now - d.heard > outage;
    if (d.id === this.computes && now - d.heard > this.numbers.ask * 2) { this.behind = 2; this.out = Array.from(this.devices.values()).some((o) => o.after?.outage); }
    d.heard = now;
    const host = this.computes === null ? undefined : this.devices.get(this.computes);
    if (d === host) this.listenAnew();
    if (!host || d === host) return;
    if (!d.after || was) d.after = { at: now, outage: was || (this.out && this.behind > 0) || now - host.heard > outage };
    d.cut = false;
  }
  private listenAnew(): void { for (const d of this.devices.values()) { d.after = null; d.cut = false; } }
  /** Others are there than before, so whatever has failed may work now */
  private anew(): void { this.failed.clear(); }

  /** What follows from how things are now */
  private settle(now: number, actions: Action[]): void {
    const { phase, numbers } = this;
    switch (phase.t) {
      case 'page': {
        const why = this.fault(phase.host, now);
        if (!why) return;
        if (now - phase.since > numbers.longest * FORGET) this.faults = 0;
        const host = this.devices.get(phase.host);
        if (!host || why === 'silent') { this.take(why, now, actions); return; }
        // Not heard right now: it is back in a moment, with a newer state than the one that is here, or it is silent soon
        if (!host.here || now - host.heard > numbers.silent) return;
        this.phase = { t: 'down', host: phase.host, since: now, began: phase.since, why, longer: this.behind > 0 || (why === 'joined' && this.others(phase.host).every((d) => d.fresh)) };
        actions.push({ do: 'ask', from: phase.host });
        return;
      }
      case 'down': {
        const host = this.devices.get(phase.host);
        // Its line has ended before a new state was here: it is back in a moment, and is asked again then, or it is silent soon
        if (host && !host.here && this.out && this.behind > 0) { this.phase = { t: 'page', host: phase.host, since: phase.began }; return; }
        if (!host?.here || now - phase.since >= (phase.longer ? numbers.askLonger : numbers.ask)) this.take(phase.why, now, actions);
        return;
      }
      case 'up': {
        const to = this.devices.get(phase.to);
        const able = !!to && this.able(to), late = now - phase.since >= numbers.confirm;
        if (able && !late && this.ready(to, now)) return;
        this.phase = { t: 'server' };
        if (late || !able) this.later(now);
        // Its line is too slow for a state of this size
        if (to && late && ++to.late >= MOST_LATE) to.slow = true;
        actions.push({ do: 'goOn' });
        this.prepare(now, actions);
        return;
      }
      case 'server': this.prepare(now, actions); return;
    }
  }

  /** The server computes: is there a page that could? */
  private prepare(now: number, actions: Action[]): void {
    const { numbers } = this;
    const current = this.host === null ? undefined : this.devices.get(this.host);
    if (this.host !== null && !(current && this.ready(current, now)) && now - this.triedSince >= numbers.tried) { this.failed.add(this.host); this.failedAt = now; }
    if (this.failed.size && this.readySince === null && now - this.failedAt >= numbers.longest) this.failed.clear();
    const best = this.best();
    if (best !== this.host) {
      this.host = best;
      this.triedSince = now;
      for (const d of this.devices.values()) { d.line = null; d.untold = true; }
      if (best === null) actions.push({ do: 'try', host: null });
    }
    if (best !== null && this.others(best).some((d) => d.untold)) {
      for (const d of this.devices.values()) d.untold = false;
      this.triedSince = now;
      actions.push({ do: 'try', host: best });
    }
    const host = best === null ? undefined : this.devices.get(best);
    if (!host || !this.ready(host, now)) { this.readySince = null; return; }
    this.readySince ??= now;
    if (!this.quiet || now < this.notBefore || now - this.readySince < numbers.good) return;
    this.phase = { t: 'up', to: host.id, change: ++this.counted, since: now };
    actions.push({ do: 'give', to: host.id, change: this.counted });
  }
  /** The one that lines are worth trying to. Everybody has to be there, and nobody may have said no. */
  private best(): number | null {
    let best: Device | null = null;
    for (const d of this.devices.values()) {
      if (!d.here || !d.direct) return null;
      if (this.able(d) && !this.failed.has(d.id) && (!best || d.score > best.score)) best = d;
    }
    return best && best.id;
  }
  private able(d: Device): boolean { return d.here && d.score > 0 && !d.hidden && !d.slow; }
  private others(host: number): Device[] { return Array.from(this.devices.values()).filter((d) => d.id !== host); }
  private ready(host: Device, now: number): boolean {
    if (!this.able(host) || !host.direct) return false;
    const others = this.others(host.id);
    if (!others.length) return true;
    if (others.some((d) => !d.here || !d.direct || d.behind || d.untold)) return false;
    if (others.some((d) => d.line === null) && now - this.triedSince < this.numbers.tried) return false;
    return this.fair(host, others, true);
  }
  /** Whether hosting on this page clearly improves group latency without hurting any relayed peer beyond the fairness caps. */
  private fair(host: Device, others: readonly Device[], strict: boolean): boolean {
    const direct = others.filter((d) => d.line !== null), relayed = others.filter((d) => d.line === null);
    if (!relayed.length) {
      if (!strict) return !direct.some((d) => d.way !== null && d.line! > d.way);
      if (direct.every((d) => d.way !== null && d.line! <= d.way * this.numbers.clearly)) return true;
      if (others.length === 1 || host.way === null || direct.some((d) => d.way === null || d.line! > d.way)) return false;
      if (!direct.some((d) => d.line! <= d.way! * this.numbers.clearly)) return false;
      const serverTotal = host.way + direct.reduce((sum, d) => sum + d.way!, 0);
      const hostTotal = direct.reduce((sum, d) => sum + d.line!, 0);
      return hostTotal <= serverTotal * this.numbers.clearly;
    }
    if (this.numbers.fairCap <= 0 || direct.length < 2 || host.way === null) return false;
    if (direct.some((d) => (d.way === null ? strict : d.line! > d.way))) return false;
    const margin = strict ? 1 : 1.15;
    if (host.way > this.numbers.fairExtra * margin) return false;
    const activeRelayed = strict ? relayed : relayed.filter((d) => d.here);
    if (activeRelayed.some((d) => d.way === null || d.way + host.way! > this.numbers.fairCap * margin)) return false;
    const active = [...direct.filter((d) => d.way !== null), ...activeRelayed];
    const serverTotal = host.way + active.reduce((sum, d) => sum + d.way!, 0);
    const hostTotal = active.reduce((sum, d) => sum + (d.line !== null ? d.line : d.way! + host.way!), 0);
    const ratio = strict ? Math.min(0.78, this.numbers.clearly + 0.18) : Math.min(0.9, this.numbers.clearly + 0.3);
    return hostTotal <= serverTotal * ratio;
  }

  /** Why this page may not go on computing, null: it may. Somebody without a line to the server does not matter: they play in the network. */
  private fault(id: number, now: number): Why | null {
    const host = this.devices.get(id);
    if (!host) return 'left';
    const others = this.others(id);
    if (this.silent(host, others, now)) return 'silent';
    if (host.hidden) return 'hidden';
    if (host.slow) return 'slow';
    if (!host.direct || others.some((d) => !d.direct)) return 'switch';
    if (!others.length) return null;
    const without = others.filter((d) => d.line === null);
    if (without.some((d) => d.fresh)) return 'joined';
    if (without.some((d) => d.behind)) return 'line';
    if (others.some((d) => d.line !== null && d.way !== null && d.line > d.way)) return 'worse';
    if (!without.length) return null;
    return this.fair(host, others, false) ? null : 'line';
  }
  /** Not heard, although others are, and more than once. If nobody was, it is the way to the server, and they go on playing without it. */
  private silent(host: Device, others: readonly Device[], now: number): boolean {
    const { silent, closed, back, dozing } = this.numbers;
    if (now - host.heard <= (host.here ? silent : closed)) return false;
    return others.some((d) => {
      if (!d.here || !d.after) return false;
      const calm = d.hidden ? dozing : closed;
      return d.heard - d.after.at >= (d.after.outage ? back : calm);
    });
  }

  private take(why: Why, now: number, actions: Action[]): void {
    this.phase = { t: 'server' };
    this.change = ++this.counted;
    this.readySince = null;
    this.triedSince = now;
    this.listenAnew();
    for (const d of this.devices.values()) {
      d.behind = false;
      if (!d.here) d.line = null;
      if (d.line === null) d.untold = true;
    }
    if (!NO_FAULT.has(why)) this.later(now);
    actions.push({ do: 'change', host: null, change: this.change, why });
    this.prepare(now, actions);
  }
  private later(now: number): void {
    const { wait, longest } = this.numbers;
    this.notBefore = now + Math.min(longest, wait * 2 ** Math.min(this.faults++, 10));
  }
}
