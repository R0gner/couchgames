import type { Language } from '../../frame/content';
import type { Context } from '../../frame/game';
import { distance } from './map/geo';
import { content, newest } from './questions/index';
import { newFor, spreading } from './shares';
import type { Question, YearQuestion } from './types';

/** Which language the questions are in for a group that speaks this one */
export const asksIn = content.asksIn;

export type KindName = Question['kind'];
/**
 * Like the kinds, but told apart by what they are asked with. Places: a photo, the name of a town, a riddle. Years: in words, a photo,
 * three clues. Music is one, whatever is asked about it. A country that is heard, its language or its anthem, is not one that is seen.
 */
export type Sort = Exclude<KindName, 'place'> | 'photo' | 'town' | 'riddle' | 'then' | 'clues' | 'music' | 'anthem' | 'speech';

interface Plan {
  /** false: does not come at all. This is the switch. */
  on: boolean;
  /** So many at most in one game */
  most?: number;
  /** Never the first or the last question */
  inside?: boolean;
}
/** Which questions come in a game. A new kind needs a line here. */
export const PLAN: Readonly<Record<Sort, Plan>> = {
  number: { on: true },
  photo: { on: true },
  town: { on: true },
  riddle: { on: true },
  year: { on: true },
  then: { on: true },
  clues: { on: true },
  order: { on: true },
  country: { on: true, most: 3 },
  age: { on: true, most: 1 },
  sound: { on: true },
  word: { on: true, most: 3 },
  music: { on: true, most: 1 },
  speech: { on: true, most: 1 },
  who: { on: true, most: 1 },
  anthem: { on: true, most: 1 },
  close: { on: true, most: 1 },
  draw: { on: true, most: 1, inside: true },
  seconds: { on: true, most: 1, inside: true },
  amount: { on: true, most: 1, inside: true },
};
/** What the game is mostly about, evenly. Those in one list take turns. */
const MAIN: readonly (readonly Sort[])[] = [['number'], ['photo', 'town', 'riddle'], ['year', 'then', 'clues'], ['order']];
const MAIN_SHARE = 0.6;
/** One of these begins: whoever plays for the first time knows at once what to do */
const BEGINS: readonly Sort[] = ['number', 'photo', 'town', 'riddle', 'year', 'then'];
/** Everything else, as different as possible. Each comes as often as there is of it (LASTS), but never more often than its share. */
const EXTRA: readonly { sorts: readonly Sort[]; share?: number }[] = [
  { sorts: ['country'] }, { sorts: ['sound'] }, { sorts: ['word'] }, { sorts: ['speech', 'anthem'] }, { sorts: ['close'] }, { sorts: ['age', 'who'], share: 0.5 }, { sorts: ['music'], share: 0.5 },
];
/**
 * What there is of a kind should last for so many games of the usual length. So a kind with little comes seldom, one with a lot takes its place,
 * and more questions make a kind come more often by themselves.
 */
const LASTS = 60;
/** From here on there is enough of a kind to come as often as the others it takes turns with */
const PLENTY = 45;
/** Good now and then only: in this share of the games there is one of them, never two of one line */
const SELDOM: readonly { sorts: readonly Sort[]; share: number }[] = [{ sorts: ['draw'], share: 0.5 }, { sorts: ['amount', 'seconds'], share: 0.25 }];
/** Kinds with questions that belong to a time. Chosen in this order: of the first ones there are the fewest, and the years can make up for what was not in them. */
const TIMED: readonly Sort[] = ['age', 'who', 'music', 'word', 'number', 'clues', 'then', 'year'];
declare const __BUILD__: string;
/** The browser tests want to see everything in one game */
const EVERYTHING = __BUILD__ === 'e2e';

/** How many questions the host can choose */
export const LENGTHS = [10, 15, 20] as const;
export const USUAL = 15;

/** Makes up a new question of a kind that is not written down */
export type Maker = (ctx: Context, n: number) => Question;
export type Makers = Partial<Record<Sort, Maker>>;

const yearSort = (q: YearQuestion): Sort => {
  if (q.sound) return 'music';
  if (q.picture) return 'then';
  return q.id.startsWith('clues-') ? 'clues' : 'year';
};
export const sortOf = (q: Question): Sort => {
  switch (q.kind) {
    case 'year': return yearSort(q);
    case 'sound': return q.id.startsWith('music-') ? 'music' : 'sound';
    case 'country': return q.show === 'anthem' || q.show === 'speech' ? q.show : 'country';
    case 'place':
      if (q.picture) return 'photo';
      return q.id.startsWith('riddle-') ? 'riddle' : 'town';
    default: return q.kind;
  }
};

/** Closer together than this, in km, and the one gives the other away: Bremen and its town musicians */
export const APART = 30;
/** Not a town and then its photo, not the flag and then the outline of the same country, not the year of a song and then its name */
const sameTarget = (a: Question, b: Question): boolean => {
  if ('about' in a && 'about' in b && a.about && a.about === b.about) return true;
  if (a.kind === 'place' && b.kind === 'place') return distance(a, b) < APART;
  return a.kind === 'country' && b.kind === 'country' && a.country === b.country;
};

