/** "Wer flunkert?": everybody invents a wrong answer, and then everybody looks for the right one among them. */
import type { Context, Game, PlayerId } from '../../frame/game';
import { checkLie, clean, sameAnswer, tooClose } from './compare';
import { roundPoints } from './points';
import { content } from './questions/index';
import { LIMITS, LONGEST, TIME } from './shared';
import { CHOOSING, OPENINGS, OPENING_IDS, SHOWS, THEMES, THINKING, nameOf, type Show } from './show';
import type { BluffQuestion } from './types';

export const LENGTHS = [5, 8, 12] as const;
export const USUAL = 8;
/** So many wrong answers there are at least, prepared ones fill up */
const LEAST = 3;
/** And no more than this are filled up: together with the truth eight fit on a phone */
const FILLED = 7;

export type Phase = 'intro' | 'write' | 'choose' | 'reveal' | 'end';

interface Lie {
  text: string;
  /** Somebody had no idea and got a prepared one: worth nothing, whoever believes it */
  given: boolean;
}
interface Option {
  text: string;
  truth: boolean;
  /** Who has invented it */
  by: PlayerId[];
  /** Who has been given it. They know that it is wrong, so it is not offered to them either. */
  given: PlayerId[];
}
/** One thing after the other: who has believed a wrong answer, whose it is, all that nobody has believed, who knows the truth, the truth, the points */
export type Stage = { t: 'who' | 'liar'; option: number } | { t: 'rest' | 'drum' | 'truth' | 'points' };

export interface State {
  phase: Phase;
  /** When this phase or stage has begun */
  since: number;
  questions: BluffQuestion[];
  at: number;
  lies: Record<PlayerId, Lie>;
  /** What somebody has just typed that is the truth. Nobody but their own phone is told. */
  close: Record<PlayerId, string>;
  options: Option[];
  choices: Record<PlayerId, number>;
  /** Changing their answer at the moment */
  editing: PlayerId[];
  /** Seconds for writing and for choosing, 0 is as long as everybody needs */
  limit: number;
  /** Milliseconds of them that are left. Stands still while the game does, because all phones are gone. */
  left: number;
  ticked: number;
  /** What is typed and not sent yet. Only with a time limit: it counts when the time is over. */
  drafts: Record<PlayerId, string>;
  /** Went missing earlier: nobody waits for them until they are back */
  absent: PlayerId[];
  /** Since when nobody is missing who is here, 0 if somebody is */
  readyAt: number;
  stages: Stage[];
  stage: number;
  points: Record<PlayerId, number>;
  total: Record<PlayerId, number>;
  /** Music and presenter, and which of the openings. Neither is in a state from before there were any. */
  show?: Show;
  opening?: number;
}

export interface OptionView {
  /** The same on the TV and on every phone */
  id: number;
  text: string;
  /** From here on only during the reveal, and only once it is this one's turn */
  believed?: PlayerId[];
  /** Empty: nobody has invented it, the game has */
  by?: PlayerId[];
  truth?: boolean;
}

/** What is heard besides the usual sounds, everything by the name of its recording */
export interface ShowView {
  /** null: silence */
  music: string | null;
  /** What the presenter says once. Only for a moment, so that nobody hears it again who comes later. */
  say: string | null;
  /** Needed next */
  soon: string[];
}

export interface ScreenView {
  phase: Phase;
  stage: Stage['t'] | null;
  /** The answer it is about right now */
  now: number | null;
  /** Counts from 1 */
  n: number;
  of: number;
  text: string;
  done: PlayerId[];
  waiting: PlayerId[];
  ready: boolean;
  /** Seconds until the time is over, null without a limit and as long as it does not run */
  left: number | null;
  options: OptionView[];
  fact: string;
  show: ShowView | null;
  /** Only with the stage "points" */
  points: Record<PlayerId, number>;
  total: Record<PlayerId, number>;
}

export interface PhoneView {
  phase: Phase;
  /** The points of this round are there */
  scored: boolean;
  n: number;
  of: number;
  text: string;
  /** What was sent: the own wrong answer, or the one that they think is right */
  mine: string | null;
  /** They had no idea and got it from the game */
  given: boolean;
  editing: boolean;
  /** What was typed and not sent, for a phone that has loaded the page again */
  draft: string | null;
  /** The phone tells what is typed while it is typed */
  limit: boolean;
  left: number | null;
  /** This is what they have typed, and it was too close to the truth */
  close: string | null;
  /** Without their own */
  options: { id: number; text: string }[];
  waiting: PlayerId[];
  skip: boolean;
  next: boolean;
  result: { points: number; found: boolean; /** Has not chosen at all */ missed: boolean; truth: string; /** Whose answer they believed */ fooledBy: PlayerId[]; /** Who believed theirs */ fooled: PlayerId[] } | null;
  total: number;
  /** 1 is the best */
  rank: number;
}

