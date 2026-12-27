import { contentFrom } from '../../../frame/content';
import type { BluffQuestion, BluffWords } from '../types';

/** Every list that a file in this folder exports takes part in the game. */
const german = import.meta.glob<Record<string, unknown>>(['./*.ts', '!./index.ts', '!./*.test.ts'], { eager: true });
const others = import.meta.glob<Record<string, unknown>>(['./*/*.ts', '!./*/*.test.ts'], { eager: true });

const isQuestion = (q: unknown): q is BluffQuestion => !!q && typeof q === 'object' && 'lies' in q;

export const content = contentFrom<BluffQuestion, BluffWords>(german, others, isQuestion,
  (q, [text, truth, also, lies, fact], language) => ({ ...q, language, text, truth, also, lies, fact }));
/** The German ones, which every id belongs to */
export const questions = content.in('de');
