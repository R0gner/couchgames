/** "Schätz mal": 10 to 20 questions, everybody guesses on the phone, the closer the more points. */
import { type Context, type Game, type PlayerId } from '../../frame/game';
import { amountMaker } from './amounts/make';
import { LIMITS, TIME } from './shared';
import { drawMaker } from './draw/make';
import { secondsMaker } from './seconds/make';
import { kindOf, recordingOf, type Answer, type Guess, type Moment, type QuestionExtra } from './kinds';
import { LENGTHS, PLAN, USUAL, asksIn, pick, type Makers, type Sort } from './pick';
import { award } from './points';
import type { Question } from './types';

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
  /** How often somebody wanted to hear the sound once more, and when it began the last time */
  again: number;
  heardAt: number;
  /** Where being early counts: after so many milliseconds they have sent what they have guessed now */
  sentAt: Record<PlayerId, number>;
  /** How long the question was open, in milliseconds */
  took: number;
  /** Seconds for every question, 0 is as long as everybody needs */
  limit: number;
  /** Milliseconds of them that are left. Stands still while the game does, because all phones are gone. */
  left: number;
  ticked: number;
  /** What is on the phones and not sent yet. Only with a time limit: it counts when the time is over. */
  drafts: Record<PlayerId, Guess>;
  /** Since when nobody is missing who is here, 0 if somebody is */
  readyAt: number;
  points: Record<PlayerId, number>;
  total: Record<PlayerId, number>;
}

export interface QuestionView extends QuestionExtra {
  kind: Question['kind'];
  text: string;
  unit: string;
  /** Only for what is there for some seconds. false: it is gone again, and everybody may answer. */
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
  /** A sound is played whenever this changes */
  again: number;
  total: Record<PlayerId, number>;
  /** Seconds until the time is over, null without a limit and as long as it does not run */
  left: number | null;
}

export interface PhoneView {
  phase: Phase;
  step: number;
  n: number;
  of: number;
  question: QuestionView | null;
  /** What was sent */
  mine: Guess | null;
  /** What was typed and not sent, for a phone that has loaded the page again */
  draft: Guess | null;
  /** The phone tells what is typed while it is typed */
  limit: boolean;
  /** Like on the TV */
  left: number | null;
  editing: boolean;
  waiting: PlayerId[];
  /** What was sent may still be changed */
  change: boolean;
  /** The sound can be played again, for everybody. false: not yet, because it is still to be heard. null: there is none. */
  hear: boolean | null;
  /** Where being early counts: what the answer that was sent brings if it is right */
  worth: number | null;
  /** Host only: may go on without those who are missing */
  skip: boolean;
  /** Host only: may go on earlier */
  next: boolean;
  result: { points: number; off?: number; answer: Answer } | null;
  total: number;
  /** 1 is the best */
  rank: number;
}

export type Move = { t: 'guess'; value: Guess } | { t: 'draft'; value: Guess | null } | { t: 'edit' } | { t: 'hear' } | { t: 'skip' } | { t: 'next' };

const today = (ctx: Context) => new Date(ctx.now).getUTCFullYear();
const current = (s: State): Question => s.questions[s.at]!;

/** Whose guess is not final. absent ones count as long as nobody has given up on them. */
const missing = (s: State, ctx: Context) => ctx.players.filter((p) => !(p.id in s.guesses) || s.editing.includes(p.id));
const awaited = (s: State, ctx: Context) => missing(s, ctx).filter((p) => p.here || !s.absent.includes(p.id));

function ask(s: State, at: number, ctx: Context): void {
  s.at = at;
  s.phase = 'ask';
  s.step = 0;
  s.since = ctx.now;
  s.left = s.limit * 1000;
  s.ticked = ctx.now;
  s.guesses = {};
  s.drafts = {};
  s.editing = [];
  s.points = {};
  s.readyAt = 0;
  s.again = 0;
  s.heardAt = ctx.now;
  s.sentAt = {};
  s.took = 0;
  ctx.use(current(s).id);
}

function show(s: State, ctx: Context): void {
  for (const p of missing(s, ctx)) if (p.id in s.drafts) s.guesses[p.id] = s.drafts[p.id]!;
  s.absent = missing(s, ctx).filter((p) => !p.here).map((p) => p.id);
  s.editing = [];
  s.phase = 'show';
  s.step = 0;
  s.took = ctx.now - s.since;
  s.since = ctx.now;
  const q = current(s), kind = kindOf(q);
  const raw = Object.fromEntries(Object.keys(s.guesses).map((id) => [id, kind.points(q, s.guesses[id]!, today(ctx)) * (kind.share?.(s.sentAt[id] ?? s.took) ?? 1)]));
  if (kind.first) {
    const right = Object.keys(raw).filter((id) => raw[id]! > 0), earliest = Math.min(...right.map((id) => s.sentAt[id] ?? s.took));
    for (const id of right) if ((s.sentAt[id] ?? s.took) === earliest) raw[id]! += kind.first;
  }
  s.points = award(raw);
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
  return others.length > 0 && (others.some((p) => !p.here) || (!s.limit && ctx.now - s.since > TIME.patience));
};
const mayNext = (s: State, player: PlayerId, ctx: Context): boolean => player === ctx.host && (s.phase === 'intro' || (s.phase === 'show' && s.step === 2));

