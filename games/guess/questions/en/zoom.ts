import type { WordsById } from '../../../../frame/content';
import type { WordsOf } from '../../types';
import { words as close } from './close';

export const words: WordsById<WordsOf['zoom']> = Object.fromEntries(Object.entries(close).map(([id, q]) => [id.replace('close-', 'zoom-'), q]));
