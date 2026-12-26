import type { Context } from '../../frame/game';
import { number, share } from './questions/examples';
import { questions } from './questions/index';
import type { Question } from './types';

type KindName = Question['kind'];

/** Which kinds come in a game, and how often. A new kind needs a line here, all together are QUESTIONS. */
export const PLAN: Readonly<Record<KindName, { times: number; /** Never the first or the last question */ inside?: boolean }>> = {
  number: { times: 3 },
  place: { times: 3 },
  year: { times: 3 },
  amount: { times: 1, inside: true },
};
export const QUESTIONS = 10;
/** The easiest one to explain begins */
const FIRST: KindName = 'number';
/** Never this many of one kind one after the other */
const IN_A_ROW = 3;

/** Makes up a new question of a kind that is not written down. amounts/ is one. */
export type Maker = (ctx: Context, n: number) => Question;

const shuffled = <T>(list: readonly T[], random: () => number): T[] => {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
};

/** The order suits everybody: starts with the easiest, nothing at the ends that does not belong there, no kind too often in a row */
const good = (kinds: readonly KindName[]): boolean =>
  (kinds[0] === FIRST || !kinds.includes(FIRST))
  && !PLAN[kinds[0]!].inside && !PLAN[kinds[kinds.length - 1]!].inside
  && !kinds.some((k, i) => i >= IN_A_ROW - 1 && kinds.slice(i - IN_A_ROW + 1, i).every((other) => other === k));

/** The questions of one game: as many of every kind as PLAN says, and nothing this group has seen as long as there is something new. */
export function pick(ctx: Context, makers: Partial<Record<KindName, Maker>> = {}, pool: readonly Question[] = questions.length ? questions : [number, share]): Question[] {
  const age = new Map(Array.from(ctx.seen).map((id, i) => [id, i]));
  const all = Object.keys(PLAN) as KindName[], piles = {} as Record<KindName, Question[]>;
  for (const kind of all) {
    const make = makers[kind];
    piles[kind] = make
      ? Array.from({ length: PLAN[kind].times }, (_, n) => make(ctx, n))
      // New ones first, then what was seen the longest ago
      : shuffled(pool.filter((q) => q.kind === kind), ctx.random).sort((a, b) => (age.get(a.id) ?? -1) - (age.get(b.id) ?? -1));
  }
  const chosen = all.flatMap((kind) => piles[kind].splice(0, PLAN[kind].times));
  // Too few of one kind: the others fill the gap, evenly
  while (chosen.length < QUESTIONS) {
    const more = all.filter((kind) => piles[kind].length);
    if (!more.length) break;
    for (const kind of more) if (chosen.length < QUESTIONS) chosen.push(piles[kind].shift()!);
  }
  let order = shuffled(chosen, ctx.random);
  // With the usual table every tenth order or so fits. Without enough kinds none may, then any will do.
  for (let i = 0; i < 1000 && !good(order.map((q) => q.kind)); i++) order = shuffled(chosen, ctx.random);
  return order;
}
