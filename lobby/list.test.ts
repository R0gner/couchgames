/** The list of games, and what the library makes out of a session with them */
import { expect, test } from 'vitest';
import { frames } from '../games/index';
import { checkDescription } from '../sdk/contract';
import { companyOf } from './company';
import { library, messageOf } from './client/state';
import { shelves } from './client/library/shelves';
import { stateOf } from './client/library/trial/groups';
import { elsewhere, list } from './list';

const look = 'cat' as const;
const players = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `p${i + 1}`, name: `N${i}`, color: i, look, here: true, points: 0 }));
/** Without games from other addresses, a new one does not change what is right here */
const ours = library.filter((g) => !elsewhere.includes(g.description.id));
const shelf = (n: number, watched = true) => shelves({ ...stateOf('nobody', 4), games: ours, phonePads: false, company: companyOf({ players: players(n), host: 'p1', screens: watched ? [{ id: 's1', far: false }] : [], held: {}, phones: Object.fromEntries(players(n).map((p) => [p.id, null])) }) })
  .map((s) => [s.reason?.why ?? 'fits', ...s.entries.map((e) => e.id)].join(' '));

test('every description is right, and every game is either played in a frame or only opened', () => {
  expect(new Set(list.map((g) => g.description.id)).size).toBe(list.length);
  for (const { description, link, address } of list) {
    expect(checkDescription(description).problems, description.id).toEqual([]);
    expect(frames.includes(description.id), description.id).toBe(!link && !address);
    // The page of the lobby is allowed to show nothing else
    if (address) expect(address).toMatch(/^https:\/\/[a-z0-9-]+\.maxkroner\.de\//);
  }
  for (const g of library) expect(g.icon, g.description.id).toBeTruthy();
});

test('what fits with a TV and phones', () => {
  expect(shelf(2)).toEqual(['fits guess bluff rotbox', 'few painter']);
  expect(shelf(5)).toEqual(['fits guess bluff painter', 'many rotbox']);
  // The TV is off: they are told to open one, or play what has everything on every phone
  expect(shelf(3, false)).toEqual(['fits guess bluff rotbox', 'screen painter']);
});

test('only what the server understands is sent', () => {
  expect(messageOf({ t: 'start', game: 'toy', mode: 'couch' }, 'phone')).toEqual({ t: 'start', game: 'toy' });
  expect(messageOf({ t: 'join', with: 'controller', pad: 2 }, 'screen')).toEqual({ t: 'sit', with: 'controller', pad: 2 });
  expect(messageOf({ t: 'myself' }, 'phone')).toBeNull();
  // A phone speaks for its owner, a screen has to say for whom
  expect(messageOf({ t: 'wish', person: 'p2', game: 'toy' }, 'phone')).toEqual({ t: 'wish', game: 'toy' });
  expect(messageOf({ t: 'wish', person: 'p2', game: 'toy' }, 'screen')).toEqual({ t: 'for', person: 'p2', say: { t: 'wish', game: 'toy' } });
});
