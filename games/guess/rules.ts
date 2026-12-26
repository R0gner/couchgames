/** "Schätz mal": ten questions, everybody guesses on the phone, the closer the more points. */
import { type Context, type Game, type PlayerId } from '../../frame/game';
import { amountMaker, secondsFor } from './amounts/make';
import { kindOf, type Answer, type Guess } from './kinds';
import { pick } from './pick';
import { award } from './points';
import type { Question } from './types';

/** How long everything takes, in milliseconds. Nothing of it is a time limit for anybody. */
export const TIME = {
  /** What the game is about, before the first question */
  intro: 12_000,
  /** After the last "Fertig": time to change it after all */
  settle: 2500,
  /** The guesses appear one after the other */
  beforeGuesses: 1200, perGuess: 1300, suspense: 2200,
  /** The answer alone, before the points */
  answer: 4000,
  /** Points and the sentence about it, then it goes on by itself */
  points: 17_000,
  /** Everybody else is done, and the ones who are missing are gone: so long they may take to come back */
  gone: 45_000,
  /** So long the host waits before they may go on without somebody who is thinking */
  patience: 45_000,
};

export type Phase = 'intro' | 'ask' | 'show' | 'end';

export interface State {
  phase: Phase;
  /** During "show": 0 the guesses, 1 the answer, 2 the points */
  step: number;
  /** When this phase or step has begun */
  since: number;
  questions: Question[];
  at: number;
  guesses: Record<PlayerId, Guess>;
  /** Changing their guess at the moment */
  editing: PlayerId[];
  /** Went missing during an earlier question: nobody waits for them until they are back */
  absent: PlayerId[];
  /** Since when nobody is missing who is here, 0 if somebody is */
  readyAt: number;
  points: Record<PlayerId, number>;
  total: Record<PlayerId, number>;
}

export interface QuestionView {
  kind: Question['kind'];
  text: string;
  unit: string;
  /** Opaque name of the photo, TV only */
  picture?: string;
  /** What amounts/ needs to draw, TV only */
  scene?: Question;
  /** false: the picture to count is gone again */
  visible?: boolean;
}

export interface GuessView { id: PlayerId; value: Guess; points?: number; off?: number }

export interface ScreenView {
  phase: Phase;
  step: number;
  /** Counts from 1 */
  n: number;
  of: number;
  question: QuestionView | null;
  /** Who has sent their guess */
  done: PlayerId[];
  waiting: PlayerId[];
  /** Everybody is done, it is about to be revealed */
  ready: boolean;
  /** In the order of joining. Points only from step 1 on. */
  guesses: GuessView[];
  answer: Answer | null;
  credit: { author: string; license: string } | null;
  total: Record<PlayerId, number>;
}

export interface PhoneView {
  phase: Phase;
  step: number;
  n: number;
  of: number;
  question: QuestionView | null;
  /** What was sent */
  mine: Guess | null;
  editing: boolean;
  waiting: PlayerId[];
  /** Host only: may go on without those who are missing */
  skip: boolean;
  /** Host only: may go on earlier */
  next: boolean;
  result: { points: number; off: number; answer: Answer } | null;
  total: number;
  /** 1 is the best */
  rank: number;
}

export type Move = { t: 'guess'; value: Guess } | { t: 'edit' } | { t: 'skip' } | { t: 'next' };

const today = (ctx: Context) => new Date(ctx.now).getUTCFullYear();
const current = (s: State): Question => s.questions[s.at]!;

/** Pictures are called after what they show, so nobody gets to see that name before the end */
export function hash(name: string): string {
  let a = 0x811c9dc5, b = 5381;
  for (let i = 0; i < name.length; i++) {
    a = Math.imul(a ^ name.charCodeAt(i), 0x01000193) >>> 0;
    b = (Math.imul(b, 33) + name.charCodeAt(i)) >>> 0;
  }
  return a.toString(36) + b.toString(36);
}

/** Whose guess is not final. absent ones count as long as nobody has given up on them. */
const missing = (s: State, ctx: Context) => ctx.players.filter((p) => !(p.id in s.guesses) || s.editing.includes(p.id));
const awaited = (s: State, ctx: Context) => missing(s, ctx).filter((p) => p.here || !s.absent.includes(p.id));

function ask(s: State, at: number, ctx: Context): void {
  s.at = at;
  s.phase = 'ask';
  s.step = 0;
  s.since = ctx.now;
  s.guesses = {};
  s.editing = [];
  s.points = {};
  s.readyAt = 0;
  ctx.use(current(s).id);
}

function show(s: State, ctx: Context): void {
  s.absent = missing(s, ctx).filter((p) => !p.here).map((p) => p.id);
  s.editing = [];
  s.phase = 'show';
  s.step = 0;
  s.since = ctx.now;
  const q = current(s), kind = kindOf(q);
  s.points = award(Object.fromEntries(Object.keys(s.guesses).map((id) => [id, kind.points(q, s.guesses[id]!, today(ctx))])));
}

/** After the points: the next question or the end */
function next(s: State, ctx: Context): void {
  if (s.at + 1 < s.questions.length) { ask(s, s.at + 1, ctx); return; }
  s.phase = 'end';
  s.since = ctx.now;
}

function step(s: State, to: number, ctx: Context): void {
  s.step = to;
  s.since = ctx.now;
  if (to === 2) for (const id of Object.keys(s.points)) s.total[id] = (s.total[id] ?? 0) + s.points[id]!;
}

