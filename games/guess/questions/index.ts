import type { WrittenQuestion } from '../types';

/** Every list that a file in this folder exports takes part in the game. */
const files = import.meta.glob<Record<string, unknown>>(['./*.ts', '!./index.ts', '!./examples.ts', '!./*.test.ts'], { eager: true });

const from = (wanted: (file: string) => boolean): WrittenQuestion[] => Object.keys(files).filter(wanted).sort()
  .flatMap((file) => Object.values(files[file]!))
  .filter((list): list is WrittenQuestion[] => Array.isArray(list))
  .reduce<WrittenQuestion[]>((all, list) => all.concat(list), [])
  .filter((q) => !!q && typeof q === 'object' && 'kind' in q);

export const questions = from(() => true);
/** Those in files called more-*.ts are the newest ones, they come before all others */
export const newest: ReadonlySet<string> = new Set(from((file) => file.includes('/more-')).map((q) => q.id));
