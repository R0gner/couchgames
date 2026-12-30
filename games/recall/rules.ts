/** "Aus dem Kopf": everybody draws the same well-known sign from memory, then the original comes and lies down on every drawing. */
import type { Context, Game, PlayerId } from '../../frame/game';
import { hash } from '../../frame/hash';
import { patch } from '../../frame/strokes';
import { gridOf, isPour, type Op, type Paper } from './grid';
import { checkOps, MOST_POURS } from './ops';
import { compared, originalOf, type Packed } from './original';
import { content, originalFor } from './questions/index';
import { score, type Original } from './score';
import { KINDS, ROUNDS, TIME, USUAL } from './shared';
import { layOf, rectOf, type Lay, type Rect } from './stage';
import type { Sign } from './types';

export type Phase = 'intro' | 'draw' | 'show' | 'end';
/** During "show": 0 all drawings, 1 the original, 2 it lies down on every drawing and the points count up, 3 all of it is there */
export type Step = 0 | 1 | 2 | 3;

/** One sign with everything a running game needs of it. The paints lie in an order that says nothing, and so do the numbers in `grid`. */
export interface Asked { id: string; text: string; fact?: string; paints: string[]; paper?: Paper; svg: string; grid: Omit<Packed, 'hash'>; from: Sign['from'] }
export interface Worth { points: number; lay: Lay }

export interface State {
  phase: Phase;
  step: Step;
  since: number;
  signs: Asked[];
  at: number;
  /** Seconds to draw, 0 without a limit */
  limit: number;
  /** Milliseconds of the limit that are left. Stands still while the game does, because all phones are gone. */
  left: number;
  ticked: number;
  drawings: Record<PlayerId, Op[]>;
  /** What they are worth, as far as somebody has said "Fertig" and has not changed anything since */
  worth: Record<PlayerId, Worth>;
  /** The number of the last message with something drawn, so that a phone knows what has arrived */
  got: Record<PlayerId, number>;
  /** Phones that have asked for their own drawing, for example after loading the page again */
  asked: PlayerId[];
  done: PlayerId[];
  /** Went missing: nobody waits for them until they are back */
  absent: PlayerId[];
  readyAt: number;
  /** Whose drawings are shown, in the order in which they have joined */
  order: PlayerId[];
  total: Record<PlayerId, number>;
}

/** The original, never before its step */
export interface Solution { svg: string; at: Rect; fact: string | null; from: Sign['from'] }
export interface Drawn { id: PlayerId; ops: Op[]; points: number | null; lay: Lay | null }

interface Both {
  phase: Phase;
  step: Step;
  n: number;
  of: number;
  text: string;
  paints: string[];
  paper: Paper | null;
  /** Seconds until the time is over, null without a limit */
  left: number | null;
  solution: Solution | null;
}
export interface ScreenView extends Both {
  done: PlayerId[];
  waiting: PlayerId[];
  ready: boolean;
  drawn: Drawn[];
  total: Record<PlayerId, number>;
}
export interface PhoneView extends Both {
  /** Drawing: what the server has, only after the phone has asked for it */
  mine: Op[] | null;
  got: number;
  done: boolean;
  /** Has said "Weiß ich nicht" */
  passed: boolean;
  waiting: PlayerId[];
  skip: boolean;
  next: boolean;
  /** Once all of it is there */
  result: { ops: Op[]; points: number; lay: Lay; /** Of several */ best: boolean } | null;
  total: number;
  rank: number;
}

export type Move =
  /** Replaces everything from stroke `from` on */
  | { t: 'paint'; n: number; seq: number; from: number; strokes: Op[] }
  | { t: 'load' } | { t: 'done' } | { t: 'edit' } | { t: 'skip' } | { t: 'next' };

const signOf = (s: State): Asked => s.signs[s.at]!;
const missing = (s: State, ctx: Context) => (s.phase === 'draw' ? ctx.players.filter((p) => !s.done.includes(p.id)) : []);
const awaited = (s: State, ctx: Context) => missing(s, ctx).filter((p) => p.here || !s.absent.includes(p.id));

function enter(s: State, phase: Phase, ctx: Context, step: Step = 0): void {
  s.phase = phase;
  s.step = step;
  s.since = s.ticked = ctx.now;
  s.readyAt = 0;
  s.left = phase === 'draw' ? s.limit * 1000 : 0;
}

