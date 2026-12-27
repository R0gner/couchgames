import type { Language } from '../../frame/content';

/** Something to paint. language is set while it is put together, German if it is left out. */
export interface Thing { id: string; kind: 'easy' | 'tricky' | 'funny'; text: string; language?: Language }
