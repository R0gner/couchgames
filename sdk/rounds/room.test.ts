import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { COLORS } from '../../frame/colors';
import type { Game } from '../../frame/game';
import { byHash, hash } from '../../frame/hash';
import type { House, Line } from '../../server/part';
import { problemsOfResult, type Group, type Person, type Role, type Seat, type Start } from '../contract';
import type { FromPage, ToPage } from './protocol';
import { roundsPart } from './server';

type State = Extract<ToPage, { t: 'state' }>;
/** What the toy was told that the group has seen, when it began */
let before: string[] = [];
/** Two rounds. Everybody can score, "end" ends it, and a word is something new to be seen. */
const toy: Game<{ points: Record<string, number>; over: boolean; ticks: number; option: unknown }> = {
  id: 'toy', asksIn: () => 'de', players: { min: 2, max: 4 },
  start: (ctx, option) => { before = Array.from(ctx.seen); return { points: {}, over: false, ticks: 0, option }; },
  move: (s, p, m, ctx) => { if (m === 'end') s.over = true; else if (typeof m === 'string') ctx.use(m); else s.points[p] = Number(m); },
  tick: (s) => { s.ticks++; },
  screen: (s) => ({ all: s.points, ticks: s.ticks, option: s.option }), phone: (s, p) => ({ mine: s.points[p] ?? null }),
  result: (s) => (s.over ? s.points : null),
};
const KNOWN = ['a', 'b', 'c', 'd'].map((x) => `toy-${x}`);
const all = { toy: { game: toy as Game, rounds: () => 2, known: byHash(KNOWN) } }, VISIT = 'visit-0123456789abcdef';

let now = 0, most = 3, folder = '', rules: Record<string, string> = { toy: 'a' };
beforeEach(() => { now = 1_800_000_000_000; folder = mkdtempSync(join(tmpdir(), 'couch-')); rules = { toy: 'a' }; most = 3; });
afterEach(() => { rmSync(folder, { recursive: true }); });
const house = (): House => ({ build: 'b', now: () => now, random: () => 0.5, folder, rules, most });

const person = (id: string, name: string, n: number): Person => ({ id, name, color: COLORS[n]!, figure: ['owl', 'cat', 'frog', 'dog', 'bear'][n]!, picture: 'data:image/none', here: true });
const ADA = person('p1', 'Ada', 0), BEN = person('p2', 'Ben', 1), CEM = person('p3', 'Cem', 2);
const group = (revision: number, ...people: Person[]): Group => ({ revision, host: people[0]!.id, people });
const seat = (id: string, key = `key-of-${id}-0123456789`): Seat => ({ person: id, key, input: 'phone' });
const start = (role: Role, g: Group, seats: Seat[] = [], more: Partial<Start> = {}): Start => ({ t: 'start', visit: VISIT, enter: 'menu', mode: 'couch', role, group: g, seats, language: 'de', shared: 'en', ...more });

function engine() {
  const part = roundsPart(all, house());
  const device = (address?: string) => {
    const got: ToPage[] = [];
    let closed = false;
    const line: Line = part.connect({ send: (m) => { got.push(JSON.parse(m) as ToPage); } }, () => { closed = true; }, address);
    const say = (m: Omit<FromPage, 'build'> & object) => line.message({ build: 'b', ...m });
    return {
      got, line, say, get closed() { return closed; }, get error() { return got.map((m) => (m.t === 'error' ? m.code : null)).pop() ?? null; },
      get state() { return got.filter((m): m is State => m.t === 'state').pop()!; },
      enter: (s: Start) => say({ t: 'enter', game: 'toy', start: s } as FromPage),
      knows: (days: Record<string, number>) => say({ t: 'known', days: Object.fromEntries(Object.entries(days).map(([id, day]) => [hash(id), day])) } as FromPage),
      /** What it was told to remember, as one row */
      get told() { return got.flatMap((m) => (m.t === 'seen' ? m.names.map((name) => KNOWN.find((id) => hash(id) === name)) : [])); },
      move: (id: string, move: unknown) => say({ t: 'move', person: id, move } as FromPage),
    };
  };
  return { part, device, pass: (ms: number) => { for (let t = 0; t < ms; t += 250) { now += 250; part.tick(); } } };
}
/** A TV and two phones, in the menu */
function visit() {
  const e = engine(), tv = e.device(), ada = e.device(), ben = e.device(), g = group(1, ADA, BEN);
  tv.enter(start('screen', g));
  ada.enter(start('phone', g, [seat('p1')]));
  ben.enter(start('phone', g, [seat('p2')]));
  return { ...e, tv, ada, ben };
}

