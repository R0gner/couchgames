/** Writing a name with a controller or a keyboard. Pure, so that tests can type. */
import { NAME_LENGTH } from '../../../frame/protocol';
import type { Direction } from './steer';

export interface Cell { row: number; column: number }

const begins = (name: string): boolean => name === '' || /[ '-]$/.test(name);
const add = (name: string, letter: string): string => (Array.from(name).length >= NAME_LENGTH || (letter === ' ' && begins(name)) ? name : name + letter);
/** The letters on the screen are all large, a name is not */
export const typed = (name: string, letter: string): string => add(name, begins(name) ? letter.toUpperCase() : letter.toLowerCase());
/** null: this key writes nothing */
export const typedByKey = (name: string, key: string): string | null => (Array.from(key).length !== 1 || /[\p{C}<>]/u.test(key) ? null : add(name, name === '' ? key.toUpperCase() : key));

/** rows: how many there are in each. Around the sides it goes on at the other end, to a shorter row it goes to what is below. */
export function moveIn(rows: readonly number[], { row, column }: Cell, to: Direction): Cell {
  const n = rows[row]!;
  switch (to) {
    case 'left': return { row, column: (column + n - 1) % n };
    case 'right': return { row, column: (column + 1) % n };
    case 'up': case 'down': {
      const next = (row + (to === 'up' ? rows.length - 1 : 1)) % rows.length;
      return { row: next, column: Math.min(rows[next]! - 1, Math.floor(((column + 0.5) / n) * rows[next]!)) };
    }
  }
}
