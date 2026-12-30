/**
 * Looks at the things of one play, picture by picture. Everything is measured in time and not in pictures, so a fault is the same one
 * at 60 and at 165 pictures per second.
 */
import { Way, type EvenSteps, type Suspect } from './even';
import { Broken, type Limits, type Moment, type Rule, type Thing } from './game';

/** Something wrong as it was seen, in seconds. It may go on for a while. */
export interface Seen { rule: Rule; thing: string; kind: string; what: string; from: number; until: number; found: number; limit: number; unit: string }

/** Seconds. Nobody sees that something was away for longer than the first one as a flicker. */
const GONE = 0.15, CALM = 0.5, OUTSIDE = 0.5;
/** So often to and fro within so many seconds: a blow, a roll and a push one after the other come to five or six. Something that is not
 * blended goes on, and at least thirty times a second. Light: more than about four flashes a second. */
const SHAKES = { often: 8, within: 0.25 }, FLASHES = { often: 4, within: 0.5 };
/** Below it nothing is seen, and so much of it is there at once when it comes without fading in or growing */
const UNSEEN = 0.02, AT_ONCE = 0.5;
/** Jumps are looked for on an even row of places, whatever the pictures are. A jump is a way that neither comes from how quick it was before nor after. */
const CELL = 1 / 60, CELLS = 5, QUICKER = 2;
/** A hop is over after so many places: one step out and one back, and what a picture that comes between them makes of it. Two more before and after it say where the thing belongs. */
const HOPS = [1, 2, 3] as const, HOP_CELLS = 7;
const DEGREES = 180 / Math.PI;

// What is followed of a thing: x, y, z, three directions of turning, size, opacity
const TURN = 3, SIZE = 6, OPACITY = 7, ALL = 8, NAMES = ['x', 'y', 'z', 'turn', 'turn', 'turn', 'size', 'opacity'];

/** One number that goes up and down. Only a way back that is longer than `seen` is one. */
class Swing {
  private way = 0;
  private end = 0;
  private began = 0;
  private readonly times: number[] = [];
  private readonly ways: number[] = [];
  readonly leg = { long: 0, first: 0 };
  constructor(value: number) { this.end = this.began = value; }
  /** true: it has turned back so often in so short a time */
  next(value: number, seen: number, time: number, { often, within }: { often: number; within: number }): boolean {
    const back = this.end - value;
    if (!this.way) { if (Math.abs(back) > seen) { this.way = back < 0 ? 1 : -1; this.end = value; } return false; }
    if (back * this.way <= 0) { this.end = value; return false; }
    if (Math.abs(back) <= seen) return false;
    this.ways.push(Math.abs(this.end - this.began));
    if (this.ways.length > often) this.ways.shift();
    this.began = this.end;
    this.end = value;
    this.way = -this.way;
    this.times.push(time);
    if (this.times.length > often) this.times.shift();
    this.leg.first = this.times[0]!;
    if (this.times.length < often || time - this.leg.first > within) return false;
    // Of the whole ways to and those fro the one in the middle, and of these two the smaller: neither how quickly it goes on meanwhile
    // nor a single blow makes a small shaking a large one
    const middle = (side: number): number => this.ways.filter((_, i) => i % 2 === side).sort((a, b) => a - b)[often >> 2]!;
    this.leg.long = Math.min(middle(0), middle(1));
    return true;
  }
}

class Track {
  readonly now = new Float64Array(ALL);
  private readonly last = new Float64Array(ALL);
  readonly row: Float64Array[] = [];                // the last places on the even row, the oldest first
  readonly swings: Swing[] = [];
  readonly way = new Way();
  readonly hops: (readonly number[])[] = [];        // like the row, but only of kinds that are looked at for it
  readonly open = new Map<string, Seen>();
  turn: Thing['turn'];
  text: string | undefined;
  textBefore: string | undefined;
  textSince = -Infinity;
  seen = 0;                                         // the picture in which it was there last
  gone = -1;                                        // since when it is not there
  outside = -1;
  away = false;                                     // out of the picture just now, whether it may be there or not
  cell = 0;                                         // time of the last place in it
  quiet = 0;                                        // so many places after a jump none is looked for
  first = { opacity: 1, size: 1 };
  told: boolean;
  constructor(readonly kind: string, readonly born: number, public time: number, old: boolean) { this.told = old; }

  /** Fills the even row up to this time */
  fill(time: number, each: () => void): void {
    const { now, last } = this, from = this.time;
    for (let n = Math.floor(from / CELL + 1e-6) + 1; n * CELL <= time + 1e-9; n++) {
      const part = time > from ? (n * CELL - from) / (time - from) : 1, place = this.row.length < CELLS ? new Float64Array(ALL) : this.row.shift()!;
      for (let i = 0; i < ALL; i++) place[i] = last[i]! + (now[i]! - last[i]!) * part;
      this.row.push(place);
      this.cell = n * CELL;
      each();
    }
    last.set(now);
    this.time = time;
  }
  /** Begins anew here, without a way from where it was */
  land(time: number): void { this.last.set(this.now); this.time = time; this.row.length = this.hops.length = 0; this.way.begin(); }
}

