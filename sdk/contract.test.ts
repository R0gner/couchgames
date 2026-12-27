import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { checkDescription, fromGame, fromLobby, pick, problemsOfResult } from './contract';
import { ROTBOX, SECRET, start } from './examples';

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
  ['a short match', { match: 'abc' }], ['a role of the other mode', { role: 'own' }], ['somebody at the device who is not in the group', { seats: [{ person: 'p9', key: SECRET, input: 'phone' }] }],
  ['a short key', { seats: [{ person: 'p1', key: 'x', input: 'phone' }] }], ['a controller that nobody can find', { seats: [{ person: 'p1', key: SECRET, input: 'controller' }] }],
  ['a host who is not there', { group: { ...start().group, host: 'p9' } }], ['nobody', { group: { revision: 1, host: 'p1', people: [] } }],
  ['the same person twice', { group: { ...start().group, people: [start().group.people[0], start().group.people[0]] } }],
  ['a picture from elsewhere', { group: { ...start().group, people: [{ ...start().group.people[0], picture: 'https://example.com/a.svg' }] } }],
  ['a language that is none', { language: 'constructor' }], ['no shared language', { shared: undefined }], ['no word about asking', { ask: undefined }],
])('refuses a start with %s', (_, change) => { expect(lobby({ ...start(), ...change })).toBeNull(); });

test('controllers', () => {
  const pad = { t: 'pad', person: 'p1', buttons: [0, 1, 0.5], axes: [-1, 0] };
  expect(lobby(pad)).toEqual(pad);
  expect(lobby({ ...pad, axes: [2] })).toBeNull();
  expect(lobby({ ...pad, axes: [NaN] })).toBeNull();
  expect(lobby({ ...pad, buttons: new Array(1000).fill(0) })).toBeNull();
});

test('what is not for us, or not known yet, is nothing', () => {
  for (const data of [null, 'x', [], {}, { t: 'stop' }, { couchgames: 'x', t: 'stop' }, { couchgames: 1, t: 'later' }, { couchgames: 1, t: 'constructor' }]) {
    expect(fromLobby(data)).toBeNull();
    expect(fromGame(data)).toBeNull();
  }
  // Each direction only understands its own
  expect(lobby({ t: 'leave' })).toBeNull();
  expect(game({ t: 'stop' })).toBeNull();
});

test('results', () => {
  const over = { finished: true, together: false, rounds: 3, points: { p1: 300, p2: 0 } };
  expect(game({ t: 'over', ...over, later: 1 })).toEqual({ t: 'over', ...over });
  expect(problemsOfResult({ finished: false, together: false, rounds: 0, points: {} })).toEqual([]);
  expect(problemsOfResult({ ...over, together: true, points: { p1: 150, p2: 150 } })).toEqual([]);
  const wrong: object[] = [{ points: { p1: 301 } }, { points: { p1: -1 } }, { points: { p1: NaN } }, { points: { p1: '5' } }, { points: { 'a b': 1 } }, { together: true }, { rounds: 1.5, points: {} }, { finished: 1 }];
  for (const w of wrong) {
    expect(problemsOfResult({ ...over, ...w })).toHaveLength(1);
    expect(game({ t: 'over', ...over, ...w })).toBeNull();
  }
});

test('English if there is nothing else', () => {
  const t = { en: 'Hello', de: 'Hallo' };
  expect([pick(t, 'de'), pick(t, 'fr'), pick(t, 'constructor')]).toEqual(['Hallo', 'Hello', 'Hello']);
});

test('the description in docs/platform.md is a right one', () => {
  const [, json] = /```json\n([\s\S]*?)```/.exec(readFileSync(new URL('../docs/platform.md', import.meta.url), 'utf8'))!;
  expect(checkDescription(JSON.parse(json!)).problems).toEqual([]);
});
