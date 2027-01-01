/** People and devices: who sits at which screen with what, whose phone it is, and what a game gets of it. */
import { describe, expect, test } from 'vitest';
import type { Description, Input } from '../../sdk/contract';
import type { Game } from '../game';
import { FIGURES } from '../look';
import { MAX_PLAYERS, type LobbyView, type ServerMessage } from '../protocol';
import { Session, type Link, type Member } from './session';

const toy: Game<object> = { id: 'phones', asksIn: () => 'de', players: { min: 1, max: 8 }, start: () => ({}), move: () => undefined, tick: () => undefined, screen: () => 'tv', phone: () => null, result: () => null };
const game = (id: string, modes: Description['modes'], max = 8, min = 1): Description => ({ contract: 1, id, name: { en: id, de: id }, about: { en: id, de: id }, icon: 'i.svg', players: { min, max }, modes, minutes: 5 });
const couch = (...inputs: Input[]) => ({ couch: { inputs } });
const all = [
  game('phones', couch('phone')), game('pads', couch('controller', 'keyboard'), 3), game('mixed', couch('controller', 'phone')), game('two', couch('phone'), 8, 2),
  game('both', { ...couch('controller', 'phone'), own: { inputs: ['touch', 'controller', 'keyboard'], perDevice: 2 } }),
];
const games = { phones: toy as Game }, frames = all.map((d) => d.id), SECRET = 'a'.repeat(32), OTHER = 'b'.repeat(32);
type Said = Parameters<Session['message']>[1];

function evening(session = new Session('ABCD', games, 0, Math.random, frames, all), now = 0) {
  const connect = () => {
    const got: ServerMessage[] = [], link: Link = { send: (m) => { got.push(JSON.parse(m) as ServerMessage); } };
    const state = (): LobbyView => (got.filter((m) => m.t === 'state').pop() as { session: LobbyView }).session;
    return { got, link, state, visit: () => state().visit!, names: () => state().players.map((p) => p.name) };
  };
  return {
    session, connect,
    pass: (ms: number) => { for (let t = 0; t < ms; t += 250) session.tick((now += 250)); },
    join: (name: string, seat?: string, at?: string) => { const c = connect(), member = session.join(c.link, name, `token-${name}`, now, undefined, 'de', seat, at) as Member; return { ...c, member, say: (m: Said) => session.message(member, m, now) }; },
    watch: (secret?: string, far = false) => {
      const c = connect(), say = (m: Said) => session.onScreen(c.link, m, now);
      session.watch(c.link, now, far, secret);
      return { ...c, say, sit: (pad: number) => say({ t: 'sit', with: 'controller', pad }), key: () => say({ t: 'sit', with: 'keyboard' }), pads: (...pads: number[]) => say({ t: 'pads', pads }) };
    },
    gone: (link: Link) => session.disconnect(link, now),
  };
}

test('whoever presses something takes a seat, once for every controller and for the keyboard', () => {
  const { watch } = evening(), tv = watch();
  tv.pads(0, 1);
  expect(tv.state().players).toEqual([]);
  tv.sit(0); tv.sit(0); tv.sit(1); tv.key(); tv.key();
  expect(tv.state().players.map((p) => p.here)).toEqual([true, true, true]);
  expect(tv.state().held).toEqual({ p1: [{ with: 'controller', screen: 's1', pad: 0 }], p2: [{ with: 'controller', screen: 's1', pad: 1 }], p3: [{ with: 'keyboard', screen: 's1' }] });
  expect(tv.state()).toMatchObject({ host: 'p1', phones: {} });
  expect(new Set(tv.names()).size).toBe(3);
  for (const pad of [-1, 1.5, 99, '0' as unknown as number]) tv.sit(pad);
  expect(tv.state().players).toHaveLength(3);
});

test('whoever is signed in at the keyboard brings name and figure, only for a new seat', () => {
  const { watch, gone, pass } = evening(), tv = watch(SECRET), key = (name: string, look: string) => tv.say({ t: 'sit', with: 'keyboard', name, look });
  tv.sit(0);
  const free = FIGURES.filter((f) => f !== tv.state().players[0]!.look);
  key('Ada', free[3]!);
  expect(tv.state().players[1]).toMatchObject({ name: 'Ada', look: free[3] });
  // Called something else for this round, and back at their seat after the page was loaded again
  tv.say({ t: 'for', person: 'p2', say: { t: 'name', name: 'Ute' } });
  key('Ada', free[4]!);
  gone(tv.link);
  pass(1000);
  const again = watch(SECRET);
  again.say({ t: 'sit', with: 'keyboard', name: 'Ada', look: free[4]! });
  expect(again.state().players[1]).toMatchObject({ name: 'Ute', look: free[3] });
  // Somebody has the figure already, or it is nonsense: then any other one
  const other = watch(OTHER, true);
  other.say({ t: 'sit', with: 'keyboard', name: ' Ben ', look: free[3]! });
  expect(other.state().players[2]!.name).toBe('Ben');
  expect(other.state().players[2]!.look).not.toBe(free[3]);
});

test('whoever is signed in brings name and figure also if they take the place of somebody who is gone', () => {
  const { watch } = evening(), tv = watch(SECRET);
  for (let pad = 0; pad < MAX_PLAYERS; pad++) tv.sit(pad);
  expect(tv.state().unnamed).toHaveLength(MAX_PLAYERS);
  tv.pads(...Array.from({ length: MAX_PLAYERS - 1 }, (_, pad) => pad));
  tv.say({ t: 'sit', with: 'keyboard', name: 'Ada' });
  expect(tv.state().players).toHaveLength(MAX_PLAYERS);
  expect(tv.names()[MAX_PLAYERS - 1]).toBe('Ada');
  expect(tv.state().unnamed).toEqual(tv.state().players.slice(0, -1).map((p) => p.id));
});