const apart = (a: Float64Array, b: Float64Array, from: number, to: number): number => {
  let sum = 0;
  for (let i = from; i < to; i++) sum += (a[i]! - b[i]!) ** 2;
  return Math.sqrt(sum);
};
/** Adds the way from one turn to the other */
function turnOn(into: Float64Array, now: NonNullable<Thing['turn']>, last: Thing['turn']): void {
  if (last === undefined || typeof now !== typeof last) return;
  if (typeof now === 'number') { const d = now - (last as number); into[TURN]! += d - Math.round(d / (2 * Math.PI)) * 2 * Math.PI; return; }
  const [ax, ay, az, aw] = now as readonly [number, number, number, number], [bx, by, bz, bw] = last as readonly [number, number, number, number];
  const x = ax * bw - aw * bx - ay * bz + az * by, y = ay * bw - aw * by - az * bx + ax * bz, z = az * bw - aw * bz - ax * by + ay * bx, w = aw * bw + ax * bx + ay * by + az * bz;
  const s = Math.hypot(x, y, z), by2 = s < 1e-12 ? 0 : (2 * Math.atan2(s, Math.abs(w)) * (w < 0 ? -1 : 1)) / s;
  into[TURN]! += x * by2; into[TURN + 1]! += y * by2; into[TURN + 2]! += z * by2;
}
const isOut = ({ screen }: Thing, more: number): number => (screen ? Math.max(0, -screen[0], -screen[1], screen[0] - 1, screen[1] - 1) - more : 0);
const badNumber = (t: Thing): string | null => {
  if (!t.at.every(Number.isFinite) || t.at.length < 2) return 'place';
  if (!Number.isFinite(t.size) || t.size <= 0) return 'size';
  if (t.turn !== undefined && !(typeof t.turn === 'number' ? Number.isFinite(t.turn) : t.turn.length === 4 && t.turn.every(Number.isFinite))) return 'turn';
  if (t.opacity !== undefined && !Number.isFinite(t.opacity)) return 'opacity';
  return t.screen && !t.screen.every(Number.isFinite) ? 'place in the picture' : null;
};

/** How far the places in the middle are from where the two before and the two after them say that it belongs. A jump or a turn belongs to one of the two sides. */
function hopOf(places: readonly (readonly number[])[]): number {
  const n = places.length, [first, from] = places as [readonly number[], readonly number[]], to = places[n - 2]!, last = places[n - 1]!, far = (of: (i: number) => number): number => Math.hypot(of(0), of(1), of(2));
  const before = from.map((v, i) => v - first[i]!), after = last.map((v, i) => v - to[i]!);
  // Whoever turns back, speeds up or stops is not where they would have been: that much is not held against them
  const turned = far((i) => after[i]! - before[i]!), aside = far((i) => to[i]! - from[i]! - ((before[i]! + after[i]!) * (n - 3)) / 2);
  const off = places.slice(2, -2).map((at, k) => Math.min(far((i) => at[i]! - from[i]! - before[i]! * (k + 1)), far((i) => at[i]! - to[i]! + after[i]! * (n - 4 - k))));
  return Math.max(...off) - QUICKER * turned - aside;
}

export class Watch {
  readonly found: Seen[] = [];
  readonly kinds = new Set<string>();
  looked = 0;
  private tracks = new Map<string, Track>();
  private picture = 0;
  private fresh = true;
  private readonly bad = new Map<string, Seen>();

  private suspects: Suspect[] = [];

  /** step: seconds */
  constructor(private readonly limits: Readonly<Record<string, Limits>>, private readonly step: number) {}

  next(time: number, { things, cut, around }: Moment): void {
    this.picture++;
    if (cut) { this.tracks.clear(); this.fresh = true; }
    const ids = new Set<string>();
    for (const t of things) {
      if (ids.has(t.id)) throw new Broken(`Two things are called "${t.id}" in the same picture. Give every thing an id of its own.`);
      ids.add(t.id);
      this.kinds.add(t.kind);
      const bad = badNumber(t);
      if (bad) { this.goesOn(this.bad, t.id, time, () => ({ rule: 'no-number', thing: t.id, kind: t.kind, what: bad, from: time, until: time, found: NaN, limit: 0, unit: '' })); this.stays(t.id); continue; }
      if ((t.opacity ?? 1) > UNSEEN) this.thing(t, time, around);
    }
    for (const [id, track] of this.tracks) if (track.seen !== this.picture) this.missing(id, track, time);
    // An empty picture before the first thing is there is not one that something can suddenly come into
    if (this.tracks.size) this.fresh = false;
  }
  /** It is there, only nobody can say where */
  private stays(id: string): void { const track = this.tracks.get(id); if (track) track.seen = this.picture; }
  /** Whatever is still being waited for */
  end(): void { this.tracks.clear(); }

