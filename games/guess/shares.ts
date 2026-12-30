/** What belongs to a time comes evenly from all of them, however many questions there are about the sixties and seventies. */
import type { Context } from '../../frame/game';
import type { Question } from './types';

/** The year a question belongs to, undefined for what is timeless */
export const eraOf = (q: Question): number | undefined => {
  if (q.kind === 'year') return q.year;
  return 'era' in q ? q.era : undefined;
};

/** Each of them begins with this year. The first one goes back as far as there is anything. */
export const PERIODS: readonly number[] = [0, 1900, 1950, 1970, 1990, 2010];
export const periodOf = (era: number): number => PERIODS.filter((from) => era >= from).length - 1;
export const decadeOf = (era: number): number => Math.floor(era / 10);

/** Is all of it new to this group? Not if they have had another question about the same thing. */
export function newFor(seen: ReadonlySet<string>, pool: readonly Question[]): (q: Question) => boolean {
  const had = new Set(pool.flatMap((q) => ('about' in q && q.about && seen.has(q.id) ? [q.about] : [])));
  return (q) => !seen.has(q.id) && !('about' in q && q.about && had.has(q.about));
}

/** Keeps count for one game, and chooses the next question from a pile, best first. What was seen only comes when nothing is new. */
export function spreading({ random, seen }: Context, isNew = (q: Question): boolean => !seen.has(q.id)): (pile: readonly Question[]) => Question | undefined {
  const periods = PERIODS.map(() => 0), decades = new Set<number>();
  const count = (q: Question | undefined): Question | undefined => {
    const era = q && eraOf(q);
    if (era === undefined) return q;
    periods[periodOf(era)]!++;
    decades.add(decadeOf(era));
    return q;
  };
  return (pile) => {
    const fresh = pile.filter(isNew);
    // Everything was there already: what was the longest ago
    if (!fresh.length) return count(pile[0]);
    const timed = fresh.filter((q) => eraOf(q) !== undefined), timeless = fresh.find((q) => eraOf(q) === undefined);
    // As many timeless ones as there are among all of them
    if (timeless && random() * fresh.length >= timed.length) return timeless;
    // The period that has come the least, chance decides between equals
    const order = periods.map((n, i) => ({ i, at: n + random() * 0.9 })).sort((a, b) => a.at - b.at);
    const list = order.map(({ i }) => timed.filter((q) => periodOf(eraOf(q)!) === i)).find((l) => l.length)!;
    return count(list.find((q) => !decades.has(decadeOf(eraOf(q)!))) ?? list[0]);
  };
}