/** Everybody may start the sound again, for all, but not while it is still to be heard. null: there is none. */
function mayHear(s: State, ctx: Context): boolean | null {
  const sound = s.phase === 'ask' ? recordingOf(current(s)) : undefined;
  return sound ? ctx.now - s.heardAt >= sound.seconds * 1000 + (s.again ? TIME.again : TIME.beforeSound) : null;
}

const visible = (s: State, ctx: Context): boolean => {
  const q = current(s);
  return ctx.now - s.since < (kindOf(q).seconds?.(q) ?? 0) * 1000;
};

/** From when on it can be answered: the picture is gone again, the sound was there once. Whoever counts seconds needs them on top. */
const opens = (q: Question): number => {
  const sound = recordingOf(q);
  if (sound) return sound.seconds * 1000 + TIME.beforeSound;
  return (q.kind === 'seconds' ? q.answer : kindOf(q).seconds?.(q) ?? 0) * 1000;
};
/** After a longer pause than this the game has stood still */
const PAUSE = 5000;
/** Counts down, true once the time is over and the last answers had time to arrive */
function timeOver(s: State, ctx: Context): boolean {
  const passed = Math.min(PAUSE, ctx.now - s.ticked);
  s.ticked = ctx.now;
  if (!s.limit || ctx.now - s.since < opens(current(s)) || !awaited(s, ctx).length) return false;
  s.left -= passed;
  return s.left <= -TIME.late;
}
const leftOf = (s: State, ctx: Context): number | null =>
  s.limit && s.phase === 'ask' && ctx.now - s.since >= opens(current(s)) ? Math.max(0, Math.ceil(s.left / 1000)) : null;

const creditOf = (q: Question) => {
  const from = recordingOf(q) ?? ('picture' in q ? q.picture : null);
  return from ? { author: from.author, license: from.license } : null;
};

function questionView(s: State, ctx: Context, forTv: boolean): QuestionView | null {
  if (s.phase === 'intro' || s.phase === 'end') return null;
  const q = current(s), kind = kindOf(q), showing = s.phase === 'show';
  const moment: Moment = { visible: !showing && visible(s, ctx), ms: showing ? s.took : ctx.now - s.since, over: showing && (forTv || s.step === 2) };
  const view: QuestionView = { kind: q.kind, text: q.text, unit: 'unit' in q ? q.unit : '', ...kind.both?.(q, moment) };
  if (kind.seconds) view.visible = moment.visible;
  if (!forTv) return Object.assign(view, kind.phone?.(q, moment));
  // What was visible for some seconds comes back with the answer, a drawing not before
  return Object.assign(view, kind.tv?.(q, { ...moment, visible: moment.visible || (showing && (s.step > 0 || q.kind !== 'draw')) }));
}

/** Kinds that are made up by chance */
export const makersFor = (ctx: Context): Makers => ({ amount: amountMaker(ctx.random, ctx.language), seconds: secondsMaker(ctx.random, ctx.language), draw: drawMaker(ctx.random, ctx.language) });

/** What is one kind for the host */
const CHOSEN_AS: Partial<Record<Sort, string>> = { photo: 'place', town: 'place', riddle: 'place', then: 'year', clues: 'year', music: 'sound', anthem: 'country', speech: 'country', who: 'age', zoom: 'close', seconds: 'amount' };
/** What the host has switched on. Empty, which means all, if it makes no sense. */
const sortsOf = (kinds: unknown): ReadonlySet<Sort> => {
  const on = Array.isArray(kinds) ? kinds : [];
  return new Set((Object.keys(PLAN) as Sort[]).filter((sort) => on.includes(CHOSEN_AS[sort] ?? sort)));
};

const ranks = (s: State, id: PlayerId, ctx: Context) => 1 + ctx.players.filter((p) => (s.total[p.id] ?? 0) > (s.total[id] ?? 0)).length;

/** A game with these questions, begins with the first one right away. For trying things out. */
export function only(questions: Question[], ctx: Context): State {
  const s: State = { ...guess.start(ctx) as State, questions };
  ask(s, 0, ctx);
  return s;
}

