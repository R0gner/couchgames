/** Plays every game that is worth keeping at several picture rates and says what looks wrong, as data */
import { Broken, type Exception, type Moment, type Recording, type Rule, type Subject } from './game';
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
  /** So many steps were done, from the first time to the last */
  step: number;
  until: number;
  /** As much as it was, and what is fine */
  found: number;
  limit: number;
  unit: string;
}
export interface Report {
  game: string;
  findings: Finding[];
  /** What was found and is declared as an exception, how often */
  excepted: { reason: string; rule: Rule; thing: string; times: number }[];
  checked: { plays: number; rates: number[]; pictures: number; things: number };
  /** The highest there was of every count */
  most: Record<string, number>;
}
export interface Options { plays?: readonly string[]; rates?: readonly number[] }

/** Real seconds of the next picture: a browser is never quite even */
const lasts = (picture: number, rate: number): number => (1 / rate) * (1 + 0.04 * Math.sin(picture * 7.3));
/** So many steps are due after so many seconds */
const stepsIn = (seconds: number, step: number): number => Math.floor((seconds * 1000) / step + 1e-4);

/** Every picture of one play, as a screen with so many pictures per second gets them */
export async function* pictures<I>(subject: Subject<I>, name: string, rate: number): AsyncGenerator<{ time: number; step: number; moment: Moment }, void, void> {
  const recording = recordingOf(subject, name), play = await subject.begin({ seed: recording.seed, setup: recording.setup, pictures: true });
  try {
    if (!play.picture) throw new Broken(`${subject.name} has no picture(): it can be compared, but there is nothing to look at.`);
    const said = new Inputs(play, recording.inputs);
    for (let picture = 0, time = 0, step = 0; step < recording.steps; picture++) {
      let seconds = lasts(picture, rate);
      const due = stepsIn(time + seconds, subject.step), until = said.between(step, due);
      // Two steps in one picture, and something new counts only from the second one on: the picture comes a little earlier, so that the
      // game goes on in the same way at every rate
      if (until < due) seconds = ((until + 0.5) * subject.step) / 1000 - time;
      time += seconds;
      if (until > step) said.until(until - 1);
      step = until;
      yield { time, step, moment: play.picture(seconds) };
    }
  } finally { play.end?.(); }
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
interface Stretch { name: string; of?: readonly string[]; time: number }
function covers(e: Exception, f: Seen, play: string, step: number, events: readonly Stretch[], steps: (time: number) => number): boolean {
  if (e.rule !== f.rule || (e.play !== undefined && e.play !== play) || (e.kind !== undefined ? e.kind !== f.kind : e.id !== f.thing) || !small(e, f)) return false;
  // What goes on for longer than it was declared for is found
  if (e.on === undefined) return steps(f.from) >= e.from && steps(f.until) <= e.to;
  // A little before it: what is measured begins there
  return events.some((h) => h.name === e.on && (!h.of || h.of.includes(f.thing)) && f.from >= h.time - Math.max(e.before ?? 0, 2 * step) && f.until <= h.time + (e.within ?? WITHIN) + step);
}
const nameOf = (e: Exception): string => `${e.rule} of ${e.kind !== undefined ? `every ${e.kind}` : `"${e.id}"`}${e.play === undefined ? '' : ` in "${e.play}"`}, ${e.on === undefined ? `steps ${e.from} to ${e.to}` : `at "${e.on}"`}`;

export async function check<I>(subject: Subject<I>, options: Options = {}): Promise<Report> {
  const plays = options.plays ?? Object.keys(subject.plays), rates = options.rates ?? RATES, exceptions = subject.exceptions ?? [], limits = { ...subject.counts };
  if (!plays.length || !rates.length) throw new Broken(`${subject.name} has no plays, so nothing would be checked.`);
  if (!Object.keys(subject.kinds).length) throw new Broken(`${subject.name} names no kinds. Say at least which one has to be seen, { player: {} } for example.`);
  for (const e of exceptions) if (!e.reason?.trim()) throw new Broken(`The exception for ${nameOf(e)} has no reason.`);
  const findings: Finding[] = [], used = exceptions.map(() => 0), kinds = new Set<string>(), most: Record<string, number> = {}, checked = { plays: plays.length, rates: [...rates], pictures: 0, things: 0 };
  const steps = (time: number): number => stepsIn(time, subject.step), length = subject.step / 1000;
  const add = (f: Seen, play: string, rate: number): void => {
    const step = steps(f.from), until = steps(f.until);
    const same = findings.find((o) => o.rule === f.rule && o.thing === f.thing && o.play === play && o.unit === f.unit && (o.what === 'size') === (f.what === 'size') && !o.rates.includes(rate) && step <= o.until + SAME / length && until >= o.step - SAME / length);
    if (same) { same.rates.push(rate); return; }
    findings.push({ rule: f.rule, thing: f.thing, kind: f.kind, what: f.what, play, rates: [rate], step, until, found: f.found, limit: f.limit, unit: f.unit });
  };
  for (const play of plays) for (const rate of rates) {
    const watch = new Watch(subject.kinds), events: Stretch[] = [], over = new Map<string, Seen>();
    for await (const { time, moment } of pictures(subject, play, rate)) {
      checked.pictures++;
      for (const e of moment.events ?? []) events.push({ ...e, time });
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
    for (const f of [...watch.found, ...over.values()]) {
      const by = exceptions.findIndex((e) => covers(e, f, play, length, events, steps));
      if (by < 0) add(f, play, rate); else used[by]!++;
    }
  }
  if (!checked.things) throw new Broken(`Not a single thing was seen in ${checked.pictures} pictures of ${subject.name}: picture() gives an empty list.`);
  const whole = plays.length === Object.keys(subject.plays).length && RATES.every((r) => rates.includes(r)), missing = Object.keys(subject.kinds).filter((k) => !kinds.has(k)), uncounted = Object.keys(limits).filter((c) => !(c in most));
  if (uncounted.length) throw new Broken(`There is a limit for ${uncounted.join(', ')}, but no picture says how many there are.`);
  // Only a part was played: then nobody knows whether the rest is still needed
  if (whole) {
    if (missing.length) throw new Broken(`No ${missing.join(', no ')} was seen in any play, so nothing says that they are fine. Is the adapter looking at the right place, or is a play missing in which there is one?`);
    exceptions.forEach((e, i) => { if (!used[i]) findings.push({ rule: 'unused-exception', thing: nameOf(e), kind: e.kind ?? '', what: e.reason, play: e.play ?? '', rates: [], step: 0, until: 0, found: 0, limit: 1, unit: '' }); });
  }
  return { game: subject.name, findings, excepted: exceptions.flatMap((e, i) => (used[i] ? [{ reason: e.reason, rule: e.rule, thing: e.kind ?? e.id!, times: used[i]! }] : [])), checked, most };
}