export type Move = { t: 'lie'; text: string } | { t: 'draft'; text: string } | { t: 'noIdea' } | { t: 'choose'; id: number } | { t: 'edit' } | { t: 'skip' } | { t: 'next' };

const current = (s: State): BluffQuestion => s.questions[s.at]!;
const shuffled = <T>(list: readonly T[], random: () => number): T[] => {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
};

/** What this group has not seen, and then what it has seen the longest ago. With the presenter first of all what can be read aloud. */
function pick(ctx: Context, count: number, show: Show): BluffQuestion[] {
  const age = new Map(Array.from(ctx.seen).map((id, i) => [id, i]));
  const silent = (q: BluffQuestion): number => (show === 'presenter' && !q.spoken ? 1 : 0);
  const best = shuffled(content.in(ctx.language), ctx.random).sort((a, b) => (age.get(a.id) ?? -1) - (age.get(b.id) ?? -1) || silent(a) - silent(b)).slice(0, count);
  return shuffled(best, ctx.random);
}

/** One that they have not heard, or the longest ago */
function pickOpening(ctx: Context): number {
  const heard = Array.from(ctx.seen), order = shuffled(OPENING_IDS, ctx.random).sort((a, b) => heard.indexOf(a) - heard.indexOf(b));
  ctx.use(order[0]!);
  return OPENING_IDS.indexOf(order[0]!);
}
/** The presenter speaks only German */
function showOf(ctx: Context, wanted: unknown): Show {
  const show = SHOWS.find((x) => x === wanted) ?? 'off';
  return show === 'presenter' && ctx.language !== 'de' ? 'music' : show;
}

/** What is heard now, and what comes next. No music at the reveal: it has its own sounds, and only the truth is told. */
function showView(s: State, ctx: Context): ShowView | null {
  const { show = 'off', opening = 0 } = s;
  if (show === 'off') return null;
  const speaks = show === 'presenter', theme = THEMES[opening % THEMES.length]!, thinking = (at: number): string => THINKING[(opening + at) % THINKING.length]!;
  const asked = (at: number): string[] => { const text = speaks && s.questions[at]?.spoken?.ask; return text ? [nameOf(text)] : []; };
  // With the truth and never before: its name is only known once it is there
  const told = speaks && s.phase === 'reveal' && s.stages[s.stage]!.t === 'truth' ? current(s).spoken?.tell : undefined;
  const choosing = speaks && s.at === 0 ? [nameOf(CHOOSING)] : [], after = s.at + 1;
  const now = (music: string | null, say: string[], soon: string[]): ShowView => ({ music, say: ctx.now - s.since < TIME.said ? say[0] ?? null : null, soon });
  switch (s.phase) {
    case 'intro': return now(theme, speaks ? [nameOf(OPENINGS[opening]!)] : [], [...asked(0), thinking(0)]);
    case 'write': return now(thinking(s.at), asked(s.at), choosing);
    case 'choose': return now(thinking(s.at), choosing, []);
    case 'reveal': return now(null, told ? [nameOf(told)] : [], after < s.questions.length ? [...asked(after), thinking(after)] : [theme]);
    case 'end': return now(theme, [], []);
  }
}

/** Who has not finished what this phase asks for. absent ones count as long as nobody has given up on them. */
const missing = (s: State, ctx: Context) => {
  const there: Record<PlayerId, unknown> = s.phase === 'write' ? s.lies : s.choices;
  return ctx.players.filter((p) => !(p.id in there) || s.editing.includes(p.id));
};
const awaited = (s: State, ctx: Context) => missing(s, ctx).filter((p) => p.here || !s.absent.includes(p.id));
const asking = (s: State): boolean => s.phase === 'write' || s.phase === 'choose';

function enter(s: State, phase: Phase, ctx: Context): void {
  s.phase = phase;
  s.since = ctx.now;
  s.editing = [];
  s.close = {};
  s.drafts = {};
  s.readyAt = 0;
  s.left = s.limit * 1000;
  s.ticked = ctx.now;
}

function write(s: State, at: number, ctx: Context): void {
  s.at = at;
  s.lies = {};
  s.options = [];
  s.choices = {};
  s.stages = [];
  s.stage = 0;
  s.points = {};
  enter(s, 'write', ctx);
  ctx.use(current(s).id);
}