export const shuffled = <T>(list: readonly T[], random: () => number): T[] => {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
};

/**
 * Never the same kind twice in a row, what does not belong at the ends is not there, and something of BEGINS begins. null if it did not work out.
 * loose: with few kinds that cannot be, then as much of it as there can be.
 */
function arrange(chosen: readonly Question[], random: () => number, loose = false): Question[] | null {
  const left = new Map<KindName, Question[]>(), out: Question[] = [];
  for (const q of shuffled(chosen, random)) left.set(q.kind, (left.get(q.kind) ?? []).concat(q));
  while (out.length < chosen.length) {
    const last = out[out.length - 1]?.kind, end = !out.length || out.length === chosen.length - 1;
    const all = Array.from(left.entries()).filter(([, list]) => list.length), others = all.filter(([kind]) => kind !== last);
    const best = others.filter(([, list]) => {
      const sort = sortOf(list[0]!);
      return !(end && PLAN[sort].inside) && (out.length > 0 || BEGINS.includes(sort));
    });
    const may = best.length || !loose ? best : [others, all].find((l) => l.length)!;
    // Those with the most left come more often, so that they do not all remain for the end
    const weights = may.map(([, list]) => list.length ** 2);
    let at = random() * weights.reduce((a, b) => a + b, 0);
    const chosenOne = may.find((_, i) => (at -= weights[i]!) < 0) ?? may[0];
    if (!chosenOne) return null;
    out.push(chosenOne[1].shift()!);
  }
  return out;
}

/** For trying out: what is translated already, and kinds that have nothing yet in German */
export function drafted(language: Language): readonly Question[] {
  const there: readonly Question[] = content.draft(language), sorts = new Set(there.map(sortOf));
  return there.concat(content.in('de').filter((q) => !sorts.has(sortOf(q))));
}

/**
 * All there is for each kind: the newest ones first, then the others that are new to this group, then those that ask something else about what they
 * have had, then what was seen the longest ago
 */
export function pilesOf(
  ctx: Context, count: number, makers: Makers, pool: readonly Question[] = content.in(ctx.language), first: ReadonlySet<string> = newest,
  most = (sort: Sort): number => PLAN[sort].most ?? count,
): Map<Sort, Question[]> {
  const age = new Map(Array.from(ctx.seen).map((id, i) => [id, i])), piles = new Map<Sort, Question[]>();
  const isNew = newFor(ctx.seen, pool);
  const turn = (q: Question): number => {
    if (isNew(q)) return first.has(q.id) ? -3 : -2;
    return age.get(q.id) ?? -1;
  };
  // Asked once for each: sorting would ask again and again
  const turns = new Map(pool.map((q) => [q, turn(q)]));
  for (const q of shuffled(pool, ctx.random).sort((a, b) => turns.get(a)! - turns.get(b)!)) {
    const sort = sortOf(q), pile = piles.get(sort);
    if (pile) pile.push(q); else piles.set(sort, [q]);
  }
  for (const sort of Object.keys(makers) as Sort[]) piles.set(sort, Array.from({ length: most(sort) }, (_, n) => makers[sort]!(ctx, n)));
  return piles;
}

/** How many different things there are to ask about in each kind, however many questions there are about one of them */
function stockOf(pool: readonly Question[]): (sort: Sort) => number {
  const things = new Map<Sort, Set<string>>();
  for (const q of pool) {
    const sort = sortOf(q), there = things.get(sort) ?? new Set();
    things.set(sort, there.add(('about' in q && q.about) || q.id));
  }
  // What chance makes up never runs out
  return (sort) => things.get(sort)?.size ?? PLENTY;
}

/** With fewer kinds than this, or less than half of what the game is mostly about, the host has chosen something special, and the usual shares give way */
const ENOUGH = 4;
/** How many there may be of each. What usually comes seldom comes more often then, but only half as much as each of the others. */
function mostOf(count: number, on: (sort: Sort) => boolean): { few: boolean; most: (sort: Sort) => number } {
  const rare = SELDOM.flatMap((line) => line.sorts.filter(on));
  // Photo, town and riddle are one kind
  const main = MAIN.filter((group) => group.some(on)).length, others = main + EXTRA.filter((e) => e.sorts.some(on)).length;
  const few = (others < ENOUGH || main * 2 < MAIN.length) && others + rare.length > 0;
  const more = others ? Math.max(1, Math.round(count / (2 * others + rare.length))) : count;
  return {
    few,
    most: (sort) => {
      if (few) return rare.includes(sort) ? more : count;
      return PLAN[sort].most ?? count;
    },
  };
}

/**
 * The questions of one game: about 60 % of MAIN, the rest as different as possible, what belongs to a time from all times evenly (shares.ts),
 * and nothing this group has seen as long as there is something new. sorts: only these, all if it is left out or empty.
 */
