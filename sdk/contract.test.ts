import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { CONTRACT, checkDescription, fromGame, fromLobby, pick, problemsOfResult, realPad, type Seat } from './contract';
import { result, ROTBOX, SECRET, start } from './examples';

const without = (o: object, key: string) => Object.fromEntries(Object.entries(o).filter(([k]) => k !== key));

test('a right description comes back as it is, without what nobody knows', () => {
  expect(checkDescription(ROTBOX)).toEqual({ description: ROTBOX, problems: [] });
  expect(checkDescription({ ...ROTBOX, later: 1 }).description).toEqual(ROTBOX);
});

test('several people at one device only if the game says so', () => {
  const { description } = checkDescription({ ...ROTBOX, modes: { own: { inputs: ['touch'] } } });
  expect(description!.modes).toEqual({ own: { inputs: ['touch'], perDevice: 1 } });
});

test('an input that only a newer lobby knows does not stop the others', () => {
  expect(checkDescription({ ...ROTBOX, modes: { couch: { inputs: ['guitar', 'keyboard'] } } }).description!.modes.couch!.inputs).toEqual(['keyboard']);
  expect(checkDescription({ ...ROTBOX, modes: { couch: { inputs: ['guitar'] } } }).problems).toHaveLength(1);
});

test.each(Object.keys(ROTBOX))('without %s it says what is missing', (key) => {
  const { description, problems } = checkDescription(without(ROTBOX, key));
  expect(description).toBeNull();
  expect(problems.join()).toContain(key);
});

test.each<[string, object]>([
  ['a newer contract', { contract: 2 }], ['no German', { name: { en: 'Rotbox' } }], ['a long sentence', { about: { en: 'x'.repeat(81), de: 'x' } }],
  ['an icon from elsewhere', { icon: 'https://example.com/a.svg' }], ['an icon outside', { icon: 'a/../../b.svg' }], ['more at least than at most', { players: { min: 5, max: 4 } }],
  ['no mode', { modes: {} }], ['touch on the couch', { modes: { couch: { inputs: ['touch', 'phone'] } } }], ['phone on their own', { modes: { own: { inputs: ['phone', 'touch'] } } }],
  ['mixed without a couch', { modes: { own: { inputs: ['touch'], mixed: true } } }], ['mixed that is a word', { modes: { couch: { inputs: ['phone'] }, own: { inputs: ['touch'], mixed: 'yes' } } }],
  ['half a person per device', { modes: { own: { inputs: ['touch'], perDevice: 0.5 } } }], ['an id with spaces', { id: 'my game' }],
])('refuses %s', (_, change) => {
  expect(checkDescription({ ...ROTBOX, ...change })).toMatchObject({ description: null, problems: [expect.any(String)] });
});

test.each([null, 'x', 5, [], undefined])('refuses %s as a description', (json) => { expect(checkDescription(json).description).toBeNull(); });

const lobby = (m: object) => fromLobby({ couchgames: 1, ...m });
const game = (m: object) => fromGame({ couchgames: 1, ...m });

test('start and group come through, without what nobody knows', () => {
  const s = start();
  expect(lobby({ ...s, later: 1, group: { ...s.group, later: 1 } })).toEqual(s);
  expect(lobby({ t: 'group', group: s.group, seats: s.seats })).toEqual({ t: 'group', group: s.group, seats: s.seats });
});

test.each<[string, object]>([
  ['a short id of the visit', { visit: 'abc' }], ['a way in that this version does not know', { enter: 'play' }], ['a role of the other mode', { mode: 'own', role: 'screen' }], ['somebody at the device who is not in the group', { seats: [{ person: 'p9', key: SECRET, input: 'phone' }] }],
  ['a short key', { seats: [{ person: 'p1', key: 'x', input: 'phone' }] }], ['a controller that nobody can find', { seats: [{ person: 'p1', key: SECRET, input: 'controller' }] }],
  ['a host who is not there', { group: { ...start().group, host: 'p9' } }], ['nobody', { group: { revision: 1, host: 'p1', people: [] } }],
  ['the same person twice', { group: { ...start().group, people: [start().group.people[0], start().group.people[0]] } }],
  ['a picture from elsewhere', { group: { ...start().group, people: [{ ...start().group.people[0], picture: 'https://example.com/a.svg' }] } }],
  ['a language that is none', { language: 'constructor' }], ['no shared language', { shared: undefined }],
])('refuses a start with %s', (_, change) => { expect(lobby({ ...start(), ...change })).toBeNull(); });

