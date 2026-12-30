import { contentFrom } from '../../../frame/content';
import type { Sign, SignWords } from '../types';

const german = import.meta.glob<Record<string, unknown>>(['./*.ts', '!./index.ts', '!./*.test.ts'], { eager: true });
const others = import.meta.glob<Record<string, unknown>>(['./*/*.ts', '!./*/*.test.ts'], { eager: true });

const isSign = (s: unknown): s is Sign => !!s && typeof s === 'object' && 'paints' in s;

export const content = contentFrom<Sign, SignWords>(german, others, isSign, ({ fact, ...sign }, words, language) => ({ ...sign, language, text: words.text, ...(fact && words.fact ? { fact: { text: words.fact, source: fact.source } } : {}) }));
