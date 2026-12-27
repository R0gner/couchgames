/** The list of games, and what the library makes out of a session with them */
import { expect, test } from 'vitest';
import { frames } from '../games/index';
import { checkDescription } from '../sdk/contract';
import { companyOf, library, messageOf } from './client/state';
import { shelves } from './client/library/shelves';
import { stateOf } from './client/library/trial/groups';
import { list } from './list';

const look = 'cat' as const;
const players = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `p${i + 1}`, name: `N${i}`, color: i, look, here: true, points: 0 }));
const shelf = (n: number, watched = true) => shelves({ ...stateOf('nobody', 4), games: library, phonePads: false, company: companyOf({ players: players(n), host: 'p1', watched }) })
  .map((s) => [s.reason?.why ?? 'fits', ...s.entries.map((e) => e.id)].join(' '));

test('every description is right, and every game is either played in a frame or only opened', () => {
  for (const { description, link } of list) {
    expect(checkDescription(description).problems, description.id).toEqual([]);
    expect(frames.includes(description.id), description.id).toBe(!link);
  }
  for (const g of library) expect(g.picture, g.description.id).toBeTruthy();
});

test('what fits with a TV and phones', () => {
  expect(shelf(2)).toEqual(['fits guess bluff rotbox', 'few painter']);
  expect(shelf(5)).toEqual(['fits guess bluff painter', 'many rotbox']);
  // The TV is off: they are told to open one, the rest is on a page of its own
  expect(shelf(3, false)).toEqual(['fits rotbox', 'screen guess bluff painter']);
});

test('only what the server understands is sent', () => {
  expect(messageOf({ t: 'start', game: 'toy', mode: 'couch' })).toEqual({ t: 'start', game: 'toy' });
  expect(messageOf({ t: 'join', with: 'keyboard' })).toBeNull();
  expect(messageOf({ t: 'myself' })).toBeNull();
});
