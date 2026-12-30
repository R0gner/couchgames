/**
 * Whether something that goes evenly is drawn evenly. The rules go on in steps and the screen shows pictures, and whoever draws a step as
 * it is, or blends from the wrong moment, is a little too far or not far enough, depending on where between two steps a picture lies.
 * Nothing else depends on that: a push, a turn or a brake comes when it comes.
 */
import type { Moment } from './game';

/** Seconds that are looked at in one go, and how often */
const LOOKED = 0.4, AGAIN = 0.1;
/** Steps around a picture whose middle says where it should be. At 75, 90, 100, 120, 144 and 165 pictures per second they begin again after so many, or nearly. */
const AROUND = 4;
/** Parts of a step: less than the first is not worth mentioning. Nobody who goes evenly goes further back than the second. */
const PART = 0.25, BACK = 0.1;
/** So many times quicker within the stretch is somebody who sets off or brakes */
const SAME_SPEED = 1.7;
/** 0: how far off it is comes only from where the picture lies between two steps, 1: it has nothing to do with it */
const BY_CHANCE = 0.35;
const FEWEST = 8;

/** Where something was, one row of three numbers for each time */
export interface Trail { times: number[]; places: number[] }
/** part: so many steps between too far and not far enough, way: how far it goes in one step, steady: it goes on at about the same speed */
interface Off { part: number; way: number; steady: boolean; byChance: number }

/** The place and the sum of all places until then, at a time between the pictures k and k + 1 */
function between({ times, places }: Trail, sums: Float64Array, k: number, time: number, i: number): [place: number, sum: number] {
  const from = times[k]!, long = times[k + 1]! - from, a = places[3 * k + i]!, place = long > 0 ? a + ((places[3 * k + 3 + i]! - a) * (time - from)) / long : a;
  return [place, sums[3 * k + i]! + ((time - from) * (a + place)) / 2];
}
/** How far every place is ahead of the middle of those around it, and whether that comes from where the picture lies between two steps */
function offOf(trail: Trail, step: number): Off | null {
  const { times, places } = trail, n = times.length, sums = new Float64Array(3 * n), half = (AROUND * step) / 2, seen: { off: number; phase: number }[] = [], ways: number[] = [], v = [0, 0, 0], middle = [0, 0, 0];
  for (let k = 1; k < n; k++) for (let i = 0; i < 3; i++) sums[3 * k + i] = sums[3 * k - 3 + i]! + ((times[k]! - times[k - 1]!) * (places[3 * k + i]! + places[3 * k - 3 + i]!)) / 2;
  let a = 0, b = 0, back = 0;
  for (let k = 1; k < n; k++) {
    const from = times[k]! - half, to = times[k]! + half;
    if (from < times[0]!) continue;
    if (to >= times[n - 1]!) break;
    while (times[a + 1]! <= from) a++;
    while (times[b + 1]! <= to) b++;
    for (let i = 0; i < 3; i++) {
      const [first, before] = between(trail, sums, a, from, i), [last, after] = between(trail, sums, b, to, i);
      v[i] = last - first;
      middle[i] = (after - before) / (2 * half);
    }
    const far = Math.hypot(...v), way = far / AROUND;
    if (!way) return null;
    let off = 0, went = 0;
    for (let i = 0; i < 3; i++) { off += (places[3 * k + i]! - middle[i]!) * v[i]!; went += (places[3 * k + i]! - places[3 * k - 3 + i]!) * v[i]!; }
    seen.push({ off: off / far / way, phase: (times[k]! / step + 1e-6) % 1 });
    ways.push(way);
    back = Math.min(back, went / far / way);
  }
  if (seen.length < FEWEST) return null;
  // One after the other from step to step: if that is what it comes from, neighbours are nearly the same
  seen.sort((x, y) => x.phase - y.phase);
  ways.sort((x, y) => x - y);
  const mean = seen.reduce((sum, { off }) => sum + off, 0) / seen.length;
  let all = 0, apart = 0;
  seen.forEach(({ off }, i) => { all += (off - mean) ** 2; if (i) apart += (off - seen[i - 1]!.off) ** 2; });
  return { part: Math.sqrt((12 * all) / seen.length), way: ways[ways.length >> 1]!, steady: back >= -BACK && ways[ways.length - 1]! <= SAME_SPEED * ways[0]!, byChance: all > 0 ? apart / (2 * all) : 1 };
}

