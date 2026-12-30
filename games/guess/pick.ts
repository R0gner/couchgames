import type { Language } from '../../frame/content';
import type { Context } from '../../frame/game';
import { distance } from './map/geo';
import { content, newest } from './questions/index';
import { spreading } from './shares';
import type { Question, YearQuestion } from './types';

/** Which language the questions are in for a group that speaks this one */
export const asksIn = content.asksIn;

export type KindName = Question['kind'];
/**
 * Like the kinds, but told apart by what they are asked with. Places: a photo, the name of a town, a riddle. Years: in words, a photo,
 * three clues, music. A country that is heard is not one that is seen.
 */
export type Sort = Exclude<KindName, 'place'> | 'photo' | 'town' | 'riddle' | 'then' | 'clues' | 'music' | 'heard';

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
  // To be tried out first at /#test
  clues: { on: false },
  music: { on: false },
  heard: { on: false },
  order: { on: false },
  close: { on: false },
  country: { on: true },
  age: { on: true },
  sound: { on: true },
  word: { on: true },
  draw: { on: true, most: 1, inside: true },
  seconds: { on: true, most: 1, inside: true },
  amount: { on: true, most: 1, inside: true },
};
/** What the game is mostly about, evenly. Those in one list take turns. One of them begins. */
const MAIN: readonly (readonly Sort[])[] = [['number'], ['photo', 'town', 'riddle'], ['year', 'then']];
const MAIN_SHARE = 0.6;
const EXTRA: readonly Sort[] = ['country', 'age', 'sound', 'word'];
/** Good now and then only: in this share of the games there is one of them, never two of one line */
const SELDOM: readonly { sorts: readonly Sort[]; share: number }[] = [{ sorts: ['draw'], share: 0.5 }, { sorts: ['amount', 'seconds'], share: 0.25 }];
/** Kinds with questions that belong to a time. Chosen in this order: of the first ones there are the fewest, and the years can make up for what was not in them. */
const TIMED: readonly Sort[] = ['age', 'word', 'number', 'then', 'year'];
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
    case 'country': return q.sound ? 'heard' : 'country';
    case 'place':
      if (q.picture) return 'photo';
      return q.id.startsWith('riddle-') ? 'riddle' : 'town';
    default: return q.kind;
  }
};

