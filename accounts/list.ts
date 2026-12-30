/**
 * The list of what was played, as in frame/client/known.ts: the hash of the id of a question, and the day it was there last. The oldest
 * is at the beginning, and within one day only the order tells what was the longest ago. The server and the page use the same rules, so
 * both come to the same list. No network and no clock in here.
 */
import { hash } from '../frame/hash';

export type Days = Record<string, number>;
/** A Map keeps every name where it was put, whatever it looks like */
export type List = Map<string, number>;

/** Plenty: there will be some 10,000 questions */
export const MOST_ENTRIES = 20_000;
/** What frame/hash.ts makes. So nothing that an object has by itself gets in, apart from one word that looks like a hash. */
const NAME = /^[0-9a-z]{2,14}$/;

export const today = (now: number): number => Math.floor(now / 86_400_000);

/**
 * Whatever is no entry is left out. day: today, for whoever knows it for certain. That of tomorrow is fine as well, clocks differ. A page does
 * not know it: the clock of a phone may be days behind, and what was there today would be thrown away. null: this is no list at all.
 */
export function listFrom(raw: unknown, day = Infinity): List | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const list: List = new Map();
  for (const [name, on] of Object.entries(raw)) if (NAME.test(name) && name !== 'constructor' && Number.isInteger(on) && on >= 0 && on <= day + 1) list.set(name, on);
  return inOrder(list);
}
export const daysOf = (list: List): Days => Object.fromEntries(list);

/** By day, and within a day as it was */
const inOrder = (list: Iterable<readonly [string, number]>): List => new Map(Array.from(list).sort(([, a], [, b]) => a - b));

/** What comes in is the last of its day, also if it has been there on that day. An earlier day changes nothing. */
export function merged(list: List, more: List): List {
  const both: List = new Map(list);
  for (const [name, on] of more) {
    if (on < (both.get(name) ?? 0)) continue;
    both.delete(name);
    both.set(name, on);
  }
  // Too many: the longest ago goes
  return new Map(Array.from(inOrder(both)).slice(-MOST_ENTRIES));
}

/** What the others do not have, or only from an earlier day. For two lists that were made apart from each other: their order within a day says nothing about ours. */
export const newer = (list: List, theirs: List): List => new Map(Array.from(list).filter(([name, on]) => on > (theirs.get(name) ?? -1)));

/** What has been added to a list since it was `before`, also what was there on that day already and is now at the end again */
export function added(list: List, before: List): List {
  const places = new Map(Array.from(before.keys(), (name, i) => [name, i]));
  let at = 0;
  return new Map(Array.from(list).filter(([name, on]) => {
    const place = places.get(name) ?? -1;
    if (before.get(name) !== on || place < at) return true;
    at = place + 1;
    return false;
  }));
}

/** The same for two lists that are the same, in their order as well. Nobody has to keep it a secret. */
export const markOf = (list: List): string => `${list.size}-${hash(Array.from(list, ([name, on]) => `${name}:${on}`).join())}`;