test('a group lands in the menu, with the names, colours and figures of the lobby', () => {
  const { tv, ada, part } = visit();
  expect(tv.state).toMatchObject({ screen: null, phones: {}, result: null, session: { game: null, host: 'p1', language: 'en', played: 0, players: [{ name: 'Ada', color: 0, look: 'owl', here: true }, { name: 'Ben', color: 1, look: 'cat' }] } });
  expect(ada.state.phones).toEqual({ p1: null });
  expect([part.size, part.playing]).toEqual([1, 1]);
});

test('they play as often as they like, and every match has a result and counts for the standing', () => {
  const { tv, ada, ben } = visit(), results: unknown[] = [];
  ben.say({ t: 'start' });
  expect(tv.state.session.game).toBeNull();
  for (const n of [1, 2]) {
    ada.say(n === 1 ? { t: 'start', option: { length: 5 } } as FromPage : { t: 'start' });
    expect(tv.state).toMatchObject({ result: null, screen: { option: { length: 5 } }, session: { game: 'toy', over: false } });
    ada.move('p1', 120);
    ben.move('p2', n === 1 ? 999 : 60);
    expect(ben.state.phones).toEqual({ p2: { mine: n === 1 ? 999 : 60 } });
    ada.move('p1', 'end');
    expect(problemsOfResult(tv.state.result)).toEqual([]);
    expect(ben.state.result).toEqual(tv.state.result);
    results.push(tv.state.result!.match);
  }
  // At most 100 for each of the two rounds
  expect(tv.state).toMatchObject({ result: { rounds: 2, points: { p1: 120, p2: 60 }, winners: ['p1'] }, session: { over: true, played: 2, players: [{ points: 240 }, { points: 260 }] } });
  expect(new Set(results).size).toBe(2);
  ada.say({ t: 'menu' });
  expect(tv.state).toMatchObject({ result: null, screen: null, session: { game: null, played: 2, players: [{ points: 240 }, {}] } });
});

test('every device remembers what has come, at once and without its name', () => {
  const { tv, ada, ben } = visit();
  ada.say({ t: 'start' });
  expect(tv.told).toEqual([]);
  ada.move('p1', 'toy-a');
  for (const d of [tv, ada, ben]) {
    expect(d.got.filter((m) => m.t === 'seen')).toEqual([{ t: 'seen', day: Math.floor(now / 86_400_000), names: [hash('toy-a')] }]);
    expect(JSON.stringify(d.got)).not.toContain('toy-a');
  }
  // Made up by chance: nobody has to remember that
  ada.move('p1', 'toy-by-chance');
  ada.move('p1', 'toy-b');
  for (const d of [tv, ada, ben]) expect(d.told).toEqual(['toy-a', 'toy-b']);
});

test('what one of them has seen the whole group has, the longest ago first, whoever that was', () => {
  const { tv, ada, ben } = visit(), today = Math.floor(now / 86_400_000);
  tv.knows({ 'toy-b': today - 5, 'toy-gone': today - 9 });
  ada.knows({ 'toy-a': today - 3, 'toy-b': today - 1 });
  // A clock that is wrong is not believed, and nonsense is not read
  ben.knows({ 'toy-c': today + 900, 'toy-a': today - 8, 'toy-d': -1 });
  for (const days of [null, 'x', [1, 2], { [hash('toy-d')]: 'x' }]) ben.say({ t: 'known', days } as unknown as FromPage);
  ada.say({ t: 'start' });
  expect(before).toEqual(['toy-a', 'toy-b', 'toy-c']);
  ada.move('p1', 'toy-a');
  ada.move('p1', 'end');
  ada.say({ t: 'start' });
  expect(before).toEqual(['toy-b', 'toy-c', 'toy-a']);
});

test('a phone that was asleep gets what it has missed, and somebody new only what they have seen themselves', () => {
  const { device, ada, ben, part } = visit(), again = device(), cem = device();
  ada.say({ t: 'start' });
  ada.move('p1', 'toy-a');
  ben.line.closed();
  ada.move('p1', 'toy-b');
  list(ada, group(2, ADA, BEN, CEM), seat('p1'));
  cem.enter(start('phone', group(2, ADA, BEN, CEM), [seat('p3')]));
  again.enter(start('phone', group(2, ADA, BEN, CEM), [seat('p2')]));
  ada.move('p1', 'toy-c');
  expect([ada.told, again.told, cem.told]).toEqual([['toy-a', 'toy-b', 'toy-c'], ['toy-a', 'toy-b', 'toy-c'], ['toy-b', 'toy-c']]);
  // The same after a restart
  part.save(true);
  const later = engine(), d = later.device(), tv = later.device();
  d.enter(start('phone', group(2, ADA, BEN, CEM), [seat('p3')]));
  tv.enter(start('screen', group(2, ADA, BEN, CEM)));
  expect([d.told, tv.told]).toEqual([['toy-b', 'toy-c'], ['toy-a', 'toy-b', 'toy-c']]);
});