function draw(s: State, at: number, ctx: Context): void {
  s.at = at;
  s.drawings = {};
  s.worth = {};
  s.got = {};
  s.asked = [];
  s.done = [];
  s.order = [];
  enter(s, 'draw', ctx);
  ctx.use(signOf(s).id);
}

/** What everybody has been waiting for is there, or nobody waits any longer */
function show(s: State, ctx: Context): void {
  s.absent = Array.from(new Set(s.absent.concat(missing(s, ctx).filter((p) => !p.here).map((p) => p.id))));
  s.order = ctx.players.map((p) => p.id).filter((id) => s.drawings[id]?.length);
  // Nobody has drawn anything: everybody still wants to see it
  enter(s, 'show', ctx, s.order.length ? 0 : 1);
}

function next(s: State, ctx: Context): void {
  if (s.at + 1 < s.signs.length) { draw(s, s.at + 1, ctx); return; }
  for (const p of ctx.players) s.total[p.id] = s.total[p.id] ?? 0;
  enter(s, 'end', ctx);
}

// ---- what a drawing is worth

/** Unpacked once for every sign of a running game */
const originals = new WeakMap<Asked, Original>();
function originalIn(sign: Asked): Original {
  let o = originals.get(sign);
  if (!o) { o = originalOf(sign, sign.grid); originals.set(sign, o); }
  return o;
}
function worthOf(sign: Asked, ops: readonly Op[]): Worth {
  const drawing = compared(sign, gridOf(ops, sign.paper)), { points, place } = score(originalIn(sign), drawing);
  return { points, lay: layOf(drawing, place, sign.paper) };
}
/** Takes a tenth of a second or more, so one at a time. false: there was nothing left to do. */
function weigh(s: State, whose: readonly PlayerId[]): boolean {
  const id = whose.find((p) => s.drawings[p]?.length && !s.worth[p]);
  if (id === undefined) return false;
  s.worth[id] = worthOf(signOf(s), s.drawings[id]!);
  return true;
}

// ----

/** The host may go on without the others: when somebody is gone, or after a while */
const maySkip = (s: State, player: PlayerId, ctx: Context): boolean => {
  if (player !== ctx.host || missing(s, ctx).some((p) => p.id === player)) return false;
  const others = awaited(s, ctx);
  return others.length > 0 && (others.some((p) => !p.here) || ctx.now - s.since > TIME.patience);
};
const mayNext = (s: State, player: PlayerId, ctx: Context): boolean => player === ctx.host && (s.phase === 'intro' || (s.phase === 'show' && s.step === 3));

/** After a longer pause than this the game has stood still */
const PAUSE = 5000;
/** Counts down, true once the time is over and the last strokes had time to arrive */
function timeOver(s: State, ctx: Context): boolean {
  s.left -= Math.min(PAUSE, ctx.now - s.ticked);
  s.ticked = ctx.now;
  return s.limit > 0 && s.left <= -TIME.grace;
}

const drawnBy = (s: State, ctx: Context): PlayerId[] => s.order.filter((id) => ctx.players.some((p) => p.id === id));

function solutionOf(s: State): Solution | null {
  if (s.phase !== 'show' || s.step < 1) return null;
  const sign = signOf(s);
  return { svg: sign.svg, at: rectOf(originalIn(sign).grid, sign.paper), fact: sign.fact ?? null, from: sign.from };
}

function both(s: State): Both {
  const sign = s.phase === 'intro' || s.phase === 'end' ? null : signOf(s);
  return {
    phase: s.phase, step: s.step, n: s.at + 1, of: s.signs.length,
    text: sign?.text ?? '', paints: sign?.paints ?? [], paper: sign?.paper ?? null,
    left: s.phase === 'draw' && s.limit ? Math.max(0, Math.ceil(s.left / 1000)) : null,
    solution: solutionOf(s),
  };
}

// ---- before the start

