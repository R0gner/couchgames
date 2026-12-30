/** Plays every game that is worth keeping at several picture rates and says what looks wrong, as data */
import { CHANCE, Chance } from './chance';
import { EvenSteps } from './even';
import { Broken, type Exception, type Happened, type Moment, type Recording, type Rule, type Subject } from './game';
import { Inputs } from './play';
import { Watch, type Seen } from './watch';

/** Pictures per second of the screens there are */
export const RATES = [60, 75, 144, 165] as const;
/** The same fault at another rate is not another one, if it is that close: seconds */
const SAME = 0.5, WITHIN = 0.25;

export interface Finding {
  rule: Rule;
  /** Id of the thing, name of the count, or which exception */
  thing: string;
  kind: string;
  /** What of it: place, x, turn, size, opacity, text */
  what: string;
  play: string;
  /** Pictures per second at which it was seen. The rest is said of the first one. */
  rates: number[];
  /** Rows of chance with which it was seen, in the order they were played */
  chances: number[];
  /** So many steps were done, from the first time to the last */
  step: number;
  until: number;
  /** As much as it was, what is fine, and the most it was at any rate and with any chance */
  found: number;
  worst: number;
  limit: number;
  unit: string;
}
export interface Report {
  game: string;
  findings: Finding[];
  /** What was found and is declared as an exception, how often, and the most of it there was: a limit belongs just above. Left out: there was nothing of that sort. */
  excepted: { reason: string; rule: Rule; thing: string; times: number; most?: number; mostTurn?: number }[];
  checked: { plays: number; rates: number[]; chances: number[]; pictures: number; things: number };
  /** The highest there was of every count */
  most: Record<string, number>;
}
export interface Options {
  plays?: readonly string[];
  rates?: readonly number[];
  /** Which row of numbers Math.random() gives while a play begins and runs. Several: everything is played with each of them, for limits that have to hold for all. Default: 1 */
  chance?: number | readonly number[];
}

/** Real seconds of the next picture: a browser is never quite even */
const lasts = (picture: number, rate: number): number => (1 / rate) * (1 + 0.04 * Math.sin(picture * 7.3));
/** Not a screen, but exactly one step in every picture. The first one is a little longer, so that nothing depends on the last digit of a sum. */
const EVEN = 0;
/** So many steps are due after so many seconds */
const stepsIn = (seconds: number, step: number): number => Math.floor((seconds * 1000) / step + 1e-4);

/** Every picture of one play, as a screen with so many pictures per second gets them */
export async function* pictures<I>(subject: Subject<I>, name: string, rate: number, row = CHANCE): AsyncGenerator<{ time: number; step: number; moment: Moment }, void, void> {
  const recording = recordingOf(subject, name), chance = new Chance(row), play = await chance.beginning(() => subject.begin({ seed: recording.seed, setup: recording.setup, pictures: true }));
  try {
    if (!play.picture) throw new Broken(`${subject.name} has no picture(): it can be compared, but there is nothing to look at.`);
    const said = new Inputs(play, recording.inputs);
    for (let picture = 0, time = 0, step = 0; step < recording.steps; picture++) {
      let seconds = rate === EVEN ? ((picture ? 1 : 1.1) * subject.step) / 1000 : lasts(picture, rate);
      const due = stepsIn(time + seconds, subject.step), until = said.between(step, due);
      // Two steps in one picture, and something new counts only from the second one on: the picture comes a little earlier, so that the
      // game goes on in the same way at every rate
      if (until < due) seconds = ((until + 0.5) * subject.step) / 1000 - time;
      time += seconds;
      const from = step;
      step = until;
      yield { time, step, moment: chance.during(() => { if (until > from) said.until(until - 1); return play.picture!(seconds); }) };
    }
  } finally { chance.during(() => play.end?.()); }
}
function recordingOf<I>({ name: game, plays }: Subject<I>, name: string): Recording<I> {
  const there = plays[name];
  if (!there) throw new Broken(`There is no play "${name}", only ${Object.keys(plays).join(', ') || 'none at all'}.`);
  if (there.game !== game) throw new Broken(`The play "${name}" is one of ${there.game}, not of ${game}.`);
  return there;
}

