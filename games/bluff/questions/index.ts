import type { BluffQuestion } from '../types';

/** Every list that a file in this folder exports takes part in the game. */
const files = import.meta.glob<Record<string, unknown>>(['./*.ts', '!./index.ts', '!./*.test.ts'], { eager: true });

export const questions: readonly BluffQuestion[] = Object.keys(files).sort()
  .flatMap((file) => Object.values(files[file]!))
  .filter((list): list is BluffQuestion[] => Array.isArray(list))
  .flat();