/** The host's choice. Kinds without any sign are as good as switched off. */
function read(option: unknown): { rounds: number; limit: number; kinds: readonly Sign['kind'][] } {
  const o = (option && typeof option === 'object' ? option : { rounds: option }) as { rounds?: unknown; limit?: unknown; kinds?: unknown };
  const limit = typeof o.limit === 'number' && o.limit >= 10 && o.limit <= 600 ? Math.round(o.limit) : 0, on = Array.isArray(o.kinds) ? o.kinds as unknown[] : KINDS;
  return { rounds: ROUNDS.find((r) => r === o.rounds) ?? USUAL, limit, kinds: KINDS.filter((k) => on.includes(k)) };
}

/**
 * What nobody has seen comes first, then what was the longest ago for everybody. Of that every kind gets equally many, as far as there
 * are enough of it, and the same kind only comes twice in a row if there is no other way.
 */
export function choose(ctx: Context, count: number, kinds: readonly Sign['kind'][], all: readonly Sign[] = content.in(ctx.language)): Sign[] {
  const ago = new Map(Array.from(ctx.seen, (id, i) => [id, i + 1])), wanted = all.filter((s) => kinds.includes(s.kind));
  const pool = (wanted.length ? wanted : all).map((sign) => ({ sign, luck: ctx.random() })).sort((a, b) => (ago.get(a.sign.id) ?? 0) - (ago.get(b.sign.id) ?? 0) || a.luck - b.luck).map((x) => x.sign);
  const taken: Sign[] = [], many = (list: readonly Sign[], kind: Sign['kind']): number => list.filter((s) => s.kind === kind).length;
  while (taken.length < Math.min(count, pool.length)) {
    const rest = pool.filter((s) => !taken.includes(s)), fresh = rest.filter((s) => !ago.has(s.id)), from = fresh.length ? fresh : rest;
    const least = Math.min(...from.map((s) => many(taken, s.kind)));
    taken.push(from.find((s) => many(taken, s.kind) === least)!);
  }
  const out: Sign[] = [];
  while (out.length < taken.length) {
    // The kind with the most left first, otherwise it is alone at the end
    const rest = taken.filter((s) => !out.includes(s)), other = rest.filter((s) => s.kind !== out[out.length - 1]?.kind), from = other.length ? other : rest;
    const most = Math.max(...from.map((s) => many(rest, s.kind))), first = from.filter((s) => many(rest, s.kind) === most);
    out.push(first[Math.floor(ctx.random() * first.length)]!);
  }
  return out;
}

/** The paints in another order, and the original with the same numbers. Otherwise the first paint would always be the one of the largest area. */
export function ask({ id, text, fact, paints, paper, from }: Sign, { svg, grid: { hash: _, ...grid } } = originalFor(id)): Asked {
  const order = paints.map((_p, i) => i).sort((a, b) => (hash(`${id} ${paints[a]!}`) < hash(`${id} ${paints[b]!}`) ? -1 : 1));
  // a is the paper. On a flag there is one more, for what is white.
  const runs = grid.runs.replace(/[a-z]/g, (letter) => { const to = order.indexOf(letter.charCodeAt(0) - 98); return to < 0 ? letter : String.fromCharCode(98 + to); });
  return { id, text, ...(fact ? { fact: fact.text } : {}), paints: order.map((i) => paints[i]!), ...(paper ? { paper } : {}), svg, grid: { ...grid, runs }, from };
}

