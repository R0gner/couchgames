/** Playing without a clock, writing down what was played, and the first difference between two games that should be the same */
import type { Game, Rules } from '../net/game';
import { Broken, type Play, type Recording, type Start, type Subject } from './game';

/** Hands on what was recorded, in order */
export class Inputs<I> {
  private next = 0;
  constructor(private readonly play: Play<I>, private readonly inputs: Recording<I>['inputs']) {}
  /** The first step from here up to there that something new counts in and that is not the very next one. Otherwise `to`. */
  between(from: number, to: number): number {
    for (let i = this.next; i < this.inputs.length && this.inputs[i]![0] < to; i++) if (this.inputs[i]![0] > from) return this.inputs[i]![0];
    return to;
  }
  /** Everything that counts before this step is done */
  until(step: number): void {
    for (let i = this.inputs[this.next]; i && i[0] <= step; i = this.inputs[++this.next]) {
      if (!this.play.input) throw new Broken('There are inputs in the recording, but the game has no input().');
      this.play.input(i[1]);
    }
  }
}

export interface Recorder<I> { seed: number; steps: number; version: string; setup?: unknown; /** What the devices say before this step. undefined: nothing new */ input?(step: number, play: Play<I>): I | undefined }
/** Plays a game once and writes it down. The same input function has to say the same again: its chance comes from the seed. */
export async function record<I>(subject: Subject<I>, { seed, steps, version, setup, input }: Recorder<I>): Promise<Recording<I>> {
  const play = await subject.begin({ seed, setup, pictures: false }), inputs: [number, I][] = [];
  try {
    for (let step = 0; step < steps; step++) {
      const said = input?.(step, play);
      if (said !== undefined) { inputs.push([step, said]); play.input?.(said); }
      play.step();
    }
  } finally { play.end?.(); }
  return { game: subject.name, version, seed, steps, ...(setup !== undefined && { setup }), inputs };
}
/** As a small file: one line for each input */
export const write = ({ inputs, ...about }: Recording): string => `${JSON.stringify(about).slice(0, -1)},"inputs":[${inputs.map((i) => `\n${JSON.stringify(i)}`).join(',')}\n]}\n`;
/** From a file, or from what a bundler has made of it */
export function read<I = unknown>(from: unknown): Recording<I> {
  let r: Partial<Recording<I>>;
  try { r = (typeof from === 'string' ? JSON.parse(from) : from) as Partial<Recording<I>>; } catch (e) { throw new Broken(`This is no recording: ${(e as Error).message}`); }
  const whole = (n: unknown): boolean => Number.isInteger(n) && (n as number) >= 0;
  if (!r || typeof r !== 'object' || typeof r.game !== 'string' || typeof r.version !== 'string' || !Number.isFinite(r.seed) || !whole(r.steps) || !r.steps || !Array.isArray(r.inputs)) throw new Broken('This is no recording: it needs game, version, seed, steps (at least 1) and inputs.');
  let last = 0;
  for (const i of r.inputs as unknown[]) {
    if (!Array.isArray(i) || i.length !== 2 || !whole(i[0]) || i[0] < last || i[0] >= r.steps) throw new Broken(`This is no recording: inputs are [step, input], in order and before step ${r.steps}, and one is ${JSON.stringify(i)?.slice(0, 60)}.`);
    last = i[0];
  }
  return r as Recording<I>;
}

export interface Change { path: string; before: unknown; after: unknown }
/** What is different, at most so many. Numbers are compared exactly, also 0 and -0. */
export function changes(before: unknown, after: unknown, most = 10, path = '', out: Change[] = []): Change[] {
  if (out.length >= most || Object.is(before, after)) return out;
  const differs = (): Change[] => { out.push({ path: path || 'the state', before, after }); return out; };
  if (typeof before !== 'object' || typeof after !== 'object' || !before || !after) return differs();
  const kind = Object.prototype.toString.call(before);
  if (kind !== Object.prototype.toString.call(after)) return differs();
  if (before instanceof Map && after instanceof Map) return within(before, after, [...before.keys()], [...after.keys()], (m, k) => m.get(k), (k) => `${path}.get(${JSON.stringify(k)})`, most, out);
  if (before instanceof Set && after instanceof Set) return changes([...before], [...after], most, path, out);
  if (kind === '[object Date]' || kind === '[object ArrayBuffer]') throw new Broken(`${path || 'The state'} is a ${kind.slice(8, -1)}: state() has to give plain data.`);
  const list = Array.isArray(before) || ArrayBuffer.isView(before);
  return within(before as Record<string, unknown>, after as Record<string, unknown>, Object.keys(before), Object.keys(after), (o, k) => o[k], (k) => (list ? `${path}[${k}]` : path ? `${path}.${k}` : k), most, out);
}
function within<T, K>(before: T, after: T, own: K[], other: K[], get: (of: T, key: K) => unknown, name: (key: K) => string, most: number, out: Change[]): Change[] {
  const there = new Set(own);
  for (const key of [...own, ...other.filter((k) => !there.has(k))]) {
    if (out.length >= most) break;
    changes(get(before, key), get(after, key), most, name(key), out);
  }
  return out;
}

/** step: so many steps were done when it was seen first, 0 is the beginning. changes: at most ten. */
export interface Difference { step: number; changes: Change[] }
/** Plays the same on both and stops at the first difference. The same subject twice: does it play the same again? */
export async function compare<I>(before: Subject<I>, after: Subject<I>, recording: Recording<I>): Promise<Difference | null> {
  const start: Start = { seed: recording.seed, setup: recording.setup, pictures: false }, a = await before.begin(start);
  try {
    const b = await after.begin(start);
    try {
      const said = [new Inputs(a, recording.inputs), new Inputs(b, recording.inputs)];
      for (let step = 0; ; step++) {
        const one = a.state(), other = b.state();
        if (one === null || typeof one !== 'object') throw new Broken(`state() of ${before.name} gives ${String(one)} at step ${step}: there is nothing to compare.`);
        if (one === other) throw new Broken('Both games have the very same state object: begin() has to make a new game each time.');
        const found = changes(one, other);
        if (found.length) return { step, changes: found };
        if (step === recording.steps) return null;
        for (const s of said) s.until(step);
        a.step();
        b.step();
      }
    } finally { b.end?.(); }
  } finally { a.end?.(); }
}

/** What the devices of a game with rooms do, for `ofRules` */
export type Said = { place: number } & ({ does: 'join'; hello?: unknown } | { does: 'here' | 'away' | 'leave' } | { does: 'say'; data: string; quick?: boolean });
/**
 * A game that has the `Rules` of couchgames-sdk/net already need not say again how it goes on. seed: its chance has to come from there.
 * read: makes plain data of what save() gives. There is no picture in it.
 */
export function ofRules(rules: (seed: number, setup: unknown) => Rules, read: (state: Uint8Array) => unknown): Pick<Subject<Said>, 'step' | 'begin'> {
  const doing: { [D in Said['does']]: (game: Game, said: Said & { does: D }) => unknown } = {
    join: (game, { place, hello }) => game.join(place, hello), here: (game, { place }) => game.here(place), away: (game, { place }) => game.away(place),
    leave: (game, { place }) => game.leave(place), say: (game, { place, data, quick }) => game.message(place, data, !!quick),
  };
  return {
    step: rules(1, undefined).step,
    begin({ seed, setup }) {
      const game = rules(seed, setup).make({ send() {}, backlog: () => 0 });
      return { input: (said) => { (doing[said.does] as (game: Game, said: Said) => unknown)(game, said); }, step: () => game.tick(), state: () => read(game.save()) };
    },
  };
}
