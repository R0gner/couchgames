/** What a game gives to be checked. Plain data and functions: nothing here knows an engine, a browser or a test runner. */

/** One thing that can be seen right now. All lengths of a game are in the same unit, metres or pixels, the check does not mind which. */
export interface Thing {
  /** Always the same for the same thing, and only once in a picture */
  id: string;
  /** What has the same limits, `head` or `shell` */
  kind: string;
  /** Its middle, as it is drawn: 2D or 3D */
  at: readonly number[];
  /** About how large it is across. What counts as a jump depends on it. */
  size: number;
  /** Radians, or a quaternion x, y, z, w */
  turn?: number | readonly number[];
  /** 0 to 1, left out: 1. What nobody can see is not there. */
  opacity?: number;
  text?: string;
  /**
   * Where its middle is in the picture, 0 to 1 from the left and from the top. For what has to be inside of it, and with `outside: Infinity`
   * for what may leave it: beyond the edge nothing is suddenly there or gone. What may leave says the point of it nearest to the middle of the picture instead, so that half of it is not gone unseen.
   */
  screen?: readonly [number, number];
}
/** Something that has happened since the last picture. of: the ids of the things it is about, left out: all. */
export interface Happened { name: string; of?: readonly string[] }
export interface Moment {
  things: readonly Thing[];
  events?: readonly Happened[];
  /** Numbers that have a limit: draw calls, triangles. `things` is counted by itself. */
  counts?: Readonly<Record<string, number>>;
  /** Another picture altogether, a new round for example: nothing is compared with the one before */
  cut?: boolean;
  /** Whoever goes out at one side comes in at the other: so far it is around, for each direction. 0: it is not. */
  around?: readonly number[];
}

/** One game that is played, without a clock */
export interface Play<Input = unknown> {
  /** Comes before the step in which it counts. Whether something is held until the next input only the game knows. */
  input?(input: Input): void;
  /** One step of the rules */
  step(): void;
  /** Everything the rules know, plain data. It may be the state itself, the check changes nothing and keeps nothing. */
  state(): unknown;
  /** The next picture, so many real seconds after the last one. The game does the steps that are due by itself, as on a screen. */
  picture?(seconds: number): Moment;
  end?(): void;
}
export interface Start {
  seed: number;
  setup: unknown;
  /** false: only the rules are asked, step() and state(). Whoever leaves out the picture then is quicker. */
  pictures: boolean;
}

/** A game that was played, as a small file. inputs: before which step, counted from 0, and what. */
export interface Recording<Input = unknown> {
  game: string;
  /** Of the game that was played, a commit for example */
  version: string;
  seed: number;
  steps: number;
  setup?: unknown;
  inputs: readonly (readonly [step: number, input: Input])[];
}

/** For one kind. Whatever is left out has a default that comes from the size of the thing. */
export interface Limits {
  /** So far something may go back and forth. Default: a hundredth of its size */
  back?: number;
  /** The same in degrees. Default: 0.5 */
  backTurn?: number;
  /** So far something may be from where it was, beyond how quick it is anyway. Default: half its size */
  jump?: number;
  /** The same in degrees. Default: 45 */
  jumpTurn?: number;
  /** So far something that goes evenly may be from where it would be at an even speed. Default: the same as `back`. Infinity: it may go as it likes. */
  uneven?: number;
  /** So far something may be somewhere else for one step and then back. Nobody looks for it without this number: a quick blow is the same. */
  hop?: number;
  /** So far its middle may be outside of the picture, as a part of it. Default: 0. Infinity: it may leave. */
  outside?: number;
  /** There may be plays without one. Otherwise a kind that is never seen means that the check looks past the game. */
  rare?: boolean;
}
export type Rule = 'back-and-forth' | 'jump' | 'uneven' | 'hop' | 'flicker' | 'suddenly-there' | 'suddenly-gone' | 'outside' | 'no-number' | 'count' | 'unused-exception';

/** Looks wrong and is fine, or is known and not repaired yet. For one kind or one thing, one rule, and one stretch: steps, or an event. */
export type Exception = {
  rule: Rule;
  /** Why. Without one the check refuses it. */
  reason: string;
  /** Only in this play */
  play?: string;
  /** No more than that, place and size, or whatever else the finding is measured in but degrees: what is worse is found all the same */
  most?: number;
  /** The same for turning, in degrees. Whoever names only one of the two covers nothing of the other sort. */
  mostTurn?: number;
} & ({ kind: string; id?: undefined } | { id: string; kind?: undefined })
  & ({ /** Steps, both included */ from: number; to: number; on?: undefined; within?: undefined; before?: undefined } | { /** Name of an event. One that is said in every step goes on until the last time. */ on: string; /** Seconds after it, default 0.25 */ within?: number; /** Seconds before it, default: two steps */ before?: number; from?: undefined; to?: undefined });

/** The adapter: all that a game says about itself */
export interface Subject<Input = unknown> {
  name: string;
  /** Milliseconds between two steps, as in `Rules` of couchgames-sdk/net */
  step: number;
  begin(start: Start): Play<Input> | Promise<Play<Input>>;
  /** The games that are worth playing again, by their name */
  plays: Readonly<Record<string, Recording<Input>>>;
  /** Every kind that has to be seen, but for those that are `rare`. Others are checked with the defaults. */
  kinds: Readonly<Record<string, Limits>>;
  /** The most there may be of what is in `counts` of a picture */
  counts?: Readonly<Record<string, number>>;
  exceptions?: readonly Exception[];
}

/** The check itself cannot say anything: exit code 2 */
export class Broken extends Error { override name = 'Broken'; }
