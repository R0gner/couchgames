import { contentFrom } from '../../../frame/content';
import { spoken } from '../spoken/index';
import type { BluffQuestion, BluffWords } from '../types';

/** Every list that a file in this folder exports takes part in the game. */
const german = import.meta.glob<Record<string, unknown>>(['./*.ts', '!./index.ts', '!./*.test.ts'], { eager: true });
const others = import.meta.glob<Record<string, unknown>>(['./*/*.ts', '!./*/*.test.ts'], { eager: true });

const isQuestion = (q: unknown): q is BluffQuestion => !!q && typeof q === 'object' && 'lies' in q;

const withVoice: typeof german = Object.fromEntries(Object.entries(german).map(([path, file]) => [path, Object.fromEntries(Object.entries(file).map(([name, list]) =>
  [name, Array.isArray(list) ? list.map((q: unknown) => (isQuestion(q) && spoken[q.id] ? { ...q, spoken: spoken[q.id] } : q)) : list]))]));

export const content = contentFrom<BluffQuestion, BluffWords>(withVoice, others, isQuestion,
  ({ spoken: _, ...q }, [text, truth, also, lies, fact], language) => ({ ...q, language, text, truth, also, lies, fact }));
/** The German ones, which every id belongs to */
export const questions = content.in('de');