/** The host may go on without the others: when somebody is gone, or after a while */
const maySkip = (s: State, player: PlayerId, ctx: Context): boolean => {
  if (s.phase !== 'ask' || player !== ctx.host || missing(s, ctx).some((p) => p.id === player)) return false;
  const others = awaited(s, ctx);
  return others.length > 0 && (others.some((p) => !p.here) || ctx.now - s.since > TIME.patience);
};
const mayNext = (s: State, player: PlayerId, ctx: Context): boolean => player === ctx.host && (s.phase === 'intro' || (s.phase === 'show' && s.step === 2));

const visible = (s: State, ctx: Context): boolean => {
  const q = current(s);
  return q.kind !== 'amount' || ctx.now - s.since < secondsFor(q.answer) * 1000;
};

function questionView(s: State, ctx: Context, tv: boolean): QuestionView | null {
  if (s.phase === 'intro' || s.phase === 'end') return null;
  const q = current(s);
  const view: QuestionView = { kind: q.kind, text: q.text, unit: 'unit' in q ? q.unit : '' };
  if (q.kind === 'amount') view.visible = s.phase === 'show' || visible(s, ctx);
  if (!tv) return view;
  if ('picture' in q && q.picture) view.picture = hash(q.picture.file);
  // The TV has to know what it draws. The phones do not.
  if (q.kind === 'amount' && view.visible) view.scene = q;
  return view;
}

const ranks = (s: State, id: PlayerId, ctx: Context) => 1 + ctx.players.filter((p) => (s.total[p.id] ?? 0) > (s.total[id] ?? 0)).length;

export const guess: Game<State, ScreenView, PhoneView> = {
  id: 'guess',
  players: { min: 1, max: 8 },

  start(ctx) {
    return {
      phase: 'intro', step: 0, since: ctx.now, questions: pick(ctx, 10, { amount: amountMaker(ctx.random) }), at: 0,
      guesses: {}, editing: [], absent: [], readyAt: 0, points: {}, total: {},
    };
  },

  move(s, player, move, ctx) {
    if (!move || typeof move !== 'object' || !ctx.players.some((p) => p.id === player)) return;
    const m = move as Partial<Move> & { value?: unknown };
    switch (m.t) {
      case 'guess': {
        if (s.phase !== 'ask') return;
        const value = kindOf(current(s)).check(m.value, today(ctx));
        if (value === null) return;
        s.guesses[player] = value;
        s.editing = s.editing.filter((id) => id !== player);
        return;
      }
      case 'edit':
        if (s.phase === 'ask' && player in s.guesses && !s.editing.includes(player)) s.editing.push(player);
        return;
      case 'skip':
        if (maySkip(s, player, ctx)) show(s, ctx);
        return;
      case 'next':
        if (!mayNext(s, player, ctx)) return;
        if (s.phase === 'intro') ask(s, 0, ctx); else next(s, ctx);
        return;
    }
  },

  tick(s, ctx) {
    const passed = ctx.now - s.since;
    s.absent = s.absent.filter((id) => !ctx.players.some((p) => p.id === id && p.here));
    switch (s.phase) {
      case 'intro':
        if (passed > TIME.intro) ask(s, 0, ctx);
        return;
      case 'ask': {
        const others = awaited(s, ctx);
        if (others.some((p) => p.here) || !Object.keys(s.guesses).length) { s.readyAt = 0; return; }
        if (!s.readyAt) s.readyAt = ctx.now;
        if (ctx.now - s.readyAt >= (others.length ? TIME.gone : TIME.settle)) show(s, ctx);
        return;
      }
      case 'show': {
        const guesses = Object.keys(s.guesses).length;
        const long = [TIME.beforeGuesses + guesses * TIME.perGuess + TIME.suspense, TIME.answer, TIME.points][s.step]!;
        if (passed < long) return;
        if (s.step < 2) step(s, s.step + 1, ctx); else next(s, ctx);
        return;
      }
      case 'end': return;
    }
  },

  screen(s, ctx) {
    const q = current(s), kind = kindOf(q), showing = s.phase === 'show', answered = showing && s.step >= 1;
    const waiting = awaited(s, ctx).map((p) => p.id);
    const known = ctx.players.filter((p) => p.id in s.guesses).map((p) => p.id);
    return {
      phase: s.phase, step: s.step, n: s.at + 1, of: s.questions.length, question: questionView(s, ctx, true),
      done: s.phase === 'ask' ? known.filter((id) => !s.editing.includes(id)) : [],
      waiting: s.phase === 'ask' ? waiting : [],
      ready: s.phase === 'ask' && !waiting.length && known.length > 0,
      guesses: showing ? known.map((id) => ({
        id, value: s.guesses[id]!, ...(answered ? { points: s.points[id]!, off: kind.off(q, s.guesses[id]!) } : {}),
      })) : [],
      answer: answered ? kind.answer(q) : null,
      credit: answered && 'picture' in q && q.picture ? { author: q.picture.author, license: q.picture.license } : null,
      total: s.total,
    };
  },

  phone(s, player, ctx) {
    const q = current(s), kind = kindOf(q), mine = s.guesses[player] ?? null, answered = s.phase === 'show' && s.step === 2;
    return {
      phase: s.phase, step: s.step, n: s.at + 1, of: s.questions.length, question: questionView(s, ctx, false),
      mine, editing: s.editing.includes(player),
      waiting: s.phase === 'ask' ? awaited(s, ctx).map((p) => p.id) : [],
      skip: maySkip(s, player, ctx), next: mayNext(s, player, ctx),
      result: answered && mine !== null ? { points: s.points[player] ?? 0, off: kind.off(q, mine), answer: kind.answer(q) } : null,
      total: s.total[player] ?? 0, rank: ranks(s, player, ctx),
    };
  },

  result(s) { return s.phase === 'end' ? s.total : null; },
};
