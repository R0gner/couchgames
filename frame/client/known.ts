/**
 * What this device has seen in the games, so that the next evening brings something new. Every phone and every screen keeps a list
 * of its own and brings it along: a TV may forget everything when it is switched off, and people meet at other TVs.
 * Nothing in it is ever too old, only the browser can throw it away. Whoever is signed in has it on the server as well: docs/accounts.md.
 */
import { hash } from '../hash';
import { forget, load, save } from './store';

/** The hash of the id of a question, and the day it was there last, counted from 1970. The latest is at the end: within one day only the order tells what was the longest ago. */
export type Known = Record<string, number>;

export function known(): Known {
  const all = load<Known>('known') ?? {}, before = load<unknown>('seen');
  if (!Array.isArray(before)) return all;
  // Until the end of 2026 only screens had a list, in the right order but without days
  const both = { ...Object.fromEntries(before.map((id) => [hash(String(id)), 0])), ...all };
  save('known', both);
  forget('seen');
  return both;
}

export function remember(names: readonly string[], day: number): void {
  const all = known();
  for (const name of names) {
    delete all[name]; // otherwise it stays where it was, and a second time on one day always begins with the same again
    all[name] = day;
  }
  save('known', all);
}

/** The server reads no message with more than 64 KB, this many have about 46 */
const MOST = 2000;
export function pieces(all: Known, most = MOST): Known[] {
  const list = Object.entries(all);
  return Array.from({ length: Math.ceil(list.length / most) }, (_, i) => Object.fromEntries(list.slice(i * most, (i + 1) * most)));
}

/** The list as it has become with that of an account (accounts/client/account.ts) */
export function replace(all: Known): void { save('known', all); }
