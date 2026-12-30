/** Is that how the proverb goes on? Kind to everybody who is no good at typing. Pure, the server uses it as well. */
import type { Language } from '../../../frame/content';
import type { WhoQuestion, WordQuestion } from '../types';

/** Room for the whole proverb, from its first word on */
export const LONGEST = 80;
/** More than this is cut off where it is shown */
export const SHOWN = 40;
export const RIGHT = 100, ALMOST = 70;

/** What somebody has typed, as it may be kept and shown. null: nothing that could be read. It comes straight from a browser. */
export function checkWord(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > 1000) return null;
  const clean = Array.from(value.replace(/\s+/g, ' ').replace(/[\p{C}<>]/gu, '').trim()).slice(0, LONGEST).join('').trim();
  return /[\p{L}\p{N}]/u.test(clean) ? clean : null;
}

interface Small { articles: ReadonlySet<string>; small: ReadonlySet<string> }
const GERMAN_ARTICLES = ['der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'einem', 'einer', 'eines'], ENGLISH_ARTICLES = ['the', 'a', 'an'];
/** small: say nothing about whether somebody knows the proverb */
const SMALL: Readonly<Record<Language, Small>> = {
  de: { articles: new Set(GERMAN_ARTICLES), small: new Set([...GERMAN_ARTICLES, 'und', 'oder', 'im', 'in', 'am', 'an', 'auf', 'aus', 'mit', 'von', 'vom', 'vor', 'zu', 'zum', 'zur', 'bei', 'ist', 'sind', 'hat', 'wird', 'man', 'er', 'es', 'sie', 'sich', 'nicht', 'auch', 'so', 'wie', 'als', 'aber', 'da', 'dann', 'doch', 'nur', 'was', 'wer', 'uns', 'dir', 'mir', 'ihm',
  'sein', 'seine', 'seiner', 'seinen', 'seinem', 'dein', 'deine', 'deiner', 'deinen', 'deinem', 'mein', 'meine', 'meiner', 'meinen', 'meinem']) },
  en: { articles: new Set(ENGLISH_ARTICLES), small: new Set([...ENGLISH_ARTICLES, 'and', 'or', 'in', 'on', 'at', 'of', 'to', 'for', 'with', 'from', 'by', 'is', 'are', 'was', 'be', 'has', 'have', 'will', 'it', 'its', 'he', 'she', 'they', 'you', 'your', 'my', 'his', 'her', 'their', 'not', 'too', 'so', 'as', 'but', 'then', 'that', 'this', 'what', 'who', 'do', 'does', 'one']) },
};

/** Lower case, without accents and punctuation: "Übung macht's!" is "uebung machts" */
const plain = (s: string): string => s.toLowerCase().normalize('NFC')
  .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .normalize('NFD').replace(/['’‘`´\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
/** A keyboard without umlauts, or somebody in a hurry: "uber" for "über" */
const bare = (s: string): string => s.replace(/([aou])e/g, '$1');
const wordsOf = (s: string): string[] => plain(s).split(' ').filter(Boolean);

/** How many letters are wrong, missing, too many or swapped with the next one */
export function mistakes(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1] ? 0 : 1;
      let least = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + same);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) least = Math.min(least, d[i - 2]![j - 2]! + 1);
      d[i]![j] = least;
    }
  }
  return d[a.length]![b.length]!;
}

/** Short words turn into others with a single letter: Hund, Mund, rund */
const allowed = (length: number): number => {
  if (length < 5) return 0;
  return length < 10 ? 1 : 2;
};
/** So many letters more or less are at least as many mistakes. Asked first, because counting them is slow. */
const near = (wanted: string, typed: string): boolean =>
  Math.abs(wanted.length - typed.length) <= allowed(wanted.length) && allowed(wanted.length) > 0 && mistakes(wanted, typed) <= allowed(wanted.length);
const same = (wanted: string, typed: string): boolean => wanted === typed || near(wanted, typed) || bare(wanted) === bare(typed);

const withoutArticle = (words: string[], { articles }: Small): string[] => (words.length > 1 && articles.has(words[0]!) ? words.slice(1) : words);

/** Without the beginning, if somebody has typed it again, or only the last words of it: "macht den Meister" */
function ending(typed: string[], start: string[]): string[] {
  const from = start.findIndex((_, i) => start.slice(i).every((w, k) => typed[k] !== undefined && same(w, typed[k]!)));
  return from < 0 ? typed : typed.slice(start.length - from);
}

function compare(wanted: string[], typed: string[], { small }: Small): number {
  if (!typed.length) return 0;
  // Every word may have its mistake, but "kein Gold im Mund" is not "Gold im Mund"
  if (wanted.length === typed.length && wanted.every((w, i) => same(w, typed[i]!))) return RIGHT;
  // Spaces do not matter: "Porzellan Kiste"
  if (same(wanted.join(''), typed.join(''))) return RIGHT;
  const telling = wanted.filter((w) => !small.has(w)), found = telling.filter((w) => typed.some((t) => same(w, t)));
  return telling.length > 0 && found.length * 2 >= telling.length ? ALMOST : 0;
}

/** 100 for right, 70 if at least half of the telling words are there, otherwise 0 */
export function wordPoints(q: Pick<WordQuestion, 'text' | 'answer' | 'also' | 'language'>, guess: string): number {
  const small = SMALL[q.language ?? 'de'], typed = wordsOf(guess), tries = [typed, ending(typed, wordsOf(q.text))].map((t) => withoutArticle(t, small));
  return Math.max(...[q.answer].concat(q.also ?? []).map((a) => Math.max(...tries.map((t) => compare(withoutArticle(wordsOf(a), small), t, small)))));
}

/** Say who somebody was, not who it is */
const TITLES: readonly string[] = ['herr', 'frau', 'dr', 'prof', 'kanzler', 'kanzlerin', 'bundeskanzler', 'bundeskanzlerin', 'praesident', 'us', 'koenig', 'koenigin', 'prinz', 'prinzessin', 'papst',
  'mr', 'mrs', 'ms', 'chancellor', 'president', 'king', 'queen', 'prince', 'princess', 'pope', 'lady', 'sir'];
const withoutTitles = (words: string[]): string[] => { const rest = words.filter((w) => !TITLES.some((t) => same(t, w))); return rest.length ? rest : words; };

/** 100 for the name of this person, in full or as one of `also`, otherwise 0: half of a name is somebody else's. Helmut Schmidt is not Helmut Kohl. */
export function namePoints(q: Pick<WhoQuestion, 'answer' | 'also' | 'language'>, guess: string): number {
  const small = SMALL[q.language ?? 'de'], name = (s: string): string[] => withoutTitles(withoutArticle(wordsOf(s), small)), typed = name(guess);
  return [q.answer].concat(q.also ?? []).some((a) => compare(name(a), typed, small) === RIGHT) ? RIGHT : 0;
}

/** What is shown of an answer: without the beginning, which is there anyway, if it is too long with it */
export function shorten(typed: string, start = ''): string {
  const cut = (s: string): string => (s.length <= SHOWN ? s : `${s.slice(0, SHOWN - 4).trim()} ...`);
  if (typed.length <= SHOWN) return typed;
  const parts = typed.split(' '), rest = ending(wordsOf(typed), wordsOf(start)).length;
  // Only if every part is one word, otherwise it is not clear where the beginning ends
  return cut(parts.length === wordsOf(typed).length && rest > 0 ? parts.slice(parts.length - rest).join(' ') : typed);
}
