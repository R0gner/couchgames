import type { Context } from '../../frame/game';
import { number, share } from './questions/examples';
import { questions } from './questions/index';
import type { Question } from './types';

export const QUESTIONS = 10;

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

/**
 * The questions of one evening: evenly from all kinds there are, never the same kind twice in a row if it can be helped,
 * and nothing this group has seen as long as there is something new. The first one is a number, that is the easiest to explain.
 */
export function pick(ctx: Context, makers: Partial<Record<Question['kind'], Maker>> = {}, pool: readonly Question[] = questions.length ? questions : [number, share]): Question[] {
  const age = new Map(Array.from(ctx.seen).map((id, i) => [id, i]));
  const piles = new Map<Question['kind'], Question[]>();
  for (const q of shuffled(pool, ctx.random)) piles.set(q.kind, (piles.get(q.kind) ?? []).concat(q));
  // New ones first, then what was seen the longest ago
  for (const pile of piles.values()) pile.sort((a, b) => (age.get(a.id) ?? -1) - (age.get(b.id) ?? -1));
  for (const kind of Object.keys(makers) as Question['kind'][]) piles.set(kind, Array.from({ length: QUESTIONS }, (_, n) => makers[kind]!(ctx, n)));

  const out: Question[] = [], used = new Map<Question['kind'], number>();
  while (out.length < QUESTIONS) {
    const left = shuffled(Array.from(piles.keys()).filter((k) => piles.get(k)!.length), ctx.random);
    if (!left.length) break;
    const before = out[out.length - 1]?.kind;
    left.sort((a, b) => Number(a === before) - Number(b === before) || (used.get(a) ?? 0) - (used.get(b) ?? 0));
    const kind = !out.length && left.includes('number') ? 'number' : left[0]!;
    used.set(kind, (used.get(kind) ?? 0) + 1);
    out.push(piles.get(kind)!.shift()!);
  }
  return out;
}