test('the name is that of the figure until somebody says their own', () => {
  const { watch } = evening(), tv = watch();
  tv.sit(0); tv.sit(1);
  const [first, second] = tv.state().players, before = first!.name;
  tv.say({ t: 'for', person: 'p1', say: { t: 'look', look: second!.look } });
  expect(tv.state().players[0]!.look).toBe(first!.look);
  tv.say({ t: 'for', person: 'p1', say: { t: 'look', look: 'nonsense' } });
  expect(tv.names()[0]).toBe(before);
  const free = FIGURES.filter((f) => tv.state().players.every((p) => p.look !== f));
  for (const look of free) tv.say({ t: 'for', person: 'p1', say: { t: 'look', look } });
  const after = tv.state().players[0]!;
  expect(after.look).not.toBe(first!.look);
  expect(after.name).not.toBe(before);
  tv.say({ t: 'for', person: 'p1', say: { t: 'name', name: '  Ada <b> ' } });
  tv.say({ t: 'for', person: 'p1', say: { t: 'look', look: first!.look } });
  expect(tv.state().players[0]).toMatchObject({ name: 'Ada b', look: first!.look });
  tv.say({ t: 'for', person: 'p1', say: { t: 'name', name: '  ' } });
  expect(tv.names()[0]).toBe('Ada b');
});

test('unplugged and plugged in again it is the same person, whatever number the controller has now', () => {
  const { watch, pass } = evening(), tv = watch();
  tv.pads(0, 1); tv.sit(0); tv.sit(1);
  tv.pads(1);
  pass(7000);
  expect(tv.state().players.map((p) => p.here)).toEqual([false, true]);
  tv.pads(1, 2);
  tv.sit(2);
  expect(tv.state().players.map((p) => p.here)).toEqual([true, true]);
  expect(tv.state().held.p1).toEqual([{ with: 'controller', screen: 's1', pad: 2 }]);
  // The same number: nobody has to press anything
  tv.pads(1); pass(7000); tv.pads(1, 2);
  expect(tv.state().players[0]!.here).toBe(true);
});

test('a screen is the same one after a reload, with everybody who sits there', () => {
  const { watch, gone } = evening(), tv = watch(SECRET);
  tv.pads(0); tv.sit(0); tv.key();
  gone(tv.link);
  const other = watch(OTHER);
  expect(other.state().screen).toBe('s2');
  const again = watch(SECRET);
  expect(again.state().screen).toBe('s1');
  again.pads(0);
  expect(again.state().players.map((p) => p.here)).toEqual([true, true]);
  // Back before the old connection is known to be gone
  const quick = watch(SECRET);
  expect(quick.state().screen).toBe('s1');
  expect(again.got.pop()).toEqual({ t: 'error', code: 'elsewhere' });
  gone(again.link);
  quick.pads(0);
  expect(quick.state().players.map((p) => p.here)).toEqual([true, true]);
  expect(JSON.stringify([other.got, again.got])).not.toMatch(/a{32}|b{32}/);
});

test('the browser of the TV was closed: on a new one they get their seats back, those far away keep theirs', () => {
  const { watch, gone, pass } = evening(), tv = watch(SECRET), far = watch(OTHER, true);
  tv.pads(0); tv.sit(0); tv.key(); far.key();
  gone(tv.link); gone(far.link);
  pass(7000);
  const next = watch('c'.repeat(32));
  next.pads(0); next.sit(0); next.key();
  expect(next.state().players.map((p) => p.here)).toEqual([true, true, false]);
  next.sit(1);
  expect(next.state().players).toHaveLength(4);
  expect(next.state().held.p3).toEqual([{ with: 'keyboard', screen: 's2' }]);
});

test('nobody speaks for somebody at another screen', () => {
  const { watch, join } = evening(), tv = watch(), far = watch(undefined, true), a = join('A');
  tv.sit(0); far.sit(0);
  const names = tv.names();
  far.say({ t: 'for', person: 'p2', say: { t: 'name', name: 'Oops' } });
  tv.say({ t: 'for', person: 'p1', say: { t: 'leave' } });
  tv.say({ t: 'for', person: 'p3', say: { t: 'leave' } });
  expect(a.names()).toEqual(names);
});

test('a phone is added to somebody who sits there already, and nobody loses a seat by it', () => {
  const { watch, join, session, connect } = evening(), tv = watch();
  tv.sit(0); tv.sit(1);
  expect(session.phoneless().map((m) => m.id)).toEqual(['p1', 'p2']);
  const phone = join('Ada', 'p1');
  expect(phone.state()).toMatchObject({ you: 'p1', phones: { p1: null }, held: { p1: [{ with: 'controller' }] } });
  expect(phone.names()[0]).toBe('Ada');
  // Only once, whoever comes later is somebody new
  expect(join('Bo', 'p1').state().you).toBe('p3');
  // Without the phone they still sit there, without both the seat is free
  phone.say({ t: 'leave' });
  expect(tv.state().players[0]).toMatchObject({ id: 'p1', name: 'Ada', here: true });
  expect(session.resume(connect().link, 'token-Ada', 0)).toBeNull();
  tv.say({ t: 'for', person: 'p1', say: { t: 'leave' } });
  expect(tv.state().players.map((p) => p.id)).toEqual(['p2', 'p3']);
});

test('whoever was there with a phone first takes the controller to the same seat', () => {
  const { watch, join } = evening(), tv = watch(), ada = join('Ada'), bo = join('Bo');
  tv.pads(4); tv.sit(4);
  ada.say({ t: 'same', person: bo.member.id });
  expect(tv.state().players).toHaveLength(3);
  ada.say({ t: 'same', person: 'p3' });
  expect(tv.state()).toMatchObject({ host: 'p1', players: [{ name: 'Ada' }, { name: 'Bo' }], held: { p1: [{ with: 'controller', screen: 's1', pad: 4 }] } });
});