  private thing(t: Thing, time: number, around: Moment['around']): void {
    this.looked++;
    const old = this.tracks.get(t.id), track = old && old.kind === t.kind ? old : new Track(t.kind, time, time, this.fresh), { now } = track, limits = this.limits[t.kind] ?? {}, opacity = t.opacity ?? 1, before = now[OPACITY]!, wasAway = track.away;
    track.away = isOut(t, 0) > 0;
    if (track !== old) {
      this.tracks.set(t.id, track);
      for (let i = 0; i < 3; i++) now[i] = t.at[i] ?? 0;
    } else for (let i = 0; i < t.at.length; i++) {
      // The place goes on beyond the edge, so that nobody jumps who goes around
      const d = t.at[i]! - now[i]!, size = around?.[i];
      now[i]! += size ? d - Math.round(d / size) * size : d;
    }
    if (t.turn !== undefined) turnOn(now, t.turn, track.turn);
    now[SIZE] = t.size;
    now[OPACITY] = opacity;
    track.turn = t.turn;
    track.seen = this.picture;
    if (track !== old) {
      track.first = { opacity, size: t.size };
      // Nobody sees what happens beyond the edge: whoever comes in from there is not suddenly there
      if (track.away) track.told = true;
      for (let i = 0; i < ALL; i++) track.swings.push(new Swing(now[i]!));
      track.land(time);
    } else if (track.gone >= 0) {
      const away = time - track.gone;
      // Light that goes down to nothing and comes back softly is no flicker
      if (Math.min(before, opacity) > AT_ONCE && !wasAway && !track.away) this.tell(track, { rule: 'flicker', thing: t.id, what: 'was away', from: track.gone, until: time, found: away * 1000, limit: GONE * 1000, unit: 'ms' });
      track.gone = -1;
      track.land(time);
    } else track.fill(time, () => { this.jumps(t, track, limits); if (limits.hop !== undefined) this.hop(t, track, limits.hop); });
    this.goes(t, track, limits, time);
    this.swings(t, track, limits, time);
    this.words(t, track, time);
    this.edges(t, track, limits, time);
    if (!track.told && track.row.length === CELLS) this.came(t.id, track);
  }

  private tell(track: Track, seen: Omit<Seen, 'kind'>): Seen { const all = { ...seen, kind: track.kind }; this.found.push(all); return all; }
  /** One finding for as long as it goes on */
  private goesOn(open: Map<string, Seen>, key: string, time: number, make: () => Seen): Seen {
    const there = open.get(key);
    if (there && time - there.until <= CALM) { there.until = time; return there; }
    const seen = make();
    open.set(key, seen);
    this.found.push(seen);
    return seen;
  }

  private swings({ id, size }: Thing, track: Track, limits: Limits, time: number): void {
    const place = limits.back ?? size / 100, turn = (limits.backTurn ?? 0.5) / DEGREES;
    for (let i = 0; i < ALL; i++) {
      const light = i === OPACITY, turns = i >= TURN && i < SIZE, seen = light ? 0.3 : turns ? turn : i === SIZE ? size / 20 : place, swing = track.swings[i]!;
      if (!swing.next(track.now[i]!, seen, time, light ? FLASHES : SHAKES)) continue;
      // One finding for each sort: a small one must not stand for a large one of another unit
      const sort = light ? 'light' : turns ? 'turn' : i === SIZE ? 'size' : 'place', by = turns ? DEGREES : 1, open = this.goesOn(track.open, sort, time, () => ({ rule: light ? 'flicker' : 'back-and-forth', thing: id, kind: track.kind, what: NAMES[i]!, from: swing.leg.first, until: time, found: 0, limit: seen * by, unit: turns ? 'degrees' : '' }));
      if (swing.leg.long * by > open.found) { open.found = swing.leg.long * by; open.what = NAMES[i]!; }
    }
  }

