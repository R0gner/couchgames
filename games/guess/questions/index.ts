import type { NumberQuestion, PlaceQuestion, YearQuestion } from '../types';

export type WrittenQuestion = NumberQuestion | PlaceQuestion | YearQuestion;

/** Every list that a file in this folder exports takes part in the game. */
const files = import.meta.glob<Record<string, unknown>>(['./*.ts', '!./index.ts', '!./examples.ts', '!./*.test.ts'], { eager: true });

export const questions: WrittenQuestion[] = Object.keys(files).sort()
  .flatMap((file) => Object.values(files[file]!))
  .filter((list): list is WrittenQuestion[] => Array.isArray(list))
  .reduce<WrittenQuestion[]>((all, list) => all.concat(list), [])
  .filter((q) => !!q && typeof q === 'object' && 'kind' in q);
