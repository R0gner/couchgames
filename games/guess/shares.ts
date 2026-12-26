/** Everybody at the table gets questions from their own time, and some are from before anybody was there. */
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

/** What somebody remembers from their own life: from the first school year until everything new stops being theirs */
const YOUNGEST = 6, OLDEST = 30;
/** One in so many is from before anybody was born */
const LONG_AGO = 4;

export interface Time { from: number; to: number }
/** The time of somebody born in this year. For a small child it is only now. */
export const timeOf = (born: number, today: number): Time => ({ from: Math.min(born + YOUNGEST, today), to: Math.min(born + OLDEST, today) });
const within = (time: Time | null, era: number): boolean => !!time && era >= time.from && era <= time.to;
const away = ({ from, to }: Time, era: number): number => Math.max(from - era, era - to, 0);

/**
 * Keeps count for one game, and chooses the next question from a pile, best first. What was seen only comes when nothing is new.
 * Whoever has not said when they were born takes turns like everybody else, with questions from all times.
 */
export function sharing(ctx: Context): (pile: readonly Question[]) => Question | undefined {
  const today = new Date(ctx.now).getUTCFullYear(), { random } = ctx;
  const years = ctx.players.map((p) => ctx.born?.get(p.id)), known = years.filter((y): y is number => y !== undefined);
  const times = years.map((y) => (y === undefined ? null : timeOf(y, today)));
  /** Before this year nobody was there. Nothing is, if nobody has said when they were born. */
  const first = known.length ? Math.min(...known) : -Infinity;
  /** Questions from their time so far, for each person. One question can be for several of them. */
  let got = times.map(() => 0);
  const periods = PERIODS.map(() => 0);
  // Not always at the same place, otherwise a short game would always have the same number of them
  let timed = -Math.floor(random() * LONG_AGO), longAgo = 0;

  const after = (era: number, who: number): number[] => got.map((n, i) => (i === who || within(times[i]!, era) ? n + 1 : n));
  /** Nobody may be two ahead of somebody else */
  const fair = (era: number, who: number): boolean => { const n = after(era, who); return Math.max(...n) - Math.min(...n) < 2; };
  const count = (q: Question, who = -1): Question => {
    const era = eraOf(q);
    if (era === undefined) return q;
    timed++;
    if (era < first) longAgo++;
    periods[periodOf(era)]!++;
    got = after(era, who);
    return q;
  };
  /** One of the period that has come the least, so that the many questions about the sixties and seventies do not win */
  const spread = (list: readonly Question[]): Question | undefined => {
    const order = PERIODS.map((_, i) => ({ i, at: periods[i]! + random() * 0.9 })).sort((a, b) => a.at - b.at);
    for (const { i } of order) {
      const q = list.find((x) => periodOf(eraOf(x)!) === i);
      if (q) return q;
    }
    return undefined;
  };
  /** Whoever has had the least comes first, chance decides between equals */
  const turns = (): number[] => got.map((n, i) => ({ i, at: n + random() * 0.9 })).sort((a, b) => a.at - b.at).map((t) => t.i);

  /** Exactly what is due now: something from long ago, or from the time of whoever has had the least */
  const due = (list: readonly Question[]): Question | undefined => {
    const old = longAgo * LONG_AGO <= timed ? spread(list.filter((q) => eraOf(q)! < first)) : undefined;
    if (old) return count(old);
    for (const who of turns()) {
      const time = times[who]!, q = spread(list.filter((x) => (!time || within(time, eraOf(x)!)) && fair(eraOf(x)!, who)));
      if (q) return count(q, who);
    }
    return undefined;
  };
  /** Nothing new is left from that time: then what is nearest to it */
  const nearest = (list: readonly Question[]): Question | undefined => {
    const who = turns()[0], time = who === undefined ? null : times[who];
    if (who === undefined || !time) return list[0] && count(list[0], who);
    const good = list.filter((q) => fair(eraOf(q)!, who));
    const q = (good.length ? good : list.slice()).sort((a, b) => away(time, eraOf(a)!) - away(time, eraOf(b)!))[0];
    return q && count(q, who);
  };

  return (pile) => {
    const fresh = pile.filter((q) => !ctx.seen.has(q.id));
    // Everything was there already: what was the longest ago
    if (!fresh.length) return pile[0] && count(pile[0]);
    const list = fresh.filter((q) => eraOf(q) !== undefined), timeless = fresh.find((q) => eraOf(q) === undefined);
    // As many timeless ones as there are among all of them
    if (timeless && random() * fresh.length >= list.length) return timeless;
    return due(list) ?? timeless ?? nearest(list);
  };
}