export const recall: Game<State, ScreenView, PhoneView> = {
  id: 'recall',
  asksIn: content.asksIn,
  players: { min: 1, max: 8 },

  start(ctx, option) {
    const { rounds, limit, kinds } = read(option);
    return {
      phase: 'intro', step: 0, since: ctx.now, signs: choose(ctx, rounds, kinds).map((sign) => ask(sign)), at: 0, limit, left: 0, ticked: ctx.now,
      drawings: {}, worth: {}, got: {}, asked: [], done: [], absent: [], readyAt: 0, order: [], total: {},
    };
  },

  move(s, player, move, ctx) {
    if (!move || typeof move !== 'object' || !ctx.players.some((p) => p.id === player)) return;
    const m = move as { t?: unknown; n?: unknown; seq?: unknown; from?: unknown; strokes?: unknown }, drawing = s.phase === 'draw';
    switch (m.t) {
      case 'paint': {
        if (!drawing || m.n !== s.at + 1 || s.done.includes(player) || typeof m.seq !== 'number' || !Number.isSafeInteger(m.seq)) return;
        const old = s.drawings[player] ?? [], strokes = checkOps(m.strokes, signOf(s).paints.length), all = strokes && patch(old, m.from, strokes);
        if (!all || all.filter(isPour).length > MOST_POURS) return;
        // A phone that only says that nothing is new changes nothing
        if (strokes.length || all.length !== old.length) delete s.worth[player];
        s.drawings[player] = all;
        s.got[player] = m.seq;
        s.asked = s.asked.filter((id) => id !== player);
        return;
      }
      case 'load':
        if (drawing && !s.asked.includes(player)) s.asked.push(player);
        return;
      case 'done':
        // With nothing on the paper it means "Weiß ich nicht"
        if (drawing && !s.done.includes(player)) s.done.push(player);
        return;
      case 'edit':
        if (drawing) s.done = s.done.filter((id) => id !== player);
        return;
      case 'skip':
        if (maySkip(s, player, ctx)) show(s, ctx);
        return;
      case 'next':
        if (!mayNext(s, player, ctx)) return;
        if (s.phase === 'intro') draw(s, 0, ctx); else next(s, ctx);
        return;
    }
  },

  tick(s, ctx) {
    const passed = ctx.now - s.since;
    s.absent = s.absent.filter((id) => !ctx.players.some((p) => p.id === id && p.here));
    switch (s.phase) {
      case 'intro':
        if (passed > TIME.intro) draw(s, 0, ctx);
        return;
      case 'draw': {
        if (timeOver(s, ctx)) { show(s, ctx); return; }
        weigh(s, s.done);
        const others = awaited(s, ctx);
        if (others.some((p) => p.here) || !s.done.length) { s.readyAt = 0; return; }
        if (!s.readyAt) s.readyAt = ctx.now;
        if (ctx.now - s.readyAt >= (others.length ? TIME.gone : TIME.settle)) show(s, ctx);
        return;
      }
      case 'show': {
        const go = (step: Step): void => { s.step = step; s.since = ctx.now; };
        switch (s.step) {
          case 0:
            if (weigh(s, s.order) || passed < TIME.look + s.order.length * TIME.each) return;
            go(1);
            return;
          case 1:
            if (passed < TIME.original) return;
            for (const id of s.order) s.total[id] = (s.total[id] ?? 0) + s.worth[id]!.points;
            go(s.order.length ? 2 : 3);
            return;
          case 2:
            if (passed >= TIME.lay) go(3);
            return;
          case 3:
            if (passed >= TIME.rest) next(s, ctx);
            return;
        }
        return;
      }
      case 'end': return;
    }
  },

  screen(s, ctx) {
    const drawing = s.phase === 'draw', waiting = awaited(s, ctx).map((p) => p.id), known = s.step >= 2;
    const done = drawing ? ctx.players.map((p) => p.id).filter((id) => s.done.includes(id)) : [];
    return {
      ...both(s), done, waiting, ready: drawing && !waiting.length && done.length > 0, total: s.total,
      drawn: s.phase === 'show' ? drawnBy(s, ctx).map((id) => ({ id, ops: s.drawings[id]!, points: known ? s.worth[id]!.points : null, lay: known ? s.worth[id]!.lay : null })) : [],
    };
  },

  phone(s, player, ctx) {
    const drawing = s.phase === 'draw', done = drawing && s.done.includes(player), ops = s.drawings[player], worth = s.phase === 'show' && s.step === 3 && ops?.length ? s.worth[player] : undefined;
    return {
      ...both(s),
      mine: drawing && s.asked.includes(player) ? ops ?? [] : null, got: drawing ? s.got[player] ?? 0 : 0, done, passed: done && !ops?.length,
      waiting: awaited(s, ctx).map((p) => p.id),
      skip: maySkip(s, player, ctx), next: mayNext(s, player, ctx),
      result: worth ? { ops: ops!, ...worth, best: worth.points > 0 && drawnBy(s, ctx).length > 1 && drawnBy(s, ctx).every((id) => s.worth[id]!.points <= worth.points) } : null,
      total: s.total[player] ?? 0, rank: 1 + ctx.players.filter((p) => (s.total[p.id] ?? 0) > (s.total[player] ?? 0)).length,
    };
  },

  result(s) { return s.phase === 'end' ? s.total : null; },
};
