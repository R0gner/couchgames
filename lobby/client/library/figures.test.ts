import { expect, test } from 'vitest';
import { FIGURES } from '../../../frame/look';
import { nextFigure } from './figures';
import { GROUPS } from './trial/groups';

test('once around in both directions, without what others have', () => {
  const { people } = GROUPS.eight(), me = people[0]!, free = FIGURES.filter((f) => !people.slice(1).some((p) => p.figure === f));
  for (const step of [1, -1] as const) {
    const seen = [me.figure];
    for (let now = me; seen.length < free.length;) { now = { ...now, figure: nextFigure(people, now, step) }; seen.push(now.figure); }
    expect(new Set(seen)).toEqual(new Set(free));
  }
});
