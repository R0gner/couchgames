import { contentFrom } from '../../../frame/content';
import type { Thing } from '../types';

const german = import.meta.glob<Record<string, unknown>>(['./*.ts', '!./index.ts', '!./*.test.ts'], { eager: true });
const others = import.meta.glob<Record<string, unknown>>(['./*/*.ts', '!./*/*.test.ts'], { eager: true });

const isThing = (t: unknown): t is Thing => !!t && typeof t === 'object' && 'kind' in t;

export const content = contentFrom<Thing, string>(german, others, isThing, (thing, text, language) => ({ ...thing, language, text }));