/** Metres and degrees are never held against the same number. With only one of the two limits the other sort is not meant at all. */
function small({ most, mostTurn }: Exception, { found, unit }: Seen): boolean {
  if (most === undefined && mostTurn === undefined) return true;
  const limit = unit === 'degrees' ? mostTurn : most;
  return limit !== undefined && found <= limit;
}
/** An event, by the steps in which it counts */
/** When which event was about which thing. There may be hundreds in every picture. */
class Heard {
  private readonly names = new Map<string, Map<string | undefined, number[]>>();
  add({ name, of }: Happened, time: number): void {
    let things = this.names.get(name);
    if (!things) this.names.set(name, (things = new Map()));
    for (const id of of ?? [undefined]) { const times = things.get(id); if (times) times.push(time); else things.set(id, [time]); }
  }
  /** One after the other */
  of(name: string, thing: string): readonly number[] {
    const things = this.names.get(name), all = things?.get(undefined) ?? [], own = things?.get(thing) ?? [];
    return all.length && own.length ? [...all, ...own].sort((a, b) => a - b) : all.length ? all : own;
  }
}
function covers(e: Exception, f: Seen, play: string, step: number, events: Heard, steps: (time: number) => number): boolean {
  if (e.rule !== f.rule || (e.play !== undefined && e.play !== play) || (e.kind !== undefined ? e.kind !== f.kind : e.id !== f.thing) || !small(e, f)) return false;
  // What goes on for longer than it was declared for is found
  if (e.on === undefined) return steps(f.from) >= e.from && steps(f.until) <= e.to;
  // A little before it: what is measured begins there. Whatever is said again before it is over goes on.
  const early = Math.max(e.before ?? 0, 2 * step), late = (e.within ?? WITHIN) + step;
  let from = NaN, until = NaN;
  for (const time of events.of(e.on, f.thing)) {
    if (!(time - early <= until)) from = time - early;
    until = time + late;
    if (f.from >= from && f.until <= until) return true;
  }
  return false;
}
const nameOf = (e: Exception): string => `${e.rule} of ${e.kind !== undefined ? `every ${e.kind}` : `"${e.id}"`}${e.play === undefined ? '' : ` in "${e.play}"`}, ${e.on === undefined ? `steps ${e.from} to ${e.to}` : `at "${e.on}"`}`;