test('a tie has two winners, and nobody wins with nothing', () => {
  const { tv, ada, ben } = visit();
  ada.say({ t: 'start' }); ada.move('p1', 50); ben.move('p2', 50); ada.move('p1', 'end');
  expect(tv.state.result!.winners).toEqual(['p1', 'p2']);
  ada.say({ t: 'start' }); ada.move('p1', 'end');
  expect(tv.state.result).toMatchObject({ winners: [], points: { p1: 0, p2: 0 } });
});

test('the host may stop in the middle, that has no result', () => {
  const { tv, ada, ben } = visit();
  ada.say({ t: 'start' });
  ben.say({ t: 'menu' });
  expect(tv.state.session.game).toBe('toy');
  ada.say({ t: 'menu' });
  expect(tv.state).toMatchObject({ result: null, session: { game: null, played: 0 } });
});

test('people come and go in the middle, and an old list changes nothing', () => {
  const { device, tv, ada, ben } = visit(), cem = device();
  ada.say({ t: 'start' });
  cem.enter(start('phone', group(3, ADA, BEN, CEM), [seat('p3')]));
  // Cem is new, so the list waits for somebody who was here before
  expect(tv.state.session.players).toHaveLength(2);
  ada.say({ t: 'group', group: group(3, ADA, BEN, CEM), seats: [seat('p1')] } as FromPage);
  cem.move('p3', 70);
  ben.say({ t: 'group', group: group(2, ADA, BEN), seats: [seat('p2')] } as FromPage);
  expect(tv.state).toMatchObject({ screen: { all: { p3: 70 } }, session: { players: [{}, {}, { name: 'Cem' }] } });
  // Ada goes, so Ben is the host
  ben.say({ t: 'group', group: group(4, BEN, CEM), seats: [seat('p2')] } as FromPage);
  expect(tv.state.session).toMatchObject({ host: 'p2', game: 'toy', players: [{ id: 'p2', color: 1 }, { id: 'p3', color: 2 }] });
  ada.move('p1', 'end');
  ada.say({ t: 'menu' });
  expect(tv.state.session).toMatchObject({ game: 'toy', over: false });
  expect(ada.state.phones).toEqual({});
  // Alone it does not go on
  cem.say({ t: 'group', group: group(5, CEM), seats: [seat('p3')] } as FromPage);
  expect(tv.state.session.game).toBeNull();
  cem.say({ t: 'start' });
  expect(tv.state.session.game).toBeNull();
});

test('a seat belongs to whoever has brought its key first', () => {
  const { device, ada, tv } = visit(), other = device(), tablet = device();
  other.enter(start('phone', group(1, ADA, BEN), [seat('p1', 'another-key-0123456789')]));
  expect([other.error, other.closed, other.state]).toEqual(['refused', true, undefined]);
  // The same person on a second device
  tablet.enter(start('phone', group(1, ADA, BEN), [seat('p1')]));
  tablet.say({ t: 'start' });
  tablet.move('p2', 9);
  tablet.move('p1', 9);
  expect(tv.state.screen).toMatchObject({ all: { p1: 9 } });
  expect(ada.state.phones).toEqual({ p1: { mine: 9 } });
});

test('one device can show several people, and who sits there can change', () => {
  const { tv, ada, ben } = visit();
  ada.say({ t: 'group', group: group(2, ADA, BEN), seats: [seat('p1'), seat('p2')] } as FromPage);
  ada.say({ t: 'start' });
  ada.move('p2', 30);
  expect(ada.state.phones).toEqual({ p1: { mine: null }, p2: { mine: 30 } });
  ben.line.closed();
  expect(tv.state.session.players[1]!.here).toBe(true);
});

test('several screens, and somebody far away who has the picture and their own view on one device', () => {
  const { device, tv, ada } = visit(), laptop = device(), far = device();
  laptop.enter(start('screen', group(2, ADA, BEN, CEM)));
  far.enter(start('own', group(2, ADA, BEN, CEM), [{ ...seat('p3'), input: 'touch' }], { mode: 'own' }));
  ada.say({ t: 'group', group: group(2, ADA, BEN, CEM), seats: [seat('p1')] } as FromPage);
  ada.say({ t: 'start' });
  far.move('p3', 40);
  expect(far.state).toMatchObject({ screen: { all: { p3: 40 } }, phones: { p3: { mine: 40 } } });
  expect(laptop.state).toEqual(tv.state);
  expect(ada.state).toMatchObject({ screen: null, phones: { p1: { mine: null } } });
});

