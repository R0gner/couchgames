/** Cleaning what people have written, and whether two answers mean the same. Only the server uses it. */
import type { Language } from '../../frame/content';
import { LONGEST } from './shared';
import type { BluffQuestion } from './types';

const first = (s: string): string => { const [a = '', ...rest] = Array.from(s); return (a === 'ß' ? a : a.toUpperCase()) + rest.join(''); };

/** As it is shown on the TV. The truth and the prepared answers go through this too, so that nobody is recognised by a capital letter or a full stop. */
export function clean(typed: string): string {
  const s = Array.from(typed.replace(/\s+/g, ' ').replace(/[\p{C}\p{Extended_Pictographic}<>]/gu, '')).slice(0, 200).join('')
    .replace(/^[\s.,;:!?…"'„“”‚‘’»«()-]+|[\s.,;:!?…"'„“”‚‘’»«()-]+$/gu, '');
  // Somebody has left the capitals on
  const calm = s.length > 3 && s === s.toUpperCase() ? s.toLowerCase() : s;
  return first(Array.from(calm).slice(0, LONGEST).join('').trim());
}

/** What somebody has typed. null: nothing that could be read. It comes straight from a browser. */
export function checkLie(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > 1000) return null;
  const s = clean(value);
  return /[\p{L}\p{N}]/u.test(s) ? s : null;
}

/** Say nothing about what is meant */
const SMALL: Readonly<Record<Language, ReadonlySet<string>>> = {
  de: new Set(['der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'einem', 'einer', 'eines', 'einfach', 'nur', 'so', 'und', 'von', 'vom', 'im', 'in', 'am', 'an', 'zu', 'zum', 'mit', 'aus', 'sein', 'seine', 'seinen', 'ihr', 'ihre', 'ihren', 'es', 'dass', 'echte', 'echten', 'echter']),
  en: new Set(['the', 'a', 'an', 'just', 'only', 'so', 'and', 'of', 'in', 'on', 'at', 'to', 'by', 'with', 'from', 'for', 'his', 'her', 'its', 'their', 'it', 'that', 'some', 'real']),
};

/** Lower case, without accents and punctuation */
const plain = (s: string): string => s.toLowerCase().normalize('NFC')
  .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .normalize('NFD').replace(/['’‘`´\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const wordsOf = (s: string, language: Language): string[] => {
  const all = plain(s).split(' ').filter(Boolean), telling = all.filter((w) => !SMALL[language].has(w));
  return telling.length ? telling : all;
};
/** A word and what is left without its ending. "Pinguin" loses its n and "Pinguine" its e, so the one is found in the other. */
const FORMS: Readonly<Record<Language, (word: string) => readonly string[]>> = {
  /** Without umlauts: "Würfeln", "Würfel" and "Wurfel" are the same */
  de: (word) => { const bare = word.replace(/([aou])e/g, '$1'); return [bare, bare.replace(/(?<=.{3})(en|er|em|es|e|n|s)$/, '')]; },
  /** "dice" and "dices", "boxes" and "box", but not "glass" and "gla" */
  en: (word) => [word, word.replace(/(?<=.{3})(?:(?<=[sxz]|ch|sh)es|(?<!s)s)$/, '')],
};

/** How many letters are wrong, missing, too many or swapped with the next one */
function mistakes(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      let least = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) least = Math.min(least, d[i - 2]![j - 2]! + 1);
      d[i]![j] = least;
    }
  }
  return d[a.length]![b.length]!;
}
/** Two neighbours swapped, or one letter twice where it belongs once: "Pingiun" and "Kafee" */
const slipped = (a: string, b: string): boolean => {
  const once = (s: string): string => s.replace(/(.)\1/g, '$1'), i = Array.from(a).findIndex((letter, at) => letter !== b[at]);
  return once(a) === once(b) || (a.length === b.length && i >= 0 && a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
};
/**
 * The same word with a typing mistake. One letter turns most words into another one: Boxen and Boden, Algen and Augen, Schwein and
 * Schein, and somebody who has invented one of them must not be told that it is the truth. So any letter may only be wrong in long ones.
 */
const mistyped = (a: string, b: string): boolean => {
  const length = Math.min(a.length, b.length);
  if (length < 5 || a[0] !== b[0]) return false;
  return slipped(a, b) || (length > 8 && mistakes(a, b) <= (length < 12 ? 1 : 2));
};
const same = (a: string, b: string, language: Language): boolean => FORMS[language](a).some((form) => FORMS[language](b).includes(form)) || mistyped(a, b);

/** Two answers that mean the same are shown once and belong to both */
export function sameAnswer(a: string, b: string, language: Language = 'de'): boolean {
  const x = wordsOf(a, language), y = wordsOf(b, language);
  // "Kaffee Maschine" is one word less than "Kaffeemaschine". With as many words each one counts, "roter Hund" is no "roter Hand".
  return x.length === y.length ? x.every((w, i) => same(w, y[i]!, language)) : same(x.join(''), y.join(''), language);
}

/** Everything telling about the truth is in it, whatever else there is: "viele kleine Würfel". What begins with "=" has to be all there is. */
export const tooClose = (q: Pick<BluffQuestion, 'truth' | 'also' | 'language'>, typed: string): boolean => {
  const language = q.language ?? 'de', words = wordsOf(typed, language);
  const inside = (t: string): boolean => !t.startsWith('=') && wordsOf(t, language).every((w) => words.some((x) => same(w, x, language)));
  return [q.truth, ...(q.also ?? [])].some((t) => sameAnswer(t, typed, language) || inside(t));
};