export async function check<I>(subject: Subject<I>, options: Options = {}): Promise<Report> {
  const plays = options.plays ?? Object.keys(subject.plays), rates = options.rates ?? RATES, chances = [options.chance ?? CHANCE].flat() as readonly number[], exceptions = subject.exceptions ?? [], limits = { ...subject.counts };
  if (!plays.length || !rates.length) throw new Broken(`${subject.name} has no plays, so nothing would be checked.`);
  if (!chances.length || !chances.every(Number.isSafeInteger)) throw new Broken('Chance has to be a whole number, or several of them.');
  if (!Object.keys(subject.kinds).length) throw new Broken(`${subject.name} names no kinds. Say at least which one has to be seen, { player: {} } for example.`);
  for (const e of exceptions) if (!e.reason?.trim()) throw new Broken(`The exception for ${nameOf(e)} has no reason.`);
  const findings: Finding[] = [], used = exceptions.map((): { times: number; most?: number; mostTurn?: number } => ({ times: 0 })), told = new Map<Finding, Set<string>>(), kinds = new Set<string>(), most: Record<string, number> = {}, checked = { plays: plays.length, rates: [...rates], chances: [...chances], pictures: 0, things: 0 };
  const steps = (time: number): number => stepsIn(time, subject.step), length = subject.step / 1000;
  const add = (f: Seen, play: string, rate: number, chance: number): void => {
    const run = `${rate} ${chance}`, step = steps(f.from), until = steps(f.until);
    const same = findings.find((o) => o.rule === f.rule && o.thing === f.thing && o.play === play && o.unit === f.unit && (o.what === 'size') === (f.what === 'size') && !told.get(o)!.has(run) && step <= o.until + SAME / length && until >= o.step - SAME / length);
    if (same) {
      told.get(same)!.add(run);
      if (!same.rates.includes(rate)) same.rates.push(rate);
      if (!same.chances.includes(chance)) same.chances.push(chance);
      same.worst = Math.max(same.worst, f.found);
      return;
    }
    const finding: Finding = { rule: f.rule, thing: f.thing, kind: f.kind, what: f.what, play, rates: [rate], chances: [chance], step, until, found: f.found, worst: f.found, limit: f.limit, unit: f.unit };
    findings.push(finding);
    told.set(finding, new Set([run]));
  };
  const look = async (play: string, rate: number, chance: number): Promise<{ rate: number; watch: Watch; events: Heard; over: Map<string, Seen> }> => {
    const watch = new Watch(subject.kinds, length), events = new Heard(), over = new Map<string, Seen>();
    for await (const { time, moment } of pictures(subject, play, rate, chance)) {
      checked.pictures++;
      for (const e of moment.events ?? []) events.add(e, time);
      const counts: Readonly<Record<string, number>> = { ...moment.counts, things: moment.things.length };
      for (const name in counts) {
        const n = counts[name]!, limit = limits[name];
        most[name] = Math.max(most[name] ?? 0, n);
        if (limit === undefined || n <= limit) continue;
        const there = over.get(name);
        if (there) { there.until = time; there.found = Math.max(there.found, n); } else over.set(name, { rule: 'count', thing: name, kind: name, what: 'number', from: time, until: time, found: n, limit, unit: '' });
      }
      watch.next(time, moment);
    }
    watch.end();
    checked.things += watch.looked;
    for (const k of watch.kinds) kinds.add(k);
    return { rate, watch, events, over };
  };
  for (const play of plays) for (const chance of chances) {
    const looks = [];
    for (const rate of rates) looks.push(await look(play, rate, chance));
    const suspected = new Set(looks.flatMap(({ watch }) => watch.suspected));
    if (suspected.size) {
      const even = new EvenSteps(suspected);
      for await (const { time, moment } of pictures(subject, play, EVEN, chance)) even.next(time, moment);
      for (const { watch } of looks) watch.judge(even);
    }
    for (const { rate, watch, events, over } of looks) for (const f of [...watch.found, ...over.values()]) {
      const by = exceptions.findIndex((e) => covers(e, f, play, length, events, steps));
      if (by < 0) { add(f, play, rate, chance); continue; }
      const u = used[by]!, sort = f.unit === 'degrees' ? 'mostTurn' : 'most';
      u.times++;
      u[sort] = Math.max(u[sort] ?? 0, f.found);
    }
  }
  if (!checked.things) throw new Broken(`Not a single thing was seen in ${checked.pictures} pictures of ${subject.name}: picture() gives an empty list.`);
  const whole = plays.length === Object.keys(subject.plays).length && RATES.every((r) => rates.includes(r)), missing = Object.keys(subject.kinds).filter((k) => !kinds.has(k) && !subject.kinds[k]!.rare), uncounted = Object.keys(limits).filter((c) => !(c in most));
  if (uncounted.length) throw new Broken(`There is a limit for ${uncounted.join(', ')}, but no picture says how many there are.`);
  // Only a part was played: then nobody knows whether the rest is still needed
  if (whole) {
    if (missing.length) throw new Broken(`No ${missing.join(', no ')} was seen in any play, so nothing says that they are fine. Is the adapter looking at the right place, or is a play missing in which there is one?`);
    exceptions.forEach((e, i) => { if (!used[i]!.times) findings.push({ rule: 'unused-exception', thing: nameOf(e), kind: e.kind ?? '', what: e.reason, play: e.play ?? '', rates: [], chances: [], step: 0, until: 0, found: 0, worst: 0, limit: 1, unit: '' }); });
  }
  return { game: subject.name, findings, excepted: exceptions.flatMap((e, i) => (used[i]!.times ? [{ reason: e.reason, rule: e.rule, thing: e.kind ?? e.id!, ...used[i]! }] : [])), checked, most };
}