test('only what fits comes in', () => {
  const { device } = engine(), g = group(1, ADA, BEN);
  const tries: [object, string][] = [
    [{ t: 'enter', build: 'old', game: 'toy', start: start('screen', g) }, 'version'], [{ t: 'enter', game: 'constructor', start: start('screen', g) }, 'refused'],
    [{ t: 'enter', game: 'toy', start: { ...start('screen', g), visit: 'short' } }, 'refused'], [{ t: 'enter', game: 'toy' }, 'refused'],
  ];
  for (const [m, code] of tries) { const d = device(); d.say(m as FromPage); expect([d.error, d.closed]).toEqual([code, true]); }
  // Nothing before it has come in
  const d = device();
  for (const m of [{ t: 'start' }, { t: 'group', group: g, seats: [] }, { t: 'x' }]) d.say(m as FromPage);
  expect(d.got).toEqual([]);
  for (let i = 0; i < 4; i++) device().enter(start('screen', g, [], { visit: `${VISIT}-${i}` }));
  const last = device();
  last.enter(start('screen', g, [], { visit: `${VISIT}-9` }));
  expect(last.error).toBe('busy');
});

test('a phone that is gone counts as here for a moment, and with nobody there the game stands still', () => {
  const { tv, ada, ben, pass } = visit(), ticks = () => (tv.state.screen as { ticks: number }).ticks;
  ada.say({ t: 'start' });
  ben.line.closed();
  pass(5000);
  expect(tv.state.session.players[1]!.here).toBe(true);
  pass(2000);
  expect(tv.state.session.players[1]!.here).toBe(false);
  ada.line.closed();
  pass(8000);
  const before = ticks();
  pass(10_000);
  expect(ticks()).toBe(before);
});

test('over a restart everything goes on, with the keys, the standing and the clock', () => {
  const { part, ada, ben, tv } = visit();
  ada.say({ t: 'start' }); ada.move('p1', 80); ada.move('p1', 'end'); ada.say({ t: 'start' }); ben.move('p2', 40);
  const before = tv.state;
  part.save(true);
  expect(statSync(join(folder, 'rooms.json')).mode & 0o777).toBe(0o600);
  now += 600_000;
  const e = engine(), tv2 = e.device(), ada2 = e.device(), thief = e.device();
  tv2.enter(start('screen', group(1, ADA, BEN)));
  ada2.enter(start('phone', group(1, ADA, BEN), [seat('p1')]));
  // It waits for Ben, but not for ever
  e.pass(5000);
  expect(tv2.state).toEqual(before);
  e.pass(30_000);
  expect((tv2.state.screen as { ticks: number }).ticks).toBeGreaterThan(0);
  expect(tv2.state.session.players[1]!.here).toBe(false);
  thief.enter(start('phone', group(1, ADA, BEN), [seat('p2', 'another-key-0123456789')]));
  expect(thief.error).toBe('refused');
});

test('with new rules they are back in the menu, are told so, and keep the standing', () => {
  const { part, ada } = visit();
  ada.say({ t: 'start' }); ada.move('p1', 80); ada.move('p1', 'end'); ada.say({ t: 'start' });
  part.save(true);
  rules = { toy: 'b' };
  const e = engine(), tv = e.device();
  tv.enter(start('screen', group(1, ADA, BEN)));
  expect(tv.state.session).toMatchObject({ game: null, renewed: true, played: 1, players: [{ points: 80 }, { points: 0 }] });
});

test('a visit that everybody has left is gone after a while, also from the disk', () => {
  const { part, tv, ada, ben, pass } = visit();
  for (const d of [tv, ada, ben]) d.line.closed();
  expect(part.playing).toBe(0);
  pass(46 * 60_000);
  expect(part.size).toBe(0);
  part.save(false);
  expect(readFileSync(join(folder, 'rooms.json'), 'utf8')).not.toContain('Ada');
});