test('controllers', () => {
  const pad = { t: 'pad', person: 'p1', buttons: [0, 1, 0.5], axes: [-1, 0] };
  expect(lobby(pad)).toEqual(pad);
  expect(lobby({ ...pad, axes: [2] })).toBeNull();
  expect(lobby({ ...pad, axes: [NaN] })).toBeNull();
  expect(lobby({ ...pad, buttons: new Array(1000).fill(0) })).toBeNull();
});

test('what is not for us, or not known yet, is nothing', () => {
  for (const data of [null, 'x', [], {}, { t: 'ping' }, { couchgames: 'x', t: 'ping' }, { couchgames: 1, t: 'later' }, { couchgames: 1, t: 'constructor' }]) {
    expect(fromLobby(data)).toBeNull();
    expect(fromGame(data)).toBeNull();
  }
  // Each direction only understands its own
  expect(lobby({ t: 'leave' })).toBeNull();
  expect(game({ t: 'leave', who: 'me' })).toEqual({ t: 'leave', who: 'me' });
  // A later answer: then the lobby asks
  for (const who of ['somebody', 1, null]) expect(game({ t: 'leave', who })).toEqual({ t: 'leave' });
  expect(game({ t: 'playing', on: false, later: 1 })).toEqual({ t: 'playing', on: false });
  for (const on of [undefined, 1, 'yes']) expect(game({ t: 'playing', on })).toBeNull();
  expect(game({ t: 'ping' })).toBeNull();
});

test('results', () => {
  const r = result();
  expect(game({ t: 'result', ...r, later: 1 })).toEqual({ t: 'result', ...r });
  const right: object[] = [
    // A tie, nobody, a game without points, and one that is only won or lost
    { points: { p1: 200, p2: 200 }, winners: ['p1', 'p2'] }, { winners: [] }, { rounds: 0, points: {}, winners: [] }, { rounds: 0, points: {}, winners: ['p2'] },
    { together: true, points: { p1: 150, p2: 150 }, winners: ['p1', 'p2'] }, { together: true, points: { p1: 150, p2: 150 }, winners: [] },
  ];
  for (const change of right) expect(problemsOfResult({ ...r, ...change })).toEqual([]);
});

test.each<[string, object]>([
  ['more than 100 for a round', { points: { p1: 301 } }], ['less than nothing', { points: { p1: 300, p2: -1 } }], ['no number', { points: { p1: 300, p2: NaN } }], ['a number as a text', { points: { p1: 300, p2: '5' } }],
  ['an id that is none', { points: { p1: 300, 'a b': 1 } }], ['different points though they played together', { together: true, winners: [] }], ['half a round', { rounds: 1.5, points: { p1: 0 } }],
  ['no id of the match', { match: undefined }], ['no winners', { winners: undefined }], ['a winner twice', { winners: ['p1', 'p1'] }], ['a winner without points', { winners: ['p3'] }],
  ['a winner who is behind', { winners: ['p2'] }], ['one winner though they played together', { together: true, points: { p1: 150, p2: 150 } }],
])('refuses a result with %s', (_, change) => {
  expect(problemsOfResult({ ...result(), ...change })).toHaveLength(1);
  expect(game({ t: 'result', ...result(), ...change })).toBeNull();
});

test('English if there is nothing else', () => {
  const t = { en: 'Hello', de: 'Hallo' };
  expect([pick(t, 'de'), pick(t, 'fr'), pick(t, 'constructor')]).toEqual(['Hallo', 'Hello', 'Hello']);
});

