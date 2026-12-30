import { relative } from 'node:path';
import { expect, test } from 'vitest';
import { games } from '../games/index';
import { filesOf, fingerprints } from '../tools/rules';

const ROOT = new URL('..', import.meta.url).pathname;
const files = (id: string) => filesOf(`${ROOT}/games/${id}/rules.ts`).map((f) => relative(ROOT, f));

test('every game has a fingerprint of its rules, and no two the same', () => {
  const all = fingerprints(ROOT);
  expect(Object.keys(all).sort()).toEqual(Object.keys(games).sort());
  expect(new Set(Object.values(all)).size).toBe(Object.keys(games).length);
  expect(fingerprints(ROOT)).toEqual(all);
});

test('it is made of everything the rules use, also types, but neither of questions nor of views', () => {
  expect(files('guess')).toEqual(expect.arrayContaining(['frame/game.ts', 'games/guess/kinds.ts', 'games/guess/points.ts', 'games/guess/shared.ts', 'games/guess/types.ts', 'games/guess/words/match.ts', 'games/guess/map/geo.ts']));
  expect(files('bluff')).toEqual(expect.arrayContaining(['games/bluff/compare.ts', 'games/bluff/types.ts']));
  expect(files('painter')).toEqual(expect.arrayContaining(['games/painter/picture.ts', 'games/painter/types.ts', 'frame/strokes.ts']));
  expect(files('recall')).toEqual(expect.arrayContaining(['games/recall/grid.ts', 'games/recall/score.ts', 'games/recall/stage.ts', 'games/recall/types.ts', 'frame/strokes.ts']));
  for (const id of Object.keys(games)) expect(files(id).filter((f) => /questions|views|\.test\.|\.tsx/.test(f))).toEqual([]);
});
