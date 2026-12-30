import { contentFrom } from '../../../frame/content';
import type { Packed } from '../original';
import type { Sign, SignWords } from '../types';

const german = import.meta.glob<Record<string, unknown>>(['./*.ts', '!./index.ts', '!./*.test.ts'], { eager: true });
const others = import.meta.glob<Record<string, unknown>>(['./*/*.ts', '!./*/*.test.ts'], { eager: true });
const pictures = import.meta.glob<string>('../signs/*.svg', { eager: true, query: '?raw', import: 'default' });
const grids = Object.assign({}, ...Object.values(import.meta.glob<Record<string, Packed>>('../originals/*.json', { eager: true, import: 'default' }))) as Record<string, Packed>;

const isSign = (s: unknown): s is Sign => !!s && typeof s === 'object' && 'paints' in s;

export const content = contentFrom<Sign, SignWords>(german, others, isSign, ({ fact, ...sign }, words, language) => ({ ...sign, language, text: words.text, ...(fact && words.fact ? { fact: { text: words.fact, source: fact.source } } : {}) }));

/** How the original looks, for eyes and for the scoring. Only the server has this. */
export const originalFor = (id: string): { svg: string; grid: Packed } => ({ svg: pictures[`../signs/${id}.svg`]!, grid: grids[id]! });
