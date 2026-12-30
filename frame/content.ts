/**
 * Questions and everything else that is written in a language. The German files own all of it that has no language (numbers,
 * pictures, sources), another language only has the words for them, by id. See docs/translating.md.
 */

export type Language = 'de' | 'en';

/** Every language besides German, in a folder of this name */
export const TRANSLATED = ['en'] as const satisfies readonly Language[];
export type Translated = (typeof TRANSLATED)[number];

/** null: on purpose not in this language. An id that is not there: not yet. */
export type WordsById<W> = Readonly<Record<string, W | null>>;

/** Path and exports of files, as Vite collects them. This file cannot do that itself: the rules import it, see tools/rules.ts. */
type Files = Record<string, Record<string, unknown>>;

const nameOf = (path: string): string => /([^/]+)\.ts$/.exec(path)![1]!;
const folderOf = (path: string): string => path.split('/').slice(-2)[0]!;

export interface Content<Q> {
  /** Of everything there is, in every language */
  readonly ids: readonly string[];
  /** What is played in this language: all of it, or everything in German as long as there is something left to translate */
  in(language: Language): readonly Q[];
  /** Which language that really is */
  asksIn(language: Language): Language;
  /** Is there nothing left to translate? */
  ready(language: Language): boolean;
  /** What there is already, to be tested while it is being written */
  draft(language: Language): readonly Q[];
  /** Ids without words, by file */
  missing(language: Translated): Readonly<Record<string, readonly string[]>>;
  /** What does not belong together: words without a question, or in the file of another one */
  strays(language: Translated): readonly string[];
}

/**
 * originals: the German files, each exports lists. others: those of `<language>/`. A file with the name of a German one exports `words`
 * with an entry for every id, or null if nothing of it is in this language. A file called own-... exports lists, which are only in this language.
 * put: the same question with other words.
 */
export function contentFrom<Q extends { id: string }, W>(originals: Files, others: Files, isOne: (v: unknown) => v is Q, put: (q: Q, words: W, language: Translated) => Q): Content<Q> {
  const listsOf = (file: Record<string, unknown>): Q[] => Object.values(file).flatMap((list) => (Array.isArray(list) ? list as unknown[] : [])).filter(isOne);
  const german = Object.keys(originals).sort().map((path) => ({ file: nameOf(path), list: listsOf(originals[path]!) }));
  const all = german.flatMap((f) => f.list);

  const make = (language: Translated) => {
    const paths = Object.keys(others).filter((path) => folderOf(path) === language).sort();
    const isOwn = (path: string): boolean => nameOf(path).startsWith('own-');
    const words = new Map(paths.filter((p) => !isOwn(p)).map((p) => [nameOf(p), others[p]!.words as WordsById<W> | null]));
    const has = (by: WordsById<W> | null | undefined, id: string): boolean => by === null || (!!by && Object.prototype.hasOwnProperty.call(by, id));

    const draft = german.flatMap(({ file, list }) => list.flatMap((q) => { const w = words.get(file)?.[q.id]; return w ? [put(q, w, language)] : []; }))
      .concat(paths.filter(isOwn).flatMap((p) => listsOf(others[p]!).map((q) => ({ ...q, language }))));
    const missing = Object.fromEntries(german.map(({ file, list }) => [file, list.filter((q) => !has(words.get(file), q.id)).map((q) => q.id)] as const).filter(([, ids]) => ids.length));
    const strays = Array.from(words).flatMap(([file, by]) => {
      const list = german.find((f) => f.file === file)?.list;
      if (!list) return [`${language}/${file}.ts: there is no German file of this name`];
      if (by === undefined) return [`${language}/${file}.ts: does not export words`];
      return Object.keys(by ?? {}).filter((id) => !list.some((q) => q.id === id)).map((id) => `${language}/${file}.ts: ${id} is not in ${file}.ts`);
    });
    return { draft, missing, strays };
  };
  const made = Object.fromEntries(TRANSLATED.map((language) => [language, make(language)])) as Record<Translated, ReturnType<typeof make>>;

  const ready = (language: Language): boolean => language === 'de' || !Object.keys(made[language].missing).length;
  const draft = (language: Language): readonly Q[] => (language === 'de' ? all : made[language].draft);
  const ids = Array.from(new Set(all.concat(...TRANSLATED.map((language) => made[language].draft)).map((q) => q.id)));
  return { ids, ready, draft, asksIn: (language) => (ready(language) ? language : 'de'), in: (language) => (ready(language) ? draft(language) : all), missing: (language) => made[language].missing, strays: (language) => made[language].strays };
}
