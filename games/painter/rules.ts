/** "Meisterwerk": everybody paints the same thing on the phone, then everybody rates the pictures without knowing whose they are. */
import type { Context, Game, PlayerId } from '../../frame/game';
import { checkStrokes, patch, type Picture } from './picture';
import { MOST_RATING, average, award, type Ratings } from './points';
import { content } from './questions/index';
import { RATE_SECONDS, ROUNDS, TIME, USUAL } from './shared';
import type { Thing } from './types';

export type Phase = 'intro' | 'paint' | 'rate' | 'show' | 'end';

export interface State {
  phase: Phase;
  /** During "show": 0 one picture after the other is hung up, 1 all of them are there */
  step: number;
  since: number;
  things: Thing[];
  at: number;
  /** Seconds to paint, 0 without a limit */
  limit: number;
  /** Milliseconds of the limit that are left. Stands still while the game does, because all phones are gone. */
  left: number;
  ticked: number;
  pictures: Record<PlayerId, Picture>;
  /** The number of the last message with something painted, so that a phone knows what has arrived */
  got: Record<PlayerId, number>;
  /** Phones that have asked for their own picture, for example after loading the page again */
  asked: PlayerId[];
  done: PlayerId[];
  /** Went missing: nobody waits for them until they are back */
  absent: PlayerId[];
  readyAt: number;
  /** Whose pictures are shown, by chance. This never leaves the server before the wall. */
  order: PlayerId[];
  /** Which of them */
  picture: number;
  ratings: Ratings;
  points: Record<PlayerId, number>;
  total: Record<PlayerId, number>;
}

export interface Hung { id: PlayerId; picture: Picture; points: number; average: number | null }

interface Both {
  phase: Phase;
  step: number;
  n: number;
  of: number;
  thing: string;
  /** Seconds until the time is over, null without a limit. While rating only the last ones, every change sends the picture again. */
  left: number | null;
  /** While rating: the picture, without a name */
  picture: Picture | null;
  /** Which picture this is, from 1 on */
  nth: number;
  pictures: number;
}
export interface ScreenView extends Both {
  done: PlayerId[];
  waiting: PlayerId[];
  ready: boolean;
  /** Best first */
  wall: Hung[];
  total: Record<PlayerId, number>;
}
export interface PhoneView extends Both {
  /** Painting: what the server has, only after the phone has asked for it */
  mine: Picture | null;
  got: number;
  done: boolean;
  waiting: PlayerId[];
  /** Rating: what this phone has tapped */
  rated: number | null;
  /** This is their own picture. Only said after the tap. */
  own: boolean;
  skip: boolean;
  next: boolean;
  result: { points: number; average: number | null; place: number; of: number } | null;
  /** After rating: all pictures of this round, best first */
  wall: Hung[];
  total: number;
  rank: number;
}

export type Move =
  /** Replaces everything from stroke `from` on */
  | { t: 'paint'; n: number; seq: number; from: number; strokes: Picture }
  | { t: 'load' } | { t: 'done' } | { t: 'edit' }
  | { t: 'rate'; n: number; nth: number; value: number }
  | { t: 'skip' } | { t: 'next' };

const thingOf = (s: State) => s.things[s.at]!;
const painter = (s: State): PlayerId => s.order[s.picture]!;

/** Who has not done yet what everybody is waiting for */
const missing = (s: State, ctx: Context) => ctx.players.filter((p) => {
  switch (s.phase) {
    case 'paint': return !s.done.includes(p.id);
    case 'rate': return !(p.id in s.ratings[painter(s)]!);
    default: return false;
  }
});
const awaited = (s: State, ctx: Context) => missing(s, ctx).filter((p) => p.here || !s.absent.includes(p.id));

const limitOf = (s: State): number => {
  if (!s.limit) return 0;
  return { paint: s.limit, rate: RATE_SECONDS }[s.phase as string] ?? 0;
};

const enter = (s: State, phase: Phase, ctx: Context): void => { s.phase = phase; s.step = 0; s.since = s.ticked = ctx.now; s.readyAt = 0; s.left = limitOf(s) * 1000; };

function paint(s: State, at: number, ctx: Context): void {
  s.at = at;
  s.pictures = {};
  s.got = {};
  s.asked = [];
  s.done = [];
  s.order = [];
  s.picture = 0;
  s.ratings = {};
  s.points = {};
  enter(s, 'paint', ctx);
  ctx.use(thingOf(s).id);
}

function rate(s: State, ctx: Context): void {
  s.order = ctx.players.map((p) => p.id).filter((id) => s.pictures[id]?.length);
  for (let i = s.order.length - 1; i > 0; i--) {
    const j = Math.floor(ctx.random() * (i + 1));
    [s.order[i], s.order[j]] = [s.order[j]!, s.order[i]!];
  }
  s.ratings = Object.fromEntries(s.order.map((id) => [id, {}]));
  s.picture = 0;
  // Nobody has painted anything
  if (!s.order.length) { next(s, ctx); return; }
  enter(s, 'rate', ctx);
}