test('whoever puts the controller away keeps the seat with their phone', () => {
  const { watch, join } = evening(), tv = watch();
  tv.sit(0);
  join('Ada', 'p1');
  tv.say({ t: 'for', person: 'p1', say: { t: 'leave' } });
  expect(tv.state()).toMatchObject({ players: [{ name: 'Ada', here: true }], held: {} });
});

test('whoever chooses takes anybody out of the round, and their phone is told so, also when it has slept', () => {
  const { watch, join, gone, pass, session, connect } = evening(), tv = watch(), a = join('A'), b = join('B'), c = join('C');
  tv.sit(0);
  b.say({ t: 'free', person: 'p3' });
  expect(tv.state().players).toHaveLength(4);
  a.say({ t: 'free', person: 'p3' });
  expect(c.got[c.got.length - 1]).toEqual({ t: 'error', code: 'removed' });
  expect(tv.names()).not.toContain('C');
  // What was on its way from their phone comes too late
  const before = tv.got.length;
  gone(c.link);
  gone(b.link); pass(500);
  tv.say({ t: 'free', person: 'p2' });
  expect(tv.got.length).toBeGreaterThan(before);
  expect(session.resume(connect().link, 'token-B', 0)).toBeNull();
  expect([session.wasRemoved('token-B'), session.wasRemoved('token-A'), session.wasRemoved('')]).toEqual([true, false, false]);
  // A controller that was theirs belongs to nobody: the next button gives a new seat
  tv.say({ t: 'free', person: 'p4' });
  expect(tv.names()).toEqual(['A']);
  tv.sit(0);
  expect(tv.state().players.map((p) => p.id)).toEqual(['p1', 'p5']);
  // And with the phone they are simply there again
  expect(join('C').state().players.map((p) => p.name)).toContain('C');
});

