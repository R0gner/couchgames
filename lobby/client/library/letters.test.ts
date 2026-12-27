import { expect, test } from 'vitest';
import { moveIn, typed, typedByKey, type Cell } from './letters';
import { textsIn } from './texts/index';

test('a name begins with a large letter, after a space and a dash as well', () => {
  expect(Array.from('ANNA-LENA K').reduce(typed, '')).toBe('Anna-Lena K');
  expect(typed('', ' ')).toBe('');
  expect(typed('Anna ', ' ')).toBe('Anna ');
  expect(Array.from('MAXIMILIANE12').reduce(typed, '')).toHaveLength(12);
});
test('a keyboard writes what is on its keys, others write nothing', () => {
  expect(typedByKey('', 'm')).toBe('M');
  expect(typedByKey('Mc', 'D')).toBe('McD');
  expect(typedByKey('M', 'ß')).toBe('Mß');
  for (const key of ['Shift', 'ArrowUp', 'F5', '<', '']) expect(typedByKey('M', key), key).toBeNull();
});
test('every letter and every button can be reached, and no direction leads out', () => {
  for (const { text } of Object.values(textsIn)) {
    const rows = [...text.letters.map((r) => r.length), 3], seen = new Set<string>(), open: Cell[] = [{ row: 0, column: 0 }];
    for (let at = open.pop(); at; at = open.pop()) {
      const id = `${at.row} ${at.column}`;
      expect(at.column).toBeLessThan(rows[at.row]!);
      if (seen.has(id)) continue;
      seen.add(id);
      for (const to of ['up', 'down', 'left', 'right'] as const) open.push(moveIn(rows, at, to));
    }
    expect(seen.size).toBe(rows.reduce((a, b) => a + b, 0));
    expect(new Set(Array.from(text.letters.join(''))).size).toBe(text.letters.join('').length);
  }
});
test('held, a direction stops at the last letter, and a new press goes around', () => {
  const rows = [10, 10, 3];
  expect([moveIn(rows, { row: 0, column: 9 }, 'right', true), moveIn(rows, { row: 0, column: 9 }, 'right')]).toEqual([{ row: 0, column: 9 }, { row: 0, column: 0 }]);
  expect([moveIn(rows, { row: 2, column: 2 }, 'down', true), moveIn(rows, { row: 2, column: 2 }, 'down').row]).toEqual([{ row: 2, column: 2 }, 0]);
});
