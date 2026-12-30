/** Four things in order. A guess is the four places of the list on the phone, "2031": the third one there comes first. Free of the DOM. */
import type { OrderQuestion } from '../types';
import { hash } from '../shared';

export const START = '0123';
export const checkOrder = (value: unknown): string | null => (typeof value === 'string' && /^[0-3]{4}$/.test(value) && new Set(value).size === 4 ? value : null);

/** The names in the order of this guess */
export const rowsOf = (guess: string, options: readonly string[]): string[] => Array.from(guess, (i) => options[Number(i)]!);

const PAIRS: readonly (readonly [number, number])[] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
/** How many of the six pairs are the right way round. places: where each thing belongs, in the order that somebody has made. */
const pairs = (places: readonly number[]): number => PAIRS.filter(([a, b]) => places[a]! < places[b]!).length;

function mix(id: string): readonly number[] {
  for (let n = 0; ; n++) {
    const places = [0, 1, 2, 3].sort((a, b) => (hash(`${id} ${n} ${a}`) < hash(`${id} ${n} ${b}`) ? -1 : 1));
    if (pairs(places) === 3) return places;
  }
}
/** Asked for with every picture for everybody, several times a second, so it is worked out once */
const known = new Map<string, readonly number[]>();
/**
 * Where the things of the list on the phones belong. The same for everybody and every time. Just half of the pairs are right at the
 * beginning, so that nobody gets much for leaving it as it is, and it is never the answer.
 */
export function mixed({ id }: Pick<OrderQuestion, 'id'>): readonly number[] {
  const places = known.get(id) ?? mix(id);
  known.set(id, places);
  return places;
}
/** The guess that is right */
export const rightOrder = (q: Pick<OrderQuestion, 'id'>): string => { const places = mixed(q); return [0, 1, 2, 3].map((place) => places.indexOf(place)).join(''); };

/** By how many pairs are the right way round. By chance one gets 33 on average, two neighbours the wrong way round are 75. */
const POINTS: readonly number[] = [0, 5, 10, 25, 50, 75, 100];
export function orderPoints(q: Pick<OrderQuestion, 'id'>, guess: string): number {
  const places = mixed(q);
  return POINTS[pairs(Array.from(guess, (i) => places[Number(i)]!))]!;
}