export function pick(ctx: Context, count: number, makers: Makers = {}, pool: readonly Question[] = content.in(ctx.language), sorts?: ReadonlySet<Sort>): Question[] {
  const on = (sort: Sort): boolean => PLAN[sort].on && (!sorts?.size || sorts.has(sort)), { few, most } = mostOf(count, on);
  const chosen: Question[] = [], piles = pilesOf(ctx, count, makers, pool, newest, most), had = new Map<Sort, number>();

  const isNew = newFor(ctx.seen, pool);
  const times = (sort: Sort) => had.get(sort) ?? 0;
  const fits = (q: Question): boolean => !chosen.some((c) => sameTarget(c, q));
  // Those of TIMED are only counted at first, so they are all still in their pile
  const news = new Map(TIMED.map((sort) => [sort, (piles.get(sort) ?? []).filter(isNew).length]));
  const free = (sort: Sort): boolean => on(sort) && times(sort) < most(sort) && (TIMED.includes(sort) ? (piles.get(sort)?.length ?? 0) > times(sort) : !!piles.get(sort)?.some(fits));
  /** Has something that nobody here has had yet. What chance makes up is always new. */
  const fresh = (sort: Sort): boolean => free(sort) && (TIMED.includes(sort) ? news.get(sort)! > times(sort) : piles.get(sort)!.some((q) => isNew(q) && fits(q)));
  const take = (sort: Sort): void => {
    had.set(sort, times(sort) + 1);
    if (TIMED.includes(sort)) return;
    const pile = piles.get(sort)!;
    chosen.push(pile.splice(pile.findIndex(fits), 1)[0]!);
  };
  /** How many questions there are so far */
  const size = (): number => Array.from(had.values()).reduce((a, b) => a + b, 0);
  type Groups = readonly (readonly Sort[])[];
  const stock = stockOf(pool), stocked = (group: readonly Sort[]): number => group.filter(on).reduce((sum, sort) => sum + stock(sort), 0);
  /** The one there has been the least of, chance decides between equals: those with little come less often */
  const nextOf = (sorts: readonly Sort[]): Sort => {
    const fewest = Math.min(...sorts.map(times)), equals = sorts.filter((sort) => times(sort) === fewest), weights = equals.map((sort) => Math.min(PLENTY, stock(sort)));
    let at = ctx.random() * weights.reduce((a, b) => a + b, 0);
    return equals.find((_, i) => (at -= weights[i]!) < 0) ?? equals[0]!;
  };
  /** One more of whatever there has been the least of, chance decides between equals. false: there is nothing left. */
  const least = (groups: Groups, may: (sort: Sort) => boolean): boolean => {
    const total = (group: readonly Sort[]) => group.reduce((sum, s) => sum + times(s), 0);
    const group = shuffled(groups, ctx.random).filter((g) => g.some(may)).sort((a, b) => total(a) - total(b))[0];
    if (!group) return false;
    take(nextOf(group.filter(may)));
    return true;
  };
  const fill = (upTo: number, groups: Groups, may: (sort: Sort) => boolean): void => { while (size() < upTo && least(groups, may)) { /* taken */ } };
  const extra = EXTRA.map((e) => e.sorts), lasting = LASTS * (count / USUAL);
  const now = EXTRA.filter((e) => ctx.random() < (EVERYTHING ? 1 : Math.min(e.share ?? 1, stocked(e.sorts) / lasting))).map((e) => e.sorts);
  /** There is enough of these for two in one game */
  const rich = extra.filter((group) => stocked(group) >= 2 * lasting);
  for (const { sorts: line, share: often } of SELDOM) {
    const some = line.filter(free);
    if (few) some.forEach((sort) => { while (free(sort) && size() < count) take(sort); });
    else if (EVERYTHING) some.forEach(take);
    else if (some.length && ctx.random() < often) take(some[Math.floor(ctx.random() * some.length)]!);
  }
  // The longest game of the browser tests has one of each kind for certain
  if (EVERYTHING && !few && count === Math.max(...LENGTHS)) for (const sort of extra.flat()) if (fresh(sort)) take(sort);
  // With few kinds all of them come evenly
  if (few) fill(count, MAIN.concat(extra), free);
  // As long as anything is new, nothing comes that they have had
  const main = Math.min(count, Math.round(count * MAIN_SHARE) + size());
  fill(main, MAIN, fresh);
  // Whoever has switched something off wants more of what is left, and not only of MAIN
  const all = (Object.keys(PLAN) as Sort[]).every((sort) => !PLAN[sort].on || on(sort)), rest = all ? [now, rich, MAIN, extra] : [now, extra, MAIN];
  for (const groups of rest) fill(count, groups, fresh);
  fill(main, MAIN, free);
  for (const groups of rest) fill(count, groups, free);

  const next = spreading(ctx, isNew);
  for (const sort of TIMED) for (let pile = piles.get(sort) ?? [], n = times(sort); n > 0; n--) {
    const q = next(pile.filter(fits)) ?? next(pile);
    if (!q) break;
    pile.splice(pile.indexOf(q), 1);
    chosen.push(q);
  }

  for (let i = 0; i < 300; i++) {
    const order = arrange(chosen, ctx.random);
    if (order) return order;
  }
  return arrange(chosen, ctx.random, true)!;
}