describe('sitting out', () => {
  const rest = (person: string, on = true): Said => ({ t: 'for', person, say: { t: 'rest', on } });
  const five = () => { const e = evening(), tv = e.watch(SECRET); tv.pads(0, 1, 2, 3, 4); for (const pad of [0, 1, 2, 3, 4]) tv.sit(pad); return { ...e, tv }; };

  test('they keep everything they have, but do not count, and are in no game', () => {
    const { tv } = five(), before = tv.state();
    // For three at most
    tv.say({ t: 'start', game: 'pads' });
    expect(tv.state().visit).toBeNull();
    tv.say(rest('p2')); tv.say({ t: 'resting', person: 'p4', on: true });
    expect(tv.state()).toMatchObject({ resting: ['p2', 'p4'], players: before.players, held: before.held, host: 'p1' });
    tv.say({ t: 'start', game: 'pads' });
    expect(tv.visit().people).toEqual(['p1', 'p3', 'p5']);
    // Whatever they press, the game does not see them
    const { revision } = tv.visit();
    tv.sit(1); tv.sit(3); tv.pads(0, 2, 3, 4); tv.pads(0, 1, 2, 3, 4);
    expect(tv.visit()).toMatchObject({ revision, people: ['p1', 'p3', 'p5'] });
    expect(JSON.stringify(tv.visit().seats)).not.toMatch(/p2|p4/);
    // Nobody is back by themselves after the game
    tv.say({ t: 'out', visit: tv.visit().id, everybody: true });
    expect(tv.state().resting).toEqual(['p2', 'p4']);
    tv.say(rest('p2', false));
    expect(tv.state()).toMatchObject({ resting: ['p4'], players: before.players, held: before.held });
  });

  test('whoever chooses and sits out leaves it to the next one, until they are back', () => {
    const { tv } = five();
    tv.say(rest('p1'));
    expect(tv.state().host).toBe('p2');
    tv.say({ t: 'host', person: 'p1' });
    expect(tv.state().host).toBe('p2');
    tv.say({ t: 'host', person: 'p3' });
    tv.say(rest('p3'));
    expect(tv.state().host).toBe('p2');
    tv.say(rest('p3', false));
    expect(tv.state().host).toBe('p3');
  });

  test('if everybody sits out somebody still chooses, no game begins, and one who is back is enough', () => {
    const { tv, pass } = five();
    for (const p of ['p1', 'p2', 'p3', 'p4', 'p5']) tv.say(rest(p));
    pass(60_000);
    expect(tv.state().host).toBe('p1');
    tv.say({ t: 'start', game: 'pads' });
    expect(tv.state().visit).toBeNull();
    tv.say(rest('p5', false));
    expect(tv.state().host).toBe('p5');
    tv.say({ t: 'start', game: 'pads' });
    expect(tv.visit().people).toEqual(['p5']);
  });

  test('only about oneself, or if one chooses about anybody', () => {
    const { join, watch } = evening(), tv = watch(), a = join('A'), b = join('B');
    b.say({ t: 'resting', person: 'p1', on: true });
    expect(tv.state().resting).toEqual([]);
    b.say({ t: 'rest', on: true });
    expect(tv.state().resting).toEqual(['p2']);
    a.say({ t: 'resting', person: 'p2', on: false });
    expect(tv.state().resting).toEqual([]);
  });

  test('with their phone they come into the running game if there is room, otherwise they are in the next one', () => {
    const { join, watch } = evening(), tv = watch(), all = ['A', 'B', 'C', 'D'].map((n) => join(n)), [a, , , d] = all;
    d!.say({ t: 'rest', on: true });
    a!.say({ t: 'start', game: 'pads' });
    expect(tv.visit().people).toEqual(['p1', 'p2', 'p3']);
    d!.say({ t: 'in', visit: d!.visit().id });
    expect(tv.visit().people).toEqual(['p1', 'p2', 'p3']);
    expect(tv.state().resting).toEqual([]);
    d!.say({ t: 'rest', on: true });
    a!.say({ t: 'out', visit: a!.visit().id, everybody: false });
    d!.say({ t: 'in', visit: d!.visit().id });
    expect(tv.visit().people).toEqual(['p2', 'p3', 'p4']);
    expect(tv.state().resting).toEqual([]);
    // Whoever begins to sit out is not in the game any more
    d!.say({ t: 'rest', on: true });
    expect(tv.visit().people).toEqual(['p2', 'p3']);
  });

  test('with controller and phone they are one person all the time, five stay five through game, lobby and game', () => {
    const { tv, join, pass } = five(), phones = [1, 2, 3, 4, 5].map((n) => join(`N${n}`, `p${n}`));
    phones[1]!.say({ t: 'rest', on: true });
    for (const game of ['mixed', 'phones']) {
      tv.say({ t: 'start', game });
      expect(tv.visit().people).toEqual(['p1', 'p3', 'p4', 'p5']);
      for (const pad of [0, 1, 2, 3, 4]) tv.sit(pad);
      pass(30_000);
      expect(tv.state().players).toHaveLength(5);
      tv.say({ t: 'out', visit: tv.visit().id, everybody: true });
    }
    // Back in the middle of the row is one change of the group, not another one with the next look at it
    tv.say({ t: 'start', game: 'mixed' });
    const { revision, id } = tv.visit();
    phones[1]!.say({ t: 'in', visit: id });
    pass(1000);
    expect(tv.visit().revision).toBe(revision + 1);
    tv.say({ t: 'out', visit: id, everybody: true });
    tv.sit(1);
    tv.say({ t: 'start', game: 'mixed' });
    expect(tv.visit().people).toEqual(['p1', 'p2', 'p3', 'p4', 'p5']);
    expect(tv.state().players).toHaveLength(5);
    // A sixth controller is a sixth person, also in the middle of the game
    tv.pads(0, 1, 2, 3, 4, 5); tv.sit(5);
    expect(tv.visit().people).toHaveLength(6);
  });

  test('their controller may be unplugged or fall asleep in the meantime', () => {
    const { tv, pass } = five();
    tv.say(rest('p2'));
    tv.pads(0, 2, 3, 4);
    pass(30_000);
    tv.say({ t: 'start', game: 'mixed' });
    // With another number, while the others play: it is theirs again, and they still sit out
    tv.pads(0, 2, 3, 4, 7); tv.sit(7);
    expect(tv.state()).toMatchObject({ resting: ['p2'], held: { p2: [{ with: 'controller', screen: 's1', pad: 7 }] } });
    expect(tv.visit().people).toEqual(['p1', 'p3', 'p4', 'p5']);
    // Of two that are lost the one of somebody who plays comes back first
    tv.pads(0, 2, 3, 4); pass(1000); tv.pads(0, 3, 4); pass(1000); tv.pads(0, 3, 4, 8); tv.sit(8);
    expect(tv.state().held.p3).toEqual([{ with: 'controller', screen: 's1', pad: 8 }]);
    expect(tv.state().players).toHaveLength(5);
  });

  test('it goes on after a restart, and so does what a phone is told that was taken out', () => {
    const { tv, join, gone, session } = five();
    tv.say(rest('p2'));
    const ada = join('Ada', 'p3');
    gone(ada.link);
    tv.say({ t: 'free', person: 'p3' });
    const next = Session.restore(JSON.parse(JSON.stringify(session.save())) as ReturnType<Session['save']>, games, 9000, Math.random, 0, true, frames, all), again = evening(next, 9000).watch(SECRET);
    expect(again.state().resting).toEqual(['p2']);
    expect(next.wasRemoved('token-Ada')).toBe(true);
    expect(JSON.stringify(again.got)).not.toContain('token-Ada');
  });

  test('if all seats are taken, that of somebody who sits out is the last one to be given away', () => {
    const { watch, pass } = evening(), tv = watch(), pads = Array.from({ length: MAX_PLAYERS }, (_, i) => i);
    tv.pads(...pads);
    for (const pad of pads) tv.sit(pad);
    tv.say(rest('p1'));
    tv.pads(...pads.slice(1)); pass(7000); tv.pads(...pads.slice(2)); pass(7000);
    tv.key();
    expect(tv.state().players.map((p) => p.id)).toEqual(['p1', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9']);
  });
});

test('if every seat is taken, only one of somebody who is gone is given away', () => {
  const { watch, pass } = evening(), tv = watch(), pads = Array.from({ length: MAX_PLAYERS }, (_, i) => i);
  tv.pads(...pads);
  for (const pad of pads) tv.sit(pad);
  tv.key();
  expect(tv.state().players).toHaveLength(MAX_PLAYERS);
  expect(tv.state().players.some((p) => tv.state().held[p.id]![0]!.with === 'keyboard')).toBe(false);
  tv.pads(...pads.slice(1));
  pass(7000);
  tv.key();
  expect(tv.state().players).toHaveLength(MAX_PLAYERS);
  expect(tv.state().players.some((p) => p.id === 'p1')).toBe(false);
});

test('a game only starts if the number and what they have in their hands fit', () => {
  const { watch, join } = evening(), tv = watch();
  tv.say({ t: 'start', game: 'pads' });
  expect(tv.state().visit).toBeNull();
  tv.sit(0);
  for (const id of ['phones', 'two']) { tv.say({ t: 'start', game: id }); expect(tv.state().visit).toBeNull(); }
  const phone = join('Ada', 'p1');
  phone.say({ t: 'start', game: 'two' });
  expect(tv.state().visit).toBeNull();
  phone.say({ t: 'start', game: 'phones' });
  expect(tv.visit()).toMatchObject({ mode: 'couch', seats: [], shown: true });
  expect(phone.visit().seats).toMatchObject([{ person: 'p1', input: 'phone' }]);
});

test('with controllers the game runs at one screen, and only that one gets their secrets', () => {
  const { watch, join } = evening(), tv = watch(), second = watch();
  tv.pads(3, 5); tv.sit(3); tv.sit(5);
  const phone = join('Ada', 'p1');
  tv.say({ t: 'start', game: 'pads' });
  expect(tv.visit().seats).toMatchObject([{ person: 'p1', input: 'controller', pad: 3 }, { person: 'p2', input: 'controller', pad: 5 }]);
  expect(tv.visit().shown).toBe(true);
  for (const c of [second, phone]) expect(c.visit()).toMatchObject({ seats: [], shown: false, people: ['p1', 'p2'] });
  const secrets = tv.visit().seats.map((s) => s.key);
  for (const key of secrets) expect(JSON.stringify([second.got, phone.got])).not.toContain(key);
});

test('somebody who comes later is in it as long as there is room and they have what it needs', () => {
  const { watch, join, pass } = evening(), tv = watch();
  tv.sit(0);
  tv.say({ t: 'start', game: 'pads' });
  // With a phone that shall not be a controller there is nothing to play with
  const a = join('A');
  a.say({ t: 'controller', on: false });
  expect(a.visit()).toMatchObject({ people: ['p1'], seats: [], shown: false, pad: false });
  a.say({ t: 'in', visit: a.visit().id });
  expect(a.visit().people).toEqual(['p1']);
  const before = tv.visit().revision;
  tv.sit(1); tv.key();
  expect(tv.visit().people).toEqual(['p1', 'p3', 'p4']);
  expect(tv.visit().revision).toBeGreaterThan(before);
  // The fourth is one too many
  tv.sit(2);
  expect(tv.visit().people).toHaveLength(3);
  // Their controller is gone: they are still in it, only not there
  tv.pads(1, 2);
  pass(7000);
  expect(tv.visit().people).toContain('p1');
  expect(tv.state().players[0]!.here).toBe(false);
});

test('everybody on their own device, as far as the host has chosen it', () => {
  const { watch, join } = evening(), tv = watch(), a = join('A'), b = join('B');
  b.say({ t: 'mode', game: 'both', mode: 'own' });
  expect(tv.state().modes).toEqual({});
  a.say({ t: 'mode', game: 'both', mode: 'own' });
  expect(tv.state().modes).toEqual({ both: 'own' });
  a.say({ t: 'start', game: 'both' });
  expect(tv.visit()).toMatchObject({ mode: 'own', seats: [], shown: false });
  for (const c of [a, b]) expect(c.visit()).toMatchObject({ seats: [{ person: c.member.id, input: 'touch' }], shown: true });
});

test('somebody far away leaves with their own screen alone, and comes in again there', () => {
  const { watch, join } = evening(), tv = watch(), far = watch(undefined, true), a = join('A');
  far.key();
  a.say({ t: 'start', game: 'both' });
  // In two rooms everybody has the game for themselves
  expect(far.visit()).toMatchObject({ mode: 'own', people: ['p1', 'p2'], seats: [{ person: 'p2', input: 'keyboard' }], shown: true });
  const { id } = far.visit();
  far.say({ t: 'out', visit: id, everybody: true });
  expect(far.visit()).toMatchObject({ people: ['p1'], seats: [], shown: false });
  far.say({ t: 'in', visit: id });
  expect(far.visit().seats).toHaveLength(1);
  tv.say({ t: 'out', visit: id, everybody: true });
  expect(tv.state().visit).toBeNull();
});

test('phoneless seats are only offered to devices at the same place, and returning players still find their seat', () => {
  const { watch, join, gone, pass, session } = evening(), tv = watch(), far1 = watch(undefined, true), far2 = watch(undefined, true);
  tv.sit(0);
  far1.key();
  far2.key();
  // At the TV: only people at non-far screens
  expect(session.phoneless().map((m) => m.id)).toEqual(['p1']);
  expect(session.phoneless('s1').map((m) => m.id)).toEqual(['p1']);
  // At each far screen: only people sitting at that screen
  expect(session.phoneless('s2').map((m) => m.id)).toEqual(['p2']);
  expect(session.phoneless('s3').map((m) => m.id)).toEqual(['p3']);
  // Away or unknown screen: nobody
  expect(session.phoneless('away')).toEqual([]);
  expect(session.phoneless('s99')).toEqual([]);
  // Cannot claim a far seat from home or while away
  expect(join('Ada', 'p2').state().you).toBe('p4');
  expect(join('Ben', 'p2', 'away').state().you).toBe('p5');
  // Can claim a far seat when scanning that far screen
  const cem = join('Cem', 'p2', 's2');
  expect(cem.state().you).toBe('p2');
  expect(cem.state().phones.p2).toBe('s2');
  // A phone at home or away cannot merge a far seat with `same`
  const homePhone = join('Dora');
  homePhone.say({ t: 'same', person: 'p3' });
  expect(tv.state().players.some((p) => p.id === 'p3')).toBe(true);
  // Somebody who leaves and comes back with a new device still finds their own place by name
  gone(homePhone.link);
  pass(10_000);
  const back = join('Dora', undefined, 'away');
  expect(back.state().you).toBe(homePhone.member.id);
  expect(back.state().phones[homePhone.member.id]).toBe('away');
});

test('a phone that has scanned the code of a far screen is there', () => {
  const { watch, join } = evening(), tv = watch(), far = watch(undefined, true);
  expect(far.state().screen).toBe('s2');
  join('A'); join('B', undefined, 's2'); join('C', undefined, 's9');
  expect(tv.state().phones).toEqual({ p1: null, p2: 's2', p3: null });
});

test('all of it goes on after a restart, also in the middle of a game', () => {
  const { watch, join, session } = evening(), tv = watch(SECRET);
  tv.pads(0); tv.sit(0); tv.key();
  join('Ada', 'p1');
  tv.say({ t: 'start', game: 'pads' });
  const before = tv.visit(), saved = JSON.stringify(session.save());
  const next = Session.restore(JSON.parse(saved) as ReturnType<Session['save']>, games, 9000, Math.random, 0, true, frames, all), e = evening(next, 9000);
  const screen = e.watch(SECRET);
  screen.pads(0);
  next.resume(e.connect().link, 'token-Ada', 9000);
  expect(screen.state()).toMatchObject({ screen: 's1', held: tv.state().held, players: [{ here: true, name: 'Ada' }, { here: true }] });
  expect(screen.visit()).toMatchObject({ id: before.id, seats: before.seats, shown: true });
  // Still nobody has said a name
  screen.say({ t: 'out', visit: before.id, everybody: true });
  const was = screen.names()[1];
  for (const look of FIGURES) screen.say({ t: 'for', person: 'p2', say: { t: 'look', look } });
  expect(screen.names()[1]).not.toBe(was);
});

test('a file from before goes on, and nonsense in it is no person', () => {
  const { watch, join, session } = evening();
  watch(); join('A');
  const { devices, ...saved } = JSON.parse(JSON.stringify(session.save())) as ReturnType<Session['save']>;
  expect(devices).toHaveLength(1);
  const old = { ...saved, members: saved.members.map(({ held, at, named, ...m }) => { expect([held, at, named]).toEqual([[], null, true]); return m; }) };
  const next = Session.restore(old, games, 0, Math.random, 0, true, frames, all);
  expect(next.members[0]).toMatchObject({ name: 'A', held: [], at: null, named: true });
  expect(() => Session.restore({ ...old, members: [{ ...old.members[0]!, token: '' }] }, games, 0, Math.random, 0, true, frames, all)).toThrow('not a session');
});

test('a phone is a controller for the screen, and what it does arrives there and nowhere else', () => {
  const { watch, join, session, gone } = evening(), tv = watch(), second = watch(), a = join('A'), b = join('B');
  for (const c of [a, b]) c.say({ t: 'choosing', on: false });
  a.say({ t: 'start', game: 'pads' });
  expect(tv.visit().seats).toMatchObject([{ person: 'p1', input: 'controller', pad: null }, { person: 'p2', input: 'controller', pad: null }]);
  expect(a.visit()).toMatchObject({ seats: [], shown: false, pad: true });
  expect(tv.visit().pad).toBe(false);
  const before = [tv, second, a, b].map((c) => c.got.length), last = (c: { got: ServerMessage[] }) => c.got[c.got.length - 1];
  session.relay(b.member, { t: 'pad', pad: '7,1,0,-100,0,0' });
  expect(last(tv)).toEqual({ t: 'pad', person: 'p2', pad: '7,1,0,-100,0,0' });
  session.relay(b.member, { t: 'wire', wire: 'offer' });
  expect(last(tv)).toEqual({ t: 'wire', person: 'p2', wire: 'offer' });
  session.relay(tv.link, { t: 'wire', person: 'p2', wire: 'answer' });
  expect(last(b)).toEqual({ t: 'wire', wire: 'answer' });
  // Wrong, or from a screen that has nothing to do with it
  for (const pad of ['', '7,1', `7,1,0,0,0,0${' '.repeat(200)}`, 7 as unknown as string]) session.relay(b.member, { t: 'pad', pad });
  for (const link of [second.link, a.link]) session.relay(link, { t: 'wire', person: 'p2', wire: 'wrong' });
  session.relay(tv.link, { t: 'wire', person: 'p2', wire: 'x'.repeat(20_000) });
  expect([tv, second, a, b].map((c) => c.got.length)).toEqual([before[0]! + 2, before[1], before[2], before[3]! + 1]);
  // Whoever has left is no controller any more
  b.say({ t: 'out', visit: b.visit().id, everybody: false });
  const now = tv.got.length;
  session.relay(b.member, { t: 'pad', pad: '8,1,0,0,0,0' });
  gone(tv.link);
  session.relay(a.member, { t: 'pad', pad: '8,1,0,0,0,0' });
  expect(tv.got.length).toBe(now);
});

test('a real controller comes before the phone, and whoever only wants to watch stops nobody', () => {
  const { watch, join } = evening(), tv = watch();
  tv.sit(0);
  const a = join('A', 'p1'), b = join('B');
  b.say({ t: 'controller', on: false });
  expect(tv.state().watching).toEqual(['p2']);
  a.say({ t: 'start', game: 'pads' });
  expect(tv.visit()).toMatchObject({ people: ['p1'], seats: [{ person: 'p1', pad: 0 }] });
  expect(a.visit().pad).toBe(false);
  b.say({ t: 'controller', on: true });
  b.say({ t: 'in', visit: b.visit().id });
  expect(b.visit()).toMatchObject({ people: ['p1', 'p2'], pad: true });
});

test('while somebody plays with a phone the evening is being played, a phone that only lies there does not count', () => {
  const { watch, join, session, pass } = evening(), a = (watch(), join('A'));
  a.say({ t: 'start', game: 'pads' });
  pass(19 * 60_000);
  session.relay(a.member, { t: 'pad', pad: '7,0,0,0,0,0' });
  pass(2 * 60_000);
  expect(session.playing).toBe(false);
  session.relay(a.member, { t: 'pad', pad: '8,0,50,0,0,0' });
  expect(session.playing).toBe(true);
});

describe('the page of a screen is loaded again', () => {
  const page = (n: number): string => String(n).repeat(32), XBOX = 'Xbox', PRO = 'Pro Controller', SONY = 'DualSense';
  /** Everybody has a seat with the controller of this kind, in this order */
  const round = (kinds: readonly string[], game = 'mixed') => {
    const e = evening(), open = (n: number) => {
      const c = e.connect(), say = (m: Said) => e.session.onScreen(c.link, m);
      e.session.watch(c.link, 0, false, SECRET, undefined, undefined, page(n));
      return { ...c, say, plug: (...names: (string | null)[]) => { const all = names.flatMap((name, pad) => (name === null ? [] : { name, pad })); say({ t: 'pads', pads: all.map((p) => p.pad), names: all.map((p) => p.name) }); }, press: (pad: number) => say({ t: 'sit', with: 'controller', pad }), asks: () => c.state().asks };
    };
    const tv = open(1);
    tv.plug(...kinds);
    kinds.forEach((_, pad) => tv.press(pad));
    if (game) tv.say({ t: 'start', game });
    return { ...e, tv, again: (n = 2) => { e.gone(tv.link); return open(n); } };
  };
  const pads = (of: { visit(): LobbyView['visit'] }): (number | null | undefined)[] => of.visit()!.seats.map((s) => s.pad);

  test('of different kinds: everybody has their own at once, and is asked nothing', () => {
    const { again } = round([XBOX, PRO, SONY]), tv = again();
    expect(tv.asks()).toEqual([]);
    // As long as nobody knows nobody plays with that of somebody else
    expect(pads(tv).every((p) => p! >= 32)).toBe(true);
    tv.plug(SONY, XBOX, PRO);
    expect(pads(tv)).toEqual([1, 2, 0]);
    expect(tv.state().players.map((p) => p.here)).toEqual([true, true, true]);
    expect(tv.asks()).toEqual([]);
  });
  test('a browser that shows one controller after the other', () => {
    const { again } = round([XBOX, PRO]), tv = again();
    tv.plug(PRO);
    expect(pads(tv)).toEqual([32, 0]);
    tv.plug(PRO, XBOX);
    expect(pads(tv)).toEqual([1, 0]);
  });
  test('two of the same kind are asked one after the other, the last one gets what is left, and the third one notices nothing', () => {
    const { again } = round([PRO, XBOX, PRO]), tv = again();
    expect(tv.asks()).toEqual(['p1', 'p3']);
    tv.plug(PRO, PRO, XBOX);
    expect(tv.asks()).toEqual(['p1', 'p3']);
    expect(pads(tv)[1]).toBe(2);
    // Whose it is is known already
    tv.press(2);
    expect(tv.asks()).toEqual(['p1', 'p3']);
    tv.press(1);
    expect(tv.asks()).toEqual([]);
    expect(pads(tv)).toEqual([1, 2, 0]);
  });
  test('three of the same kind, and one that nobody plays with', () => {
    const { again } = round([PRO, PRO, PRO]), tv = again();
    tv.plug(PRO, PRO, PRO, PRO);
    tv.press(3); tv.press(3); tv.press(0);
    expect(tv.asks()).toEqual(['p3']);
    tv.press(2);
    expect(tv.asks()).toEqual([]);
    expect(pads(tv)).toEqual([3, 0, 2]);
    expect(tv.state().players).toHaveLength(3);
  });
  test('another one like that of somebody is there now: only they are asked', () => {
    const { again } = round([XBOX, PRO]), tv = again();
    tv.plug(XBOX, PRO, PRO);
    expect(tv.asks()).toEqual(['p2']);
    tv.press(2);
    expect(pads(tv)).toEqual([0, 2]);
  });
  test('whoever is the only one is never asked, and gets whichever they press', () => {
    const { again } = round([PRO]), tv = again();
    tv.plug(PRO, PRO);
    expect(tv.asks()).toEqual([]);
    tv.press(1);
    expect(pads(tv)).toEqual([1]);
    expect(tv.state().players).toHaveLength(1);
  });
  test('in the lobby the only one keeps theirs, and the next one who presses is somebody new', () => {
    const next = round([PRO], '').again(), held = () => Object.values(next.state().held).flat().map((h) => (h.with === 'controller' ? h.pad : null));
    next.plug(PRO, PRO);
    expect(held()).toEqual([0]);
    next.press(1);
    expect(next.state().players).toHaveLength(2);
    expect(held()).toEqual([0, 1]);
  });
  test('whoever is not there is left out, and gets theirs once they press', () => {
    const { again, pass } = round([PRO, PRO, PRO]), tv = again();
    tv.plug(PRO, PRO, PRO);
    tv.say({ t: 'skip' });
    expect(tv.asks()).toEqual(['p2', 'p3']);
    tv.press(0); tv.press(1);
    expect(tv.asks()).toEqual([]);
    pass(7000);
    expect(tv.state().players.map((p) => p.here)).toEqual([false, true, true]);
    tv.press(2);
    expect(pads(tv)).toEqual([2, 0, 1]);
    expect(tv.state().players).toHaveLength(3);
  });
  test('loaded once more while they are asked', () => {
    const { again, gone } = round([PRO, PRO]), tv = again();
    gone(tv.link);
    const next = again(3);
    expect(next.asks()).toEqual(['p1', 'p2']);
    next.press(1); next.press(0);
    expect(pads(next)).toEqual([1, 0]);
  });
  test('only the line was gone: the same page, and nobody has to do anything', () => {
    const { again } = round([PRO, PRO]), tv = again(1);
    expect(tv.asks()).toEqual([]);
    tv.plug(PRO, PRO);
    expect(pads(tv)).toEqual([0, 1]);
  });
  test('whoever has a phone or the keyboard, or sits out, is not asked', () => {
    const { tv, again, join } = round([PRO, PRO, PRO], '');
    tv.say({ t: 'sit', with: 'keyboard' });
    tv.say({ t: 'for', person: 'p3', say: { t: 'rest', on: true } });
    join('Eva');
    const next = again();
    expect(next.asks()).toEqual(['p1', 'p2']);
    next.plug(PRO, PRO, PRO);
    next.press(0); next.press(1);
    expect(next.asks()).toEqual([]);
    next.press(2);
    expect(next.state().players).toHaveLength(5);
    expect(next.state().held.p3).toEqual([{ with: 'controller', screen: 's1', pad: 2, name: PRO }]);
  });
  test('everybody says it anew because somebody wants it, also with the ones that are known', () => {
    const { tv } = round([XBOX, PRO]);
    tv.say({ t: 'sort' });
    expect(tv.asks()).toEqual(['p1', 'p2']);
    tv.press(1);
    expect(tv.asks()).toEqual(['p2']);
    tv.press(0);
    expect(pads(tv)).toEqual([1, 0]);
  });
  test('it goes on over a restart of the server, and with what an older one has written down', () => {
    const { again, session } = round([PRO, PRO]), over = (change: (saved: ReturnType<Session['save']>) => void = () => undefined) => {
      const saved = JSON.parse(JSON.stringify(session.save())) as ReturnType<Session['save']>;
      change(saved);
      return Session.restore(saved, games, 0, Math.random, 1000, true, frames, all);
    };
    const old = evening(over((saved) => { for (const d of saved.devices!) { delete d.page; delete d.asks; } for (const m of saved.members) for (const h of m.held!) delete (h as { name?: string }).name; }));
    const c = old.connect();
    old.session.watch(c.link, 0, false, SECRET, undefined, undefined, page(5));
    expect(c.state().asks).toEqual(['p1', 'p2']);
    again();
    const now = evening(over()), d = now.connect();
    now.session.watch(d.link, 0, false, SECRET, undefined, undefined, page(2));
    expect(d.state().asks).toEqual(['p1', 'p2']);
  });
});

describe('controllers that are gone for a moment', () => {
  const PRO = 'Pro Controller', XBOX = 'Xbox';
  const at = (game = '', kinds: readonly string[] = [PRO, PRO, XBOX]) => {
    const e = evening(), tv = e.watch(), plug = (...names: (string | null)[]) => { const all = names.flatMap((name, pad) => (name === null ? [] : { name, pad })); tv.say({ t: 'pads', pads: all.map((p) => p.pad), names: all.map((p) => p.name) }); };
    plug(...kinds);
    kinds.forEach((_, pad) => tv.sit(pad));
    if (game) tv.say({ t: 'start', game });
    return { ...e, tv, plug, asks: () => tv.state().asks, held: () => tv.state().players.map((p) => (tv.state().held[p.id] ?? []).flatMap((h) => (h.with === 'controller' ? h.pad : []))[0]) };
  };

  for (const game of ['', 'mixed']) describe(game ? 'in a game' : 'in the lobby', () => {
    test('two of the same kind: the browser gives the first number to whichever is back first, so they are asked', () => {
      const { tv, plug, asks, held } = at(game);
      plug(null, null, XBOX);
      expect(asks()).toEqual([]);
      plug(PRO, null, XBOX);
      expect(asks()).toEqual(['p1', 'p2']);
      expect(held().map((pad) => pad! < 32)).toEqual([false, false, true]);
      // The first one is not there, it is that of the other one
      tv.say({ t: 'skip' });
      expect(asks()).toEqual(['p2']);
      tv.sit(0);
      expect(asks()).toEqual([]);
      plug(PRO, PRO, XBOX);
      tv.sit(1);
      expect(held()).toEqual([1, 0, 2]);
      expect(tv.state().players).toHaveLength(3);
    });
    test('both are back at once: whoever is asked says which one, and the last one needs no press', () => {
      const { tv, plug, asks, held } = at(game);
      plug(null, null, XBOX);
      plug(PRO, PRO, XBOX);
      expect(asks()).toEqual(['p1', 'p2']);
      tv.sit(1);
      expect(asks()).toEqual([]);
      expect(held()).toEqual([1, 0, 2]);
    });
    test('one of them, or different kinds: nobody notices, whatever number it has now', () => {
      const { plug, asks, held } = at(game);
      plug(null, PRO, XBOX);
      plug(PRO, PRO, XBOX);
      expect(held()).toEqual([0, 1, 2]);
      plug(null, PRO, null);
      plug(XBOX, PRO, null);
      plug(XBOX, PRO, PRO);
      expect(asks()).toEqual([]);
      expect(held()).toEqual([2, 1, 0]);
    });
    test('while only one of them is back and has theirs, nobody waits for the other one', () => {
      const { tv, plug, asks, held } = at(game);
      plug(null, null, XBOX);
      plug(PRO, null, XBOX);
      tv.sit(0);
      expect(asks()).toEqual([]);
      plug(PRO, PRO, XBOX);
      expect(held()).toEqual([0, 1, 2]);
    });
  });

  test('gone again before anybody has said whose it is: nobody is asked any more', () => {
    const { plug, asks } = at();
    plug(null, null, XBOX);
    plug(PRO, null, XBOX);
    plug(null, null, XBOX);
    expect(asks()).toEqual([]);
  });
  test('nobody of those who are gone holds it: then it is somebody new', () => {
    const { tv, plug, asks } = at();
    plug(null, null, XBOX);
    plug(PRO, null, XBOX);
    tv.say({ t: 'skip' });
    tv.say({ t: 'skip' });
    expect(asks()).toEqual([]);
    tv.sit(0);
    expect(tv.state().players).toHaveLength(4);
    // Theirs are still theirs
    plug(PRO, PRO, XBOX, PRO);
    tv.sit(1);
    expect(asks()).toEqual(['p1', 'p2']);
  });
  test('whoever sits out is not asked, but nobody gets theirs either', () => {
    const { tv, plug, asks, held } = at();
    tv.say({ t: 'for', person: 'p1', say: { t: 'rest', on: true } });
    plug(null, null, XBOX);
    plug(PRO, null, XBOX);
    expect(asks()).toEqual(['p2']);
    tv.sit(0);
    plug(PRO, PRO, XBOX);
    expect(held()).toEqual([1, 0, 2]);
  });
});

test('a round of an hour with real controllers only is being played, and one that was left alone is not', () => {
  const { watch, session, pass } = evening(), tv = watch();
  tv.sit(0); tv.sit(1);
  tv.say({ t: 'start', game: 'pads' });
  for (let i = 0; i < 6; i++) { pass(10 * 60_000); expect(session.playing).toBe(true); tv.say({ t: 'acted' }); }
  pass(19 * 60_000);
  expect(session.playing).toBe(true);
  pass(2 * 60_000);
  expect(session.playing).toBe(false);
});