/** A stretch in which something was drawn unevenly, as it looks */
export interface Suspect { id: string; kind: string; found: number; limit: number; part: number; trail: Trail }

/** The last places of one thing */
export class Way {
  private trail: Trail = { times: [], places: [] };
  private next = 0;
  begin(): void { this.trail = { times: [], places: [] }; this.next = 0; }
  /** Says what is wrong with the stretch that ends here, if it is time to look again */
  add(time: number, now: ArrayLike<number>, limit: number, step: number): Omit<Suspect, 'id' | 'kind'> | null {
    const { times, places } = this.trail, long = LOOKED + AROUND * step;
    times.push(time);
    places.push(now[0]!, now[1]!, now[2]!);
    this.next ||= time + long;
    if (time < this.next) return null;
    this.next = time + AGAIN;
    let old = 0, far = 0;
    while (times[old + 1]! <= time - long) old++;
    times.splice(0, old);
    places.splice(0, 3 * old);
    for (let k = 3; k < places.length; k++) far += Math.abs(places[k]! - places[k - 3]!);
    // Most things stand still, or are so slow that nobody would see it
    if ((far * step) / long < limit / 2) return null;
    const off = offOf(this.trail, step);
    if (!off?.steady || off.byChance >= BY_CHANCE || off.part < PART || off.part * off.way <= limit) return null;
    return { found: off.part * off.way, limit, part: off.part, trail: { times: times.slice(), places: places.slice() } };
  }
}

/**
 * The same play with exactly one picture for each step. Somebody who takes a smaller step every fourth or fifth time looks just like
 * a fault at one of the rates, but does so here as well: then the rules want it.
 */
export class EvenSteps {
  private readonly trails = new Map<string, Trail[]>();
  private readonly last = new Map<string, number>();
  private picture = 0;
  constructor(private readonly ids: ReadonlySet<string>) {}
  next(time: number, { things, cut, around }: Moment): void {
    this.picture++;
    if (cut) this.last.clear();
    for (const { id, at } of things) {
      if (!this.ids.has(id) || !at.every(Number.isFinite)) continue;
      const all = this.trails.get(id) ?? [], goesOn = this.last.get(id) === this.picture - 1;
      this.trails.set(id, all);
      if (!goesOn) all.push({ times: [], places: [] });
      const { times, places } = all[all.length - 1]!, before = places.slice(-3);
      for (let i = 0; i < 3; i++) {
        const v = at[i] ?? 0, size = around?.[i], d = v - (before[i] ?? v);
        places.push(size ? v - Math.round(d / size) * size : v);
      }
      times.push(time);
      this.last.set(id, this.picture);
    }
  }
  /** true: here it goes evenly, so it is only the picture. Whoever is not there here is left alone. */
  confirms({ id, part, trail: { times } }: Suspect, step: number): boolean {
    const there = this.trails.get(id)?.find((t) => t.times[0]! <= times[0]! && t.times[t.times.length - 1]! >= times[times.length - 1]!);
    if (!there) return false;
    const places: number[] = [];
    let k = 0;
    for (const time of times) {
      while (k < there.times.length - 2 && there.times[k + 1]! <= time) k++;
      const from = there.times[k]!, f = (time - from) / (there.times[k + 1]! - from);
      for (let i = 0; i < 3; i++) places.push(there.places[3 * k + i]! + (there.places[3 * k + 3 + i]! - there.places[3 * k + i]!) * f);
    }
    const off = offOf({ times, places }, step);
    return !!off && off.part < part / 2;
  }
}
