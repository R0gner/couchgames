/**
 * What belongs together in all languages, for every game: docs/translating.md.
 * MISSING=1 npx vitest run games/languages.test.ts --disable-console-intercept   says what still has to be translated.
 */
import { describe, expect, test } from 'vitest';
import { TRANSLATED, contentFrom, type Content } from '../frame/content';
import { content as bluff } from './bluff/questions/index';
import { content as guess } from './guess/questions/index';
import { content as painter } from './painter/questions/index';
import { content as recall } from './recall/questions/index';

interface Written { id: string; text: string; /** With its source beside it in some games */ fact?: string | { text: string }; language?: string }
const GAMES = { guess, bluff, painter, recall } as unknown as Record<string, Content<Written>>;

const sorted = (list: readonly string[]) => list.slice().sort();
/** Every number in a question, however it is written: 160.000 and 160,000, 1,2 and 1.2 */
const numbersIn = (text: string) => sorted(text.replace(/(\d)[.,](?=\d{3}(?!\d))/g, '$1').match(/\d+/g) ?? []);
const factOf = ({ fact = '' }: Written): string => (typeof fact === 'string' ? fact : fact.text);
const yearsIn = (text: string) => sorted(Array.from(new Set(text.match(/\b(1\d|20)\d\d\b(?![.,]\d)/g) ?? [])));

describe.each(Object.keys(GAMES))('%s', (name) => {
  const content = GAMES[name]!, german = new Map(content.in('de').map((q) => [q.id, q]));

  test.each(TRANSLATED)('%s: every entry belongs to a German question, in the file of the same name', (language) => {
    expect(content.strays(language)).toEqual([]);
  });

  test.each(TRANSLATED)('%s: an id is there once, over all languages', (language) => {
    const ids = content.draft(language).map((q) => q.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    expect(german.size).toBe(content.in('de').length);
  });

  test.each(TRANSLATED)('%s: really translated, with the same numbers in the question and the same years in the fact', (language) => {
    for (const q of content.draft(language)) {
      const of = german.get(q.id);
      if (!of) continue;
      expect(q.language).toBe(language);
      expect(q.text, `${q.id} is still German`).not.toBe(of.text);
      expect(numbersIn(q.text), q.id).toEqual(numbersIn(of.text));
      expect(yearsIn(factOf(q)), q.id).toEqual(yearsIn(factOf(of)));
    }
  });

  test.each(TRANSLATED)('%s: how much is missing', (language) => {
    const missing = Object.entries(content.missing(language));
    expect(content.ready(language)).toBe(!missing.length);
    // As long as something is missing the game asks in German
    expect(content.in(language).every((q) => (q.language ?? 'de') === (missing.length ? 'de' : language))).toBe(true);
    if (process.env.MISSING) {
      console.log(`${name}, ${language}: ${missing.reduce((n, [, ids]) => n + ids.length, 0)} missing\n${missing.map(([file, ids]) => `  ${file}.ts ${ids.length}: ${ids.slice(0, 5).join(', ')}${ids.length > 5 ? ', ...' : ''}`).join('\n')}`);
    }
  });
});

describe('putting it together', () => {
  interface Q { id: string; text: string; answer: number; language?: string }
  const one: Q = { id: 'one', text: 'Eins', answer: 1 }, two: Q = { id: 'two', text: 'Zwei', answer: 2 }, own: Q = { id: 'en-three', text: 'Three', answer: 3 };
  const make = (others: Record<string, Record<string, unknown>>) => contentFrom<Q, string>(
    { './a.ts': { list: [one] }, './b.ts': { list: [two], helper: 5 } }, others, (q): q is Q => !!q && typeof q === 'object' && 'answer' in q, (q, text, language) => ({ ...q, text, language }));

  test('German until all is there, then all of it with its own', () => {
    const half = make({ './en/a.ts': { words: { one: 'One' } }, './en/own-c.ts': { list: [own] } });
    expect(half.ready('en')).toBe(false);
    expect(half.missing('en')).toEqual({ b: ['two'] });
    expect(half.in('en')).toEqual([one, two]);
    expect(half.draft('en').map((q) => q.text)).toEqual(['One', 'Three']);
    const all = make({ './en/a.ts': { words: { one: 'One' } }, './en/b.ts': { words: { two: null } }, './en/own-c.ts': { list: [own] } });
    expect(all.ready('en')).toBe(true);
    expect(all.in('en')).toEqual([{ id: 'one', text: 'One', answer: 1, language: 'en' }, { ...own, language: 'en' }]);
    expect(all.in('de')).toEqual([one, two]);
    // A whole file that is not in English
    expect(make({ './en/a.ts': { words: { one: 'One' } }, './en/b.ts': { words: null } }).ready('en')).toBe(true);
  });

  test('notices what does not belong together', () => {
    expect(make({ './en/a.ts': { words: { one: 'One', two: 'Two' } }, './en/c.ts': { words: {} }, './en/b.ts': { list: [] } }).strays('en')).toEqual([
      'en/a.ts: two is not in a.ts', 'en/b.ts: does not export words', 'en/c.ts: there is no German file of this name',
    ]);
  });
});