/** Closer together than this, in km, and the one gives the other away: Bremen and its town musicians */
export const APART = 30;
/** Not a town and then its photo, not the flag and then the outline of the same country */
const sameTarget = (a: Question, b: Question): boolean => {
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
 * Never the same kind twice in a row, what does not belong at the ends is not there, and something of MAIN begins. null if it did not work out.
 * loose: with few kinds that cannot be, then as much of it as there can be.
 */
function arrange(chosen: readonly Question[], random: () => number, loose = false): Question[] | null {
  const main = MAIN.reduce<Sort[]>((all, list) => all.concat(list), []);
  const left = new Map<KindName, Question[]>(), out: Question[] = [];
  for (const q of shuffled(chosen, random)) left.set(q.kind, (left.get(q.kind) ?? []).concat(q));
  while (out.length < chosen.length) {
    const last = out[out.length - 1]?.kind, end = !out.length || out.length === chosen.length - 1;
    const all = Array.from(left.entries()).filter(([, list]) => list.length), others = all.filter(([kind]) => kind !== last);
    const best = others.filter(([, list]) => {
      const sort = sortOf(list[0]!);
      return !(end && PLAN[sort].inside) && (out.length > 0 || main.includes(sort));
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

/** All there is for each kind: the newest ones first, then the others that are new to this group, then what was seen the longest ago */
export function pilesOf(
  ctx: Context, count: number, makers: Makers, pool: readonly Question[] = content.in(ctx.language), first: ReadonlySet<string> = newest,
  most = (sort: Sort): number => PLAN[sort].most ?? count,
): Map<Sort, Question[]> {
  const age = new Map(Array.from(ctx.seen).map((id, i) => [id, i])), piles = new Map<Sort, Question[]>();
  const turn = (q: Question): number => age.get(q.id) ?? (first.has(q.id) ? -2 : -1);
  for (const q of shuffled(pool, ctx.random).sort((a, b) => turn(a) - turn(b))) piles.set(sortOf(q), (piles.get(sortOf(q)) ?? []).concat(q));
  for (const sort of Object.keys(makers) as Sort[]) piles.set(sort, Array.from({ length: most(sort) }, (_, n) => makers[sort]!(ctx, n)));
  return piles;
}

/** With fewer kinds than this the host has chosen something special, and the usual shares give way */
const ENOUGH = 4;
/** How many there may be of each. What usually comes seldom comes more often then, but only half as much as each of the others. */
function mostOf(count: number, on: (sort: Sort) => boolean): { few: boolean; most: (sort: Sort) => number } {
  const sorts = (Object.keys(PLAN) as Sort[]).filter(on), seldom = SELDOM.reduce((n, line) => n + line.sorts.filter(on).length, 0);
  // Photo, town and riddle are one kind
  const others = MAIN.filter((group) => group.some(on)).length + EXTRA.filter(on).length, few = others < ENOUGH && sorts.length > 0;
  const more = others ? Math.max(1, Math.round(count / (2 * others + seldom))) : count;
  return { few, most: (sort) => (few && PLAN[sort].most ? more : PLAN[sort].most ?? count) };
}

/**
 * The questions of one game: about 60 % of MAIN, the rest as different as possible, what belongs to a time from all times evenly (shares.ts),
 * and nothing this group has seen as long as there is something new. sorts: only these, all if it is left out or empty.
 */
export function pick(ctx: Context, count: number, makers: Makers = {}, pool: readonly Question[] = content.in(ctx.language), sorts?: ReadonlySet<Sort>): Question[] {
  const on = (sort: Sort): boolean => PLAN[sort].on && (!sorts?.size || sorts.has(sort)), { few, most } = mostOf(count, on);
  const chosen: Question[] = [], piles = pilesOf(ctx, count, makers, pool, newest, most), had = new Map<Sort, number>();

  const times = (sort: Sort) => had.get(sort) ?? 0;
  const fits = (q: Question): boolean => !chosen.some((c) => sameTarget(c, q));
  // Those of TIMED are only counted at first, so they are all still in their pile
  const free = (sort: Sort) => on(sort) && times(sort) < most(sort) && (TIMED.includes(sort) ? (piles.get(sort)?.length ?? 0) > times(sort) : !!piles.get(sort)?.some(fits));
  const take = (sort: Sort): void => {
    had.set(sort, times(sort) + 1);
    if (TIMED.includes(sort)) return;
    const pile = piles.get(sort)!;
    chosen.push(pile.splice(pile.findIndex(fits), 1)[0]!);
  };
  /** How many questions there are so far */
  const size = (): number => Array.from(had.values()).reduce((a, b) => a + b, 0);
  /** One more of whatever there has been the least of, chance decides between equals. false: there is nothing left. */
  const least = (groups: readonly (readonly Sort[])[]): boolean => {
    const total = (group: readonly Sort[]) => group.reduce((sum, s) => sum + times(s), 0);
    const group = shuffled(groups.map((g) => g), ctx.random).filter((g) => g.some(free)).sort((a, b) => total(a) - total(b))[0];
    if (!group) return false;
    take(shuffled(group.filter(free), ctx.random).sort((a, b) => times(a) - times(b))[0]!);
    return true;
  };
  const extra = EXTRA.map((sort) => [sort]);
  for (const { sorts: line, share: often } of SELDOM) {
    const there = line.filter(free);
    if (few) there.forEach((sort) => { while (free(sort) && size() < count) take(sort); });
    else if (EVERYTHING) there.forEach(take);
    else if (there.length && ctx.random() < often) take(there[Math.floor(ctx.random() * there.length)]!);
  }
  // With few kinds all of them come evenly
  while (few && size() < count && least(MAIN.concat(extra))) { /* taken */ }
  const seldom = size(), main = Math.round(count * MAIN_SHARE);
  while (size() < Math.min(count, main + seldom) && least(MAIN)) { /* taken */ }
  while (size() < count && least(extra)) { /* taken */ }
  while (size() < count && least(MAIN)) { /* taken */ }

  const next = spreading(ctx);
  for (const sort of TIMED) for (let pile = piles.get(sort) ?? [], n = times(sort); n > 0; n--) {
    const q = next(pile);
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