/** One that nobody has yet. With many people without any idea several get the same. */
function prepared(s: State, player: PlayerId, ctx: Context): string {
  const others = Object.keys(s.lies).filter((id) => id !== player).map((id) => s.lies[id]!.text);
  const lies = shuffled(current(s).lies, ctx.random).map(clean);
  return lies.find((l) => !others.some((o) => sameAnswer(o, l, current(s).language))) ?? lies[0]!;
}

function choose(s: State, ctx: Context): void {
  // The time was over, or the host did not want to wait
  for (const p of missing(s, ctx)) {
    const text = checkLie(s.drafts[p.id]);
    if (text && !tooClose(current(s), text)) s.lies[p.id] = { text, given: false };
  }
  s.absent = missing(s, ctx).filter((p) => !p.here).map((p) => p.id);
  const wrong: Option[] = [];
  const add = (text: string): Option => {
    const there = wrong.find((o) => sameAnswer(o.text, text, current(s).language)) ?? { text, truth: false, by: [], given: [] };
    if (!wrong.includes(there)) wrong.push(there);
    return there;
  };
  const players = ctx.players.filter((p) => s.lies[p.id]);
  for (const p of players) { const lie = s.lies[p.id]!; add(lie.text)[lie.given ? 'given' : 'by'].push(p.id); }
  // For everybody who has written nothing, and so that there are enough
  const wanted = Math.max(LEAST, Math.min(FILLED, wrong.length + ctx.players.length - players.length));
  for (const lie of shuffled(current(s).lies, ctx.random)) if (wrong.length < wanted) add(clean(lie));
  s.options = shuffled([...wrong, { text: clean(current(s).truth), truth: true, by: [], given: [] }], ctx.random);
  enter(s, 'choose', ctx);
}

const believers = (s: State, option: number): PlayerId[] => Object.keys(s.choices).filter((id) => s.choices[id] === option);

function reveal(s: State, ctx: Context): void {
  s.absent = missing(s, ctx).filter((p) => !p.here).map((p) => p.id);
  const wrong = s.options.map((_, i) => i).filter((i) => !s.options[i]!.truth), believed = wrong.filter((i) => believers(s, i).length);
  // The one that most have believed is the last one before the truth
  const order = shuffled(believed, ctx.random).sort((a, b) => believers(s, a).length - believers(s, b).length);
  s.stages = order.flatMap<Stage>((option) => [{ t: 'who', option }, { t: 'liar', option }]);
  if (believed.length < wrong.length) s.stages.push({ t: 'rest' });
  s.stages.push({ t: 'drum' }, { t: 'truth' }, { t: 'points' });
  s.stage = 0;
  s.points = {};
  for (const p of ctx.players) {
    const fooled = s.options.flatMap((o, i) => (o.by.includes(p.id) ? believers(s, i) : [])).length, choice = s.choices[p.id];
    s.points[p.id] = roundPoints(choice !== undefined && s.options[choice]!.truth, fooled, ctx.players.length);
  }
  enter(s, 'reveal', ctx);
}

/** So long the presenter needs from the truth on, 0 if he says nothing */
function telling(s: State): number {
  const tell = s.show === 'presenter' ? current(s).spoken?.tell : undefined;
  return tell ? TIME.chord + TIME.breath + TIME.letter * tell.length + TIME.pause : 0;
}

function long(s: State): number {
  const pairs = s.stages.filter((x) => x.t === 'who').length, squeeze = Math.min(1, TIME.lies / Math.max(1, pairs * (TIME.who + TIME.liar)));
  switch (s.stages[s.stage]!.t) {
    case 'who': return TIME.who * squeeze;
    case 'liar': return TIME.liar * squeeze;
    case 'rest': return TIME.rest;
    case 'drum': return TIME.drum;
    case 'truth': return TIME.truth;
    case 'points': return TIME.points + Math.max(0, Math.min(TIME.more, telling(s) - TIME.truth - TIME.points));
  }
}

/** After the points: the next question or the end */
function next(s: State, ctx: Context): void {
  if (s.at + 1 < s.questions.length) write(s, s.at + 1, ctx); else enter(s, 'end', ctx);
}

const scored = (s: State): boolean => s.phase === 'reveal' && s.stages[s.stage]!.t === 'points';

/** The host may go on without the others: when somebody is gone, or after a while */
const maySkip = (s: State, player: PlayerId, ctx: Context): boolean => {
  if (!asking(s) || player !== ctx.host || missing(s, ctx).some((p) => p.id === player)) return false;
  const others = awaited(s, ctx);
  return others.length > 0 && (others.some((p) => !p.here) || (!s.limit && ctx.now - s.since > TIME.patience));
};
const mayNext = (s: State, player: PlayerId, ctx: Context): boolean => player === ctx.host && (s.phase === 'intro' || scored(s));