export const guess: Game<State, ScreenView, PhoneView> = {
  id: 'guess',
  asksIn,
  players: { min: 1, max: 8 },

  start(ctx, option) {
    // It comes straight from a browser. A number alone is how many questions.
    const wanted = (option && typeof option === 'object' ? option : { length: option }) as { length?: unknown; limit?: unknown; kinds?: unknown };
    const count = LENGTHS.find((l) => l === wanted.length) ?? USUAL, limit = LIMITS.find((l) => l === wanted.limit) ?? 0;
    return {
      phase: 'intro', step: 0, since: ctx.now, questions: pick(ctx, count, makersFor(ctx), undefined, sortsOf(wanted.kinds)), at: 0,
      limit, left: 0, ticked: ctx.now, guesses: {}, drafts: {}, editing: [], absent: [], readyAt: 0, again: 0, heardAt: 0, sentAt: {}, took: 0, points: {}, total: {},
    };
  },

  move(s, player, move, ctx) {
    if (!move || typeof move !== 'object' || !ctx.players.some((p) => p.id === player)) return;
    const m = move as Partial<Move> & { value?: unknown };
    switch (m.t) {
      case 'guess': {
        if (s.phase !== 'ask' || (kindOf(current(s)).final && player in s.guesses)) return;
        const value = kindOf(current(s)).check(m.value, today(ctx), current(s));
        if (value === null) return;
        // Whoever looks at it again and stays with what it was does not lose anything
        if (kindOf(current(s)).share && s.guesses[player] !== value) s.sentAt[player] = ctx.now - s.since;
        s.guesses[player] = value;
        delete s.drafts[player];
        s.editing = s.editing.filter((id) => id !== player);
        return;
      }
      case 'draft': {
        if (!s.limit || s.phase !== 'ask' || kindOf(current(s)).final || (player in s.guesses && !s.editing.includes(player))) return;
        const value = kindOf(current(s)).check(m.value, today(ctx), current(s));
        if (value === null) delete s.drafts[player]; else s.drafts[player] = value;
        return;
      }
      case 'edit':
        if (s.phase === 'ask' && !kindOf(current(s)).final && player in s.guesses && !s.editing.includes(player)) s.editing.push(player);
        return;
      case 'hear':
        if (!mayHear(s, ctx)) return;
        s.again++;
        s.heardAt = ctx.now;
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
        if (timeOver(s, ctx)) { show(s, ctx); return; }
        const others = awaited(s, ctx);
        if (others.some((p) => p.here) || !Object.keys(s.guesses).length) { s.readyAt = 0; return; }
        if (!s.readyAt) s.readyAt = ctx.now;
        if (ctx.now - s.readyAt >= (others.length ? TIME.gone : TIME.settle)) show(s, ctx);
        return;
      }
      case 'show': {
        const guesses = Object.keys(s.guesses).length;
        const suspense = kindOf(current(s)).unveils ? TIME.unveil + TIME.unveiled : TIME.suspense;
        const long = [TIME.beforeGuesses + guesses * TIME.perGuess + suspense, TIME.answer, TIME.points][s.step]!;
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
        id, value: s.guesses[id]!, ...(answered ? { points: s.points[id]!, off: kind.off?.(q, s.guesses[id]!) } : {}),
      })) : [],
      answer: answered ? kind.answer(q) : null,
      credit: answered ? creditOf(q) : null,
      again: s.again,
      total: s.total, left: leftOf(s, ctx),
    };
  },

  phone(s, player, ctx) {
    const q = current(s), kind = kindOf(q), mine = s.guesses[player] ?? null, answered = s.phase === 'show' && s.step === 2;
    return {
      phase: s.phase, step: s.step, n: s.at + 1, of: s.questions.length, question: questionView(s, ctx, false),
      mine, draft: s.drafts[player] ?? null, limit: s.limit > 0, left: leftOf(s, ctx), editing: s.editing.includes(player),
      waiting: s.phase === 'ask' ? awaited(s, ctx).map((p) => p.id) : [],
      change: s.phase === 'ask' && mine !== null && !kind.final, hear: mayHear(s, ctx),
      worth: s.phase === 'ask' && player in s.sentAt ? Math.round(100 * kind.share!(s.sentAt[player]!)) : null,
      skip: maySkip(s, player, ctx), next: mayNext(s, player, ctx),
      result: answered && mine !== null ? { points: s.points[player] ?? 0, off: kind.off?.(q, mine), answer: kind.answer(q) } : null,
      total: s.total[player] ?? 0, rank: ranks(s, player, ctx),
    };
  },

  result(s) { return s.phase === 'end' ? s.total : null; },
};