test('the description in docs/platform.md is a right one', () => {
  const [, json] = /```json\n([\s\S]*?)```/.exec(readFileSync(new URL('../docs/platform.md', import.meta.url), 'utf8'))!;
  expect(checkDescription(JSON.parse(json!)).problems).toEqual([]);
});

test('the buttons of a phone that is a controller', () => {
  const name = { en: 'Roll', de: 'Rollen' }, roll = { button: 0, name }, hit = { button: 7, name, hold: true };
  const of = (pad: unknown) => checkDescription({ ...ROTBOX, pad });
  expect(of({ rows: [[{ ...hit, later: 1 }], [roll]], look: true, later: 2 })).toEqual({ description: { ...ROTBOX, pad: { rows: [[hit], [roll]], look: true } }, problems: [] });
  expect(of({ rows: [[roll]], look: false }).description!.pad).toEqual({ rows: [[roll]] });
  const aim = { en: 'Aim and shoot', de: 'Zielen und schießen' };
  expect(of({ rows: [[roll]], look: aim })).toEqual({ description: { ...ROTBOX, pad: { rows: [[roll]], look: aim } }, problems: [] });
  for (const look of [{}, { en: 'Aim' }, { ...aim, de: '' }, { ...aim, en: 'x'.repeat(21) }, { ...aim, fr: 5 }]) {
    const { description, problems } = of({ rows: [[roll]], look });
    expect(description, JSON.stringify(look)).toBeNull(); expect(problems).toHaveLength(1); expect(problems[0]).toContain('pad.look');
  }
  const wrong = [null, {}, { rows: [] }, { rows: [[]] }, { rows: [[roll, roll]] }, { rows: [[roll, { ...hit, button: 17 }]] }, { rows: [[{ button: 0, name: { en: 'Roll' } }]] }, { rows: [[{ button: 0, name: { en: 'x'.repeat(15), de: 'x' } }]] }, { rows: Array.from({ length: 5 }, (_, button) => [{ button, name }]) }];
  for (const pad of wrong) { const { description, problems } = of(pad); expect(description, JSON.stringify(pad)).toBeNull(); expect(problems).toHaveLength(1); expect(problems[0]).toContain('pad.rows'); }
});

test('nobody is called like something that every object has already', () => {
  const person = (id: string) => ({ id, name: 'A', color: '#000000', figure: 'cat', picture: 'data:image/none', here: true });
  const group = (id: string) => ({ couchgames: CONTRACT, t: 'group', group: { revision: 1, host: id, people: [person(id)] }, seats: [] });
  expect(fromLobby(group('p1'))).not.toBeNull();
  for (const id of ['constructor', 'toString', 'valueOf', 'hasOwnProperty']) {
    expect(fromLobby(group(id)), id).toBeNull();
    expect(problemsOfResult({ match: 'm', together: false, rounds: 1, points: { [id]: 5 }, winners: [id] }), id).not.toEqual([]);
  }
});

test('what the browser calls a controller comes along, and nonsense there refuses nobody', () => {
  const s = start(), id = s.group.people[0]!.id, seat = (more: object) => ({ person: id, key: SECRET, input: 'controller', pad: 1, ...more });
  const of = (one: object) => (fromLobby({ couchgames: CONTRACT, t: 'group', group: s.group, seats: [one] }) as { seats: object[] }).seats[0];
  expect(of(seat({ padId: 'Pro Controller' }))).toEqual(seat({ padId: 'Pro Controller' }));
  for (const padId of [5, '', 'x'.repeat(201)]) expect(of(seat({ padId }))).toEqual(seat({}));
  // A real controller that only the lobby can read, and next to it a phone
  expect(of(seat({ pad: null, padId: 'x' }))).toEqual(seat({ pad: null, padId: 'x' }));
  expect([seat({}), seat({ pad: null, padId: 'x' }), seat({ pad: null }), { input: 'keyboard' }, undefined].map((s) => realPad(s as Seat))).toEqual([true, true, false, false, false]);
});