/** After a longer pause than this the game has stood still */
const PAUSE = 5000;
/** Counts down, true once the time is over and the last answers had time to arrive */
function timeOver(s: State, ctx: Context): boolean {
  const passed = Math.min(PAUSE, ctx.now - s.ticked);
  s.ticked = ctx.now;
  if (!s.limit || !awaited(s, ctx).length) return false;
  s.left -= passed;
  return s.left <= -TIME.late;
}
const leftOf = (s: State): number | null => (s.limit && asking(s) ? Math.max(0, Math.ceil(s.left / 1000)) : null);

/** Not their own, whether they have invented it or got it */
const offered = (s: State, player: PlayerId, id: number): boolean => {
  const o = s.options[id];
  return !!o && !o.by.includes(player) && !o.given.includes(player);
};

const goOn = (s: State, ctx: Context): void => { if (s.phase === 'write') choose(s, ctx); else reveal(s, ctx); };
const without = (list: PlayerId[], player: PlayerId): PlayerId[] => list.filter((id) => id !== player);

/** What the TV may know about an answer at this moment */
function optionView(s: State, o: Option, id: number): OptionView {
  const view: OptionView = { id, text: o.text };
  if (s.phase !== 'reveal') return view;
  const had = (t: Stage['t']): boolean => s.stages.slice(0, s.stage + 1).some((x) => x.t === t && (!('option' in x) || x.option === id));
  if (o.truth) {
    if (had('drum')) view.believed = believers(s, id);
    if (had('truth')) view.truth = true;
    return view;
  }
  const chosen = believers(s, id);
  if (chosen.length && had('who')) view.believed = chosen;
  if (had(chosen.length ? 'liar' : 'rest')) { view.by = o.by; view.truth = false; }
  return view;
}

/** A game with these questions, begins with the first one right away. For tests. */
export function only(questions: BluffQuestion[], ctx: Context): State {
  const s: State = { ...bluff.start(ctx) as State, questions };
  write(s, 0, ctx);
  return s;
}