function next(s: State, ctx: Context): void {
  if (s.at + 1 < s.things.length) paint(s, s.at + 1, ctx); else enter(s, 'end', ctx);
}

/** What everybody has been waiting for is there, or nobody waits any longer */
function advance(s: State, ctx: Context): void {
  s.absent = Array.from(new Set(s.absent.concat(missing(s, ctx).filter((p) => !p.here).map((p) => p.id))));
  if (s.phase === 'paint') { rate(s, ctx); return; }
  if (s.picture + 1 < s.order.length) { s.picture++; enter(s, 'rate', ctx); return; }
  s.points = award(s.order, s.ratings);
  for (const id of s.order) s.total[id] = (s.total[id] ?? 0) + s.points[id]!;
  enter(s, 'show', ctx);
}

/** The host may go on without the others: when somebody is gone, or after a while */
const maySkip = (s: State, player: PlayerId, ctx: Context): boolean => {
  if (player !== ctx.host || missing(s, ctx).some((p) => p.id === player)) return false;
  const others = awaited(s, ctx);
  return others.length > 0 && (others.some((p) => !p.here) || ctx.now - s.since > TIME.patience);
};
const mayNext = (s: State, player: PlayerId, ctx: Context): boolean => player === ctx.host && (s.phase === 'intro' || (s.phase === 'show' && s.step === 1));

/** After a longer pause than this the game has stood still */
const PAUSE = 5000;
/** Counts down, true once the time is over and the last strokes had time to arrive */
function timeOver(s: State, ctx: Context): boolean {
  s.left -= Math.min(PAUSE, ctx.now - s.ticked);
  s.ticked = ctx.now;
  return limitOf(s) > 0 && s.left <= -TIME.grace;
}
function left(s: State): number | null {
  const seconds = Math.max(0, Math.ceil(s.left / 1000));
  return !limitOf(s) || (s.phase === 'rate' && seconds > 10) ? null : seconds;
}

/** Best first. Somebody who has left has taken their picture along. */
const wall = (s: State, ctx: Context): Hung[] => s.order.filter((id) => ctx.players.some((p) => p.id === id))
  .map((id) => ({ id, picture: s.pictures[id]!, points: s.points[id] ?? 0, average: average(s.ratings, id) }))
  .sort((a, b) => b.points - a.points || (b.average ?? 0) - (a.average ?? 0));

/** An easy one first, then the kinds take turns. What the group has not seen comes first, then what it has seen the longest ago. */
export function choose(ctx: Context, count: number): Thing[] {
  const ago = new Map(Array.from(ctx.seen, (id, i) => [id, i + 1]));
  const shuffled = content.in(ctx.language).map((thing) => ({ thing, luck: ctx.random() })).sort((a, b) => a.luck - b.luck).map((x) => x.thing)
    .sort((a, b) => (ago.get(a.id) ?? 0) - (ago.get(b.id) ?? 0));
  const turns = ['easy', 'tricky', 'funny'] as const, out: Thing[] = [];
  for (let i = 0; i < count; i++) out.push(shuffled.find((t) => t.kind === turns[i % 3] && !out.includes(t))!);
  return out;
}

/** The host's choice: only a number of rounds, or that and the seconds for painting */
function read(option: unknown): { rounds: number; limit: number } {
  const o = (option && typeof option === 'object' ? option : { rounds: option }) as { rounds?: unknown; limit?: unknown };
  const limit = typeof o.limit === 'number' && o.limit >= 10 && o.limit <= 600 ? Math.round(o.limit) : 0;
  return { rounds: ROUNDS.find((r) => r === o.rounds) ?? USUAL, limit };
}

function both(s: State): Both {
  const rating = s.phase === 'rate';
  return {
    phase: s.phase, step: s.step, n: s.at + 1, of: s.things.length,
    thing: s.phase === 'intro' || s.phase === 'end' ? '' : thingOf(s).text,
    left: left(s),
    picture: rating ? s.pictures[painter(s)]! : null, nth: rating ? s.picture + 1 : 0, pictures: rating ? s.order.length : 0,
  };
}

