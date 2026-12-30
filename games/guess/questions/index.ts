import { contentFrom, type Translated } from '../../../frame/content';
import { countryName } from '../map/countries';
import type { CountryQuestion, WordsOf, WrittenQuestion } from '../types';

/** Every list that a file in this folder exports takes part in the game. */
const german = import.meta.glob<Record<string, unknown>>(['./*.ts', '!./index.ts', '!./examples.ts', '!./*.test.ts'], { eager: true });
const others = import.meta.glob<Record<string, unknown>>(['./*/*.ts', '!./*/*.test.ts'], { eager: true });

const isQuestion = (q: unknown): q is WrittenQuestion => !!q && typeof q === 'object' && 'kind' in q;

const COUNTRY: Readonly<Record<Translated, Record<CountryQuestion['show'], string>>> = {
  en: { flag: 'Which country has this flag?', outline: 'Which country has this shape?', anthem: 'Which country has this anthem?', speech: 'Where do people speak like this?' },
};

/** The same question in other words. What has no language stays as it is, above all the answer. */
function put(q: WrittenQuestion, words: WordsOf[WrittenQuestion['kind']], language: Translated): WrittenQuestion {
  const same = <K extends WrittenQuestion['kind']>(_: K) => words as WordsOf[K];
  switch (q.kind) {
    case 'number': { const [text, unit, fact] = same(q.kind); return { ...q, language, text, unit, fact }; }
    case 'place': case 'age': { const [text, name, fact] = same(q.kind); return { ...q, language, text, name, fact }; }
    case 'year': { const [text, fact] = same(q.kind); return { ...q, language, text, fact }; }
    case 'country': { const [fact] = same(q.kind); return { ...q, language, text: COUNTRY[language][q.show], name: countryName(q.country, language), fact }; }
    case 'sound': { const [text, options, fact] = same(q.kind); return { ...q, language, text, options, answer: options[q.options.indexOf(q.answer)]!, fact }; }
    // Typed in one language and chosen in the other, both ways
    case 'who': { const [text, answer, also, options, fact] = same(q.kind), { options: _, ...rest } = q; return { ...rest, language, text, answer, also, ...(options ? { options } : {}), fact }; }
    case 'close': { const [text, options, fact] = same(q.kind); return { ...q, language, text, options, answer: options[q.options.indexOf(q.answer)]!, fact }; }
    case 'order': { const [text, ends, things, fact] = same(q.kind); return { ...q, language, text, ends, things: q.things.map((t, i) => ({ ...t, name: things[i]![0], shown: things[i]![1] })), fact }; }
    // Written down in one language only, see WordsOf
    case 'word': return q;
  }
}

export const content = contentFrom(german, others, isQuestion, put);
/** The German ones, which every id belongs to */
export const questions = content.in('de');
/** Those in files called more-*.ts are the newest ones, they come before all others */
export const newest: ReadonlySet<string> = new Set(Object.keys(german).filter((file) => file.includes('/more-'))
  .flatMap((file) => Object.values(german[file]!)).flatMap((list) => (Array.isArray(list) ? list as unknown[] : [])).filter(isQuestion).map((q) => q.id));
