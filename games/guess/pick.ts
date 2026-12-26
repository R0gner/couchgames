import type { Context } from '../../frame/game';
import { distance } from './map/geo';
import { number, share } from './questions/examples';
import { newest, questions } from './questions/index';
import type { Question } from './types';

export type KindName = Question['kind'];
/** Like the kinds, but places are told apart by what they are asked with: a photo, the name of a town, a riddle */
export type Sort = Exclude<KindName, 'place'> | 'photo' | 'town' | 'riddle';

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
  country: { on: true },
  age: { on: true },
  sound: { on: true },
  word: { on: true },
  draw: { on: true, most: 1, inside: true },
  seconds: { on: true, most: 1, inside: true },
  amount: { on: true, most: 1, inside: true },
};
/** What the game is mostly about, evenly. Those in one list take turns. One of them begins. */
const MAIN: readonly (readonly Sort[])[] = [['number'], ['photo', 'town', 'riddle'], ['year']];
const MAIN_SHARE = 0.6;
const EXTRA: readonly Sort[] = ['country', 'age', 'sound', 'word'];
/** Good now and then only: in this share of the games there is one of them, never two of one line */
const SELDOM: readonly { sorts: readonly Sort[]; share: number }[] = [{ sorts: ['draw'], share: 0.5 }, { sorts: ['amount', 'seconds'], share: 0.25 }];
declare const __BUILD__: string;
/** The browser tests want to see everything in one game */
const EVERYTHING = __BUILD__ === 'e2e';

/** How many questions the host can choose */
export const LENGTHS = [10, 15, 20] as const;
export const USUAL = 15;

/** Makes up a new question of a kind that is not written down */
export type Maker = (ctx: Context, n: number) => Question;
export type Makers = Partial<Record<Sort, Maker>>;

export const sortOf = (q: Question): Sort => {
  if (q.kind !== 'place') return q.kind;
  if (q.picture) return 'photo';
  return q.id.startsWith('riddle-') ? 'riddle' : 'town';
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

/** Never the same kind twice in a row, what does not belong at the ends is not there, and something of MAIN begins. null if it did not work out. */
function arrange(chosen: readonly Question[], random: () => number): Question[] | null {
  const main = MAIN.reduce<Sort[]>((all, list) => all.concat(list), []);
  const left = new Map<KindName, Question[]>(), out: Question[] = [];
  for (const q of shuffled(chosen, random)) left.set(q.kind, (left.get(q.kind) ?? []).concat(q));
  while (out.length < chosen.length) {
    const last = out[out.length - 1]?.kind, end = !out.length || out.length === chosen.length - 1;
    const may = Array.from(left.entries()).filter(([kind, list]) => {
      if (!list.length || kind === last) return false;
      const sort = sortOf(list[0]!);
      return !(end && PLAN[sort].inside) && (out.length > 0 || main.includes(sort));
    });
    // Those with the most left come more often, so that they do not all remain for the end
    const weights = may.map(([, list]) => list.length ** 2);
    let at = random() * weights.reduce((a, b) => a + b, 0);
    const chosenOne = may.find((_, i) => (at -= weights[i]!) < 0) ?? may[0];
    if (!chosenOne) return null;
    out.push(chosenOne[1].shift()!);
  }
  return out;
}

/** All there is for each kind: the newest ones first, then the others that are new to this group, then what was seen the longest ago */
export function pilesOf(ctx: Context, count: number, makers: Makers, pool: readonly Question[] = questions, first: ReadonlySet<string> = newest): Map<Sort, Question[]> {
  const age = new Map(Array.from(ctx.seen).map((id, i) => [id, i])), piles = new Map<Sort, Question[]>();
  const turn = (q: Question): number => age.get(q.id) ?? (first.has(q.id) ? -2 : -1);
  for (const q of shuffled(pool, ctx.random).sort((a, b) => turn(a) - turn(b))) piles.set(sortOf(q), (piles.get(sortOf(q)) ?? []).concat(q));
  for (const sort of Object.keys(makers) as Sort[]) piles.set(sort, Array.from({ length: PLAN[sort].most ?? count }, (_, n) => makers[sort]!(ctx, n)));
  return piles;
}

/** The questions of one game: about 60 % of MAIN, the rest as different as possible, and nothing this group has seen as long as there is something new. */
export function pick(ctx: Context, count: number, makers: Makers = {}, pool: readonly Question[] = questions.length ? questions : [number, share]): Question[] {
  const chosen: Question[] = [], piles = pilesOf(ctx, count, makers, pool), had = new Map<Sort, number>();

  const fits = (q: Question): boolean => !chosen.some((c) => sameTarget(c, q));
  const free = (sort: Sort) => PLAN[sort].on && (had.get(sort) ?? 0) < (PLAN[sort].most ?? count) && !!piles.get(sort)?.some(fits);
  const times = (sort: Sort) => had.get(sort) ?? 0;
  const take = (sort: Sort): void => {
    had.set(sort, times(sort) + 1);
    const pile = piles.get(sort)!;
    chosen.push(pile.splice(pile.findIndex(fits), 1)[0]!);
  };
  /** One more of whatever there has been the least of, chance decides between equals. false: there is nothing left. */
  const least = (groups: readonly (readonly Sort[])[]): boolean => {
    const total = (group: readonly Sort[]) => group.reduce((sum, s) => sum + times(s), 0);
    const group = shuffled(groups.map((g) => g), ctx.random).filter((g) => g.some(free)).sort((a, b) => total(a) - total(b))[0];
    if (!group) return false;
    take(shuffled(group.filter(free), ctx.random).sort((a, b) => times(a) - times(b))[0]!);
    return true;
  };
  for (const { sorts, share: often } of SELDOM) {
    const there = sorts.filter(free);
    if (EVERYTHING) there.forEach(take);
    else if (there.length && ctx.random() < often) take(there[Math.floor(ctx.random() * there.length)]!);
  }
  const seldom = chosen.length, main = Math.round(count * MAIN_SHARE), extra = EXTRA.map((sort) => [sort]);
  while (chosen.length < main + seldom && least(MAIN)) { /* taken */ }
  while (chosen.length < count && least(extra)) { /* taken */ }
  while (chosen.length < count && least(MAIN)) { /* taken */ }

  for (let i = 0; i < 300; i++) {
    const order = arrange(chosen, ctx.random);
    if (order) return order;
  }
  // Too few kinds for that: better in any order than no game
  return shuffled(chosen, ctx.random);
}
