import { expect, test } from 'vitest';
import { nextOf } from './buttons';

const box = (x: number, y: number, w = 10, h = 10) => ({ left: x, right: x + w, top: y, bottom: y + h });
test('up is what is above, also where the columns are not in line', () => {
  // A large button and a link on the left, two columns of boxes on the right, one more on top
  const all = [box(0, 20, 30), box(0, 40, 20, 5), box(50, 10), box(70, 10), box(50, 30), box(70, 30), box(60, 0, 25, 5)];
  const from = (i: number) => (['up', 'down', 'left', 'right'] as const).map((to) => nextOf(all, all[i]!, to));
  expect(from(0)).toEqual([2, 1, null, 2]);
  expect(from(2)).toEqual([6, 4, 0, 3]);
  expect(from(5)).toEqual([3, 1, 4, null]);
  expect(from(1)).toEqual([0, null, null, 4]);
});