export const painterGame: Game<State, ScreenView, PhoneView> = {
  id: 'painter',
  asksIn: content.asksIn,
  players: { min: 3, max: 8 },

  start(ctx, option) {
    const { rounds, limit } = read(option);
    return {
      phase: 'intro', step: 0, since: ctx.now, things: choose(ctx, rounds), at: 0, limit, left: 0, ticked: ctx.now, pictures: {}, got: {}, asked: [], done: [], absent: [],
      readyAt: 0, order: [], picture: 0, ratings: {}, points: {}, total: {},
    };
  },

  move(s, player, move, ctx) {
    if (!move || typeof move !== 'object' || !ctx.players.some((p) => p.id === player)) return;
    const m = move as { t?: unknown; n?: unknown; nth?: unknown; seq?: unknown; from?: unknown; strokes?: unknown; value?: unknown };
    const painting = s.phase === 'paint';
    switch (m.t) {
      case 'paint': {
        if (!painting || m.n !== s.at + 1 || s.done.includes(player) || typeof m.seq !== 'number' || !Number.isSafeInteger(m.seq)) return;
        const strokes = checkStrokes(m.strokes), picture = strokes && patch(s.pictures[player] ?? [], m.from, strokes);
        if (!picture) return;
        s.pictures[player] = picture;
        s.got[player] = m.seq;
        s.asked = s.asked.filter((id) => id !== player);
        return;
      }
      case 'load':
        if (painting && !s.asked.includes(player)) s.asked.push(player);
        return;
      case 'done':
        if (painting && s.pictures[player]?.length && !s.done.includes(player)) s.done.push(player);
        return;
      case 'edit':
        if (painting) s.done = s.done.filter((id) => id !== player);
        return;
      case 'rate': {
        // A tap that was meant for the picture before does not count for this one
        if (s.phase !== 'rate' || m.n !== s.at + 1 || m.nth !== s.picture + 1) return;
        const v = m.value;
        if (typeof v !== 'number' || !Number.isInteger(v) || v < 1 || v > MOST_RATING) return;
        s.ratings[painter(s)]![player] = v;
        // Time to change it once more
        s.readyAt = 0;
        return;
      }
      case 'skip':
        if (maySkip(s, player, ctx)) advance(s, ctx);
        return;
      case 'next':
        if (!mayNext(s, player, ctx)) return;
        if (s.phase === 'intro') paint(s, 0, ctx); else next(s, ctx);
        return;
    }
  },

  tick(s, ctx) {
    const passed = ctx.now - s.since;
    s.absent = s.absent.filter((id) => !ctx.players.some((p) => p.id === id && p.here));
    switch (s.phase) {
      case 'intro':
        if (passed > TIME.intro) paint(s, 0, ctx);
        return;
      case 'paint':
      case 'rate': {
        if (timeOver(s, ctx)) { advance(s, ctx); return; }
        const others = awaited(s, ctx), some = s.phase === 'paint' ? s.done.length : Object.keys(s.ratings[painter(s)]!).length;
        if (others.some((p) => p.here) || !some) { s.readyAt = 0; return; }
        if (!s.readyAt) s.readyAt = ctx.now;
        const wait = s.phase === 'paint' ? TIME.settle : TIME.change;
        if (ctx.now - s.readyAt >= (others.length ? TIME.gone : wait)) advance(s, ctx);
        return;
      }
      case 'show':
        if (s.step === 0) {
          if (passed >= TIME.before + s.order.length * TIME.each) { s.step = 1; s.since = ctx.now; }
          return;
        }
        if (passed >= TIME.wall) next(s, ctx);
        return;
      case 'end': return;
    }
  },

  screen(s, ctx) {
    const busy = s.phase === 'paint' || s.phase === 'rate', waiting = awaited(s, ctx).map((p) => p.id), open = missing(s, ctx).map((p) => p.id);
    const done = busy ? ctx.players.map((p) => p.id).filter((id) => !open.includes(id)) : [];
    return { ...both(s), done, waiting, ready: busy && !waiting.length && done.length > 0, wall: s.phase === 'show' ? wall(s, ctx) : [], total: s.total };
  },

  phone(s, player, ctx) {
    const painting = s.phase === 'paint', rated = s.phase === 'rate' ? s.ratings[painter(s)]![player] ?? null : null;
    const hung = s.phase === 'show' && s.step === 1 ? wall(s, ctx) : [], mine = hung.find((h) => h.id === player);
    return {
      ...both(s),
      mine: painting && s.asked.includes(player) ? s.pictures[player] ?? [] : null, got: painting ? s.got[player] ?? 0 : 0, done: painting && s.done.includes(player),
      waiting: painting ? awaited(s, ctx).map((p) => p.id) : [],
      rated, own: rated !== null && painter(s) === player,
      skip: maySkip(s, player, ctx), next: mayNext(s, player, ctx),
      result: mine ? { points: mine.points, average: mine.average, place: 1 + hung.filter((h) => h.points > mine.points).length, of: hung.length } : null,
      wall: hung,
      total: s.total[player] ?? 0, rank: 1 + ctx.players.filter((p) => (s.total[p.id] ?? 0) > (s.total[player] ?? 0)).length,
    };
  },

  result(s) { return s.phase === 'end' ? s.total : null; },
};