const names = (d: { state: State }) => d.state.session.players.map((p) => p.name);
const list = (d: { say(m: FromPage): void }, g: Group, ...seats: Seat[]) => d.say({ t: 'group', group: g, seats } as FromPage);
test('a newer list counts from somebody who was here before, not from a device without a seat', () => {
  const { device, tv, ada } = visit(), other = device();
  list(tv, group(9, CEM));
  other.enter(start('phone', group(99, CEM), [seat('p3')]));
  expect(names(tv)).toEqual(['Ada', 'Ben']);
  other.say({ t: 'start' });
  expect(tv.state.session.game).toBeNull();
  expect(other.state.phones).toEqual({});
  list(ada, group(100, ADA, BEN, CEM), seat('p1'));
  expect(names(tv)).toEqual(['Ada', 'Ben', 'Cem']);
});

test('with nobody there who has a seat, the list of the TV counts', () => {
  const { tv, ada, ben, device } = visit(), cem = device();
  list(tv, group(2, ADA, CEM));
  cem.enter(start('phone', group(2, ADA, CEM), [seat('p3')]));
  ada.line.closed();
  expect(names(tv)).toEqual(['Ada', 'Ben']);
  ben.line.closed();
  expect(names(tv)).toEqual(['Ada', 'Cem']);
  cem.move('p3', 1);
  expect(tv.state.session.players[1]!.here).toBe(true);
});

test('whoever has left does not come back with an older list, and their id stays theirs', () => {
  const { tv, ada, ben, device } = visit(), again = device(), other = device();
  list(ada, group(2, ADA), seat('p1'));
  expect(names(tv)).toEqual(['Ada']);
  list(ben, group(1, ADA, BEN), seat('p2'));
  again.enter(start('phone', group(3, ADA, BEN), [seat('p2')]));
  expect(names(tv)).toEqual(['Ada']);
  other.enter(start('phone', group(2, ADA), [seat('p2', 'another-key-0123456789')]));
  expect(other.error).toBe('refused');
  list(ada, group(4, ADA, BEN), seat('p1'));
  expect(names(tv)).toEqual(['Ada', 'Ben']);
  expect(again.state.phones).toHaveProperty('p2');
});

test('the keys of those who have left are kept over a restart, also from a file that has them with the people', () => {
  const { part, ada } = visit(), file = join(folder, 'rooms.json');
  list(ada, group(2, ADA), seat('p1'));
  part.save(true);
  const refused = (id: string) => { const d = engine().device(); d.enter(start('phone', group(2, ADA), [seat(id, 'another-key-0123456789')])); return d.error; };
  expect(refused('p2')).toBe('refused');
  const text = readFileSync(file, 'utf8'), old = JSON.parse(text, (_, v) => {
    if (!v?.keys || !Array.isArray(v.members)) return v;
    const { keys, ...rest } = v;
    return { ...rest, members: v.members.map((m: { id: string }) => ({ ...m, key: keys[m.id] ?? null })) };
  });
  expect(JSON.stringify(old)).not.toContain('"keys"');
  writeFileSync(file, JSON.stringify(old));
  expect(refused('p1')).toBe('refused');
});

test('a visit takes a limited number of different people', () => {
  const { ada, device } = visit();
  let error: string | null = null, n = 2;
  for (; n < 100 && !error; n++) {
    list(ada, group(n, ADA, person(`x${n}`, 'X', 2)), seat('p1'));
    const d = device();
    d.enter(start('phone', group(n, ADA, person(`x${n}`, 'X', 2)), [seat(`x${n}`)]));
    error = d.error;
    d.line.closed();
  }
  expect([error, n]).toEqual(['busy', 65]);
});

test('a room where nobody has played goes soon, one with a standing stays', () => {
  const { part, tv, ada, ben, pass } = visit(), leave = (...all: { line: Line }[]) => all.forEach((d) => d.line.closed());
  leave(tv, ada, ben);
  pass(50_000);
  expect(part.size).toBe(1);
  pass(20_000);
  expect(part.size).toBe(0);
  const next = visit();
  next.ada.say({ t: 'start' }); next.ada.move('p1', 'end');
  leave(next.tv, next.ada, next.ben);
  next.pass(40 * 60_000);
  expect(next.part.size).toBe(1);
});

test('one address has a limited number of rooms, the one left longest ago makes room', () => {
  most = 50;
  const { device, part } = engine(), open = (n: number, address: string) => { const d = device(address); d.enter(start('screen', group(1, ADA, BEN), [], { visit: `${VISIT}-${n}` })); return d; };
  const mine = [1, 2, 3, 4, 5].map((n) => open(n, 'a'));
  expect(open(6, 'a').error).toBe('busy');
  expect(open(1, 'a').error).toBeNull();
  expect(open(7, 'b').error).toBeNull();
  mine[2]!.line.closed();
  expect([open(8, 'a').error, open(9, 'a').error, part.size]).toEqual([null, 'busy', 6]);
});