  private jumps({ id, size }: Thing, track: Track, limits: Limits): void {
    const { row } = track;
    if (track.quiet > 0) { track.quiet--; return; }
    if (row.length < CELLS) return;
    const [a, b, middle, d, e] = row as [Float64Array, Float64Array, Float64Array, Float64Array, Float64Array], at = track.cell - 2 * CELL;
    for (const [from, to, most, by, unit] of [[0, TURN, limits.jump ?? size / 2, 1, ''], [TURN, SIZE, (limits.jumpTurn ?? 45) / DEGREES, DEGREES, 'degrees'], [SIZE, OPACITY, middle[SIZE]! / 2, 1, '']] as const) {
      const far = apart(b, d, from, to) - 2 * QUICKER * Math.max(apart(a, b, from, to), apart(d, e, from, to));
      if (far <= most) continue;
      this.tell(track, { rule: 'jump', thing: id, what: from === 0 ? 'place' : NAMES[from]!, from: at, until: at, found: far * by, limit: most * by, unit });
      track.quiet = CELLS - 1;
    }
  }

  /** Somewhere else for one step and then where it would have been without that */
  private hop({ id }: Thing, track: Track, most: number): void {
    const { hops, row, cell } = track;
    hops.push(Array.from(row[row.length - 1]!.subarray(0, TURN)));
    if (hops.length > HOP_CELLS) hops.shift();
    for (const long of HOPS) {
      const first = hops.length - long - 4;
      if (first < 0) continue;
      const off = hopOf(hops.slice(first)), until = cell - 2 * CELL;
      if (off <= most) continue;
      const open = this.goesOn(track.open, 'hop', until, () => ({ rule: 'hop', thing: id, kind: track.kind, what: 'place', from: until - (long - 1) * CELL, until, found: 0, limit: most, unit: '' }));
      open.found = Math.max(open.found, off);
    }
  }

  /** Only remembered: whether it is a fault says the same play with one picture for each step */
  private goes({ id, size }: Thing, track: Track, limits: Limits, time: number): void {
    if (track.away) { track.way.begin(); return; }
    const suspect = track.way.add(time, track.now, limits.uneven ?? limits.back ?? size / 100, this.step);
    if (suspect) this.suspects.push({ id, kind: track.kind, ...suspect });
  }
  /** Things that seem to go unevenly */
  get suspected(): string[] { return this.suspects.map((s) => s.id); }
  judge(steps: EvenSteps): void {
    const open = new Map<string, Seen>();
    for (const s of this.suspects) {
      if (!steps.confirms(s, this.step)) continue;
      const { times } = s.trail, until = times[times.length - 1]!, seen = this.goesOn(open, s.id, times[0]!, () => ({ rule: 'uneven', thing: s.id, kind: s.kind, what: 'place', from: times[0]!, until, found: 0, limit: s.limit, unit: '' }));
      seen.until = until;
      if (s.found > seen.found) Object.assign(seen, { found: s.found, limit: s.limit });
    }
    this.suspects = [];
  }

  private words({ id, text }: Thing, track: Track, time: number): void {
    if (text === track.text) return;
    if (text !== undefined && text === track.textBefore && time - track.textSince <= GONE) this.goesOn(track.open, 'text', time, () => ({ rule: 'flicker', thing: id, kind: track.kind, what: 'text', from: track.textSince, until: time, found: (time - track.textSince) * 1000, limit: GONE * 1000, unit: 'ms' }));
    track.textBefore = track.text;
    track.text = text;
    track.textSince = time;
  }

  private edges(t: Thing, track: Track, limits: Limits, time: number): void {
    const out = isOut(t, limits.outside ?? 0);
    if (out <= 0) { track.outside = -1; return; }
    if (track.outside < 0) track.outside = time;
    if (time - track.outside < OUTSIDE) return;
    const open = this.goesOn(track.open, 'outside', time, () => ({ rule: 'outside', thing: t.id, kind: track.kind, what: 'place', from: track.outside, until: time, found: 0, limit: (limits.outside ?? 0) * 100, unit: '% of the picture' }));
    open.found = Math.max(open.found, (out + (limits.outside ?? 0)) * 100);
  }

  /** It is there for a moment: has it faded in or grown? */
  private came(id: string, track: Track): void {
    track.told = true;
    const { opacity, size } = track.first, there = opacity * Math.min(1, size / track.now[SIZE]!);
    if (there > AT_ONCE) this.tell(track, { rule: 'suddenly-there', thing: id, what: 'opacity and size', from: track.born, until: track.born, found: there * 100, limit: AT_ONCE * 100, unit: '%' });
  }
  private missing(id: string, track: Track, time: number): void {
    if (track.gone < 0) track.gone = time;
    if (time - track.gone <= GONE) return;
    this.tracks.delete(id);
    if (!track.told) this.came(id, track);
    if (track.outside >= 0 || track.away) return;
    const { now, row } = track, there = now[OPACITY]! * Math.min(1, now[SIZE]! / (row[0]?.[SIZE] ?? now[SIZE]!));
    if (there > AT_ONCE) this.tell(track, { rule: 'suddenly-gone', thing: id, what: 'opacity and size', from: track.gone, until: track.gone, found: there * 100, limit: AT_ONCE * 100, unit: '%' });
  }
}