export const bluff: Game<State, ScreenView, PhoneView> = {
  id: 'bluff',
  asksIn: content.asksIn,
  // Alone it is a quiz with prepared answers. Better than a button that does nothing.
  players: { min: 1, max: 8 },

  start(ctx, option) {
    // It comes straight from a browser. A number alone is how many rounds.
    const wanted = (option && typeof option === 'object' ? option : { length: option }) as { length?: unknown; limit?: unknown; show?: unknown }, show = showOf(ctx, wanted.show);
    return {
      phase: 'intro', since: ctx.now, questions: pick(ctx, LENGTHS.find((l) => l === wanted.length) ?? USUAL, show), at: 0,
      limit: LIMITS.find((l) => l === wanted.limit) ?? 0, left: 0, ticked: ctx.now, drafts: {},
      lies: {}, close: {}, options: [], choices: {}, editing: [], absent: [], readyAt: 0, stages: [], stage: 0, points: {}, total: {},
      show, ...(show === 'off' ? {} : { opening: pickOpening(ctx) }),
    };
  },

  move(s, player, move, ctx) {
    if (!move || typeof move !== 'object' || !ctx.players.some((p) => p.id === player)) return;
    const m = move as { t?: unknown; text?: unknown; id?: unknown };
    switch (m.t) {
      case 'lie': {
        const text = checkLie(m.text);
        if (s.phase !== 'write' || !text) return;
        delete s.close[player];
        if (tooClose(current(s), text)) { s.close[player] = String(m.text); return; }
        s.lies[player] = { text, given: false };
        delete s.drafts[player];
        s.editing = without(s.editing, player);
        return;
      }
      case 'draft':
        if (!s.limit || s.phase !== 'write' || (player in s.lies && !s.editing.includes(player)) || typeof m.text !== 'string') return;
        s.drafts[player] = m.text.slice(0, LONGEST);
        return;
      case 'noIdea':
        if (s.phase !== 'write' || (player in s.lies && !s.editing.includes(player))) return;
        s.lies[player] = { text: prepared(s, player, ctx), given: true };
        delete s.drafts[player];
        delete s.close[player];
        s.editing = without(s.editing, player);
        return;
      case 'choose':
        if (s.phase !== 'choose' || typeof m.id !== 'number' || !offered(s, player, m.id)) return;
        s.choices[player] = m.id;
        s.editing = without(s.editing, player);
        return;
      case 'edit':
        if (asking(s) && !missing(s, ctx).some((p) => p.id === player)) s.editing.push(player);
        return;
      case 'skip':
        if (maySkip(s, player, ctx)) goOn(s, ctx);
        return;
      case 'next':
        if (!mayNext(s, player, ctx)) return;
        if (s.phase === 'intro') write(s, 0, ctx); else next(s, ctx);
        return;
    }
  },

  tick(s, ctx) {
    const passed = ctx.now - s.since;
    s.absent = s.absent.filter((id) => !ctx.players.some((p) => p.id === id && p.here));
    switch (s.phase) {
      case 'intro':
        if (passed > (s.show === 'presenter' ? TIME.spoken : TIME.intro)) write(s, 0, ctx);
        return;
      case 'write':
      case 'choose': {
        if (timeOver(s, ctx)) { goOn(s, ctx); return; }
        const others = awaited(s, ctx), anybody = Object.keys(s.phase === 'write' ? s.lies : s.choices).length > 0;
        if (others.some((p) => p.here) || !anybody) { s.readyAt = 0; return; }
        if (!s.readyAt) s.readyAt = ctx.now;
        if (ctx.now - s.readyAt >= (others.length ? TIME.gone : TIME.settle)) goOn(s, ctx);
        return;
      }
      case 'reveal': {
        if (passed < long(s)) return;
        if (scored(s)) { next(s, ctx); return; }
        s.stage++;
        s.since = ctx.now;
        if (scored(s)) for (const id of Object.keys(s.points)) s.total[id] = (s.total[id] ?? 0) + s.points[id]!;
        return;
      }
      case 'end': return;
    }
  },

  screen(s, ctx) {
    const waiting = asking(s) ? awaited(s, ctx).map((p) => p.id) : [], late = missing(s, ctx).map((p) => p.id);
    const stage = s.phase === 'reveal' ? s.stages[s.stage]! : null, open = !!stage && (stage.t === 'truth' || stage.t === 'points');
    const now = (): number | null => {
      if (!stage) return null;
      if ('option' in stage) return stage.option;
      return stage.t === 'rest' ? null : s.options.findIndex((o) => o.truth);
    };
    const done = asking(s) ? ctx.players.map((p) => p.id).filter((id) => !late.includes(id)) : [];
    return {
      phase: s.phase, stage: stage?.t ?? null, now: now(), n: s.at + 1, of: s.questions.length,
      text: s.phase === 'intro' || s.phase === 'end' ? '' : current(s).text,
      done, waiting, left: leftOf(s), ready: done.length > 0 && !waiting.length,
      options: s.phase === 'choose' || s.phase === 'reveal' ? s.options.map((o, i) => optionView(s, o, i)) : [],
      fact: open ? current(s).fact : '',
      show: showView(s, ctx),
      points: scored(s) ? s.points : {},
      total: s.total,
    };
  },

  phone(s, player, ctx) {
    const choice = s.choices[player], lie = s.lies[player], chosen = choice === undefined ? null : s.options[choice]!;
    const mine = (): string | null => {
      if (s.phase === 'write') return lie?.text ?? null;
      return s.phase === 'choose' ? chosen?.text ?? null : null;
    };
    return {
      phase: s.phase, scored: scored(s), n: s.at + 1, of: s.questions.length,
      text: asking(s) ? current(s).text : '',
      mine: mine(), given: s.phase === 'write' && !!lie?.given, editing: s.editing.includes(player), close: s.close[player] ?? null,
      draft: s.drafts[player] ?? null, limit: s.limit > 0, left: leftOf(s),
      options: s.phase === 'choose' ? s.options.map((o, id) => ({ id, text: o.text })).filter((o) => offered(s, player, o.id)) : [],
      waiting: asking(s) ? awaited(s, ctx).map((p) => p.id) : [],
      skip: maySkip(s, player, ctx), next: mayNext(s, player, ctx),
      result: scored(s) ? {
        points: s.points[player] ?? 0, found: !!chosen?.truth, missed: !chosen, truth: clean(current(s).truth), fooledBy: chosen?.by ?? [],
        fooled: s.options.flatMap((o, i) => (o.by.includes(player) ? believers(s, i) : [])),
      } : null,
      total: s.total[player] ?? 0, rank: 1 + ctx.players.filter((p) => (s.total[p.id] ?? 0) > (s.total[player] ?? 0)).length,
    };
  },

  result(s) { return s.phase === 'end' ? s.total : null; },
};
