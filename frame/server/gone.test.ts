/** Somebody has closed the page long ago: the others play as if they were not there, and they can come in when they are back */
import { expect, test } from 'vitest';
import type { Description } from '../../sdk/contract';
import type { Game } from '../game';
import type { ClientMessage, LobbyView, ServerMessage } from '../protocol';
import { AWAY } from '../../lobby/company';
import { Session, type Link, type Member } from './session';

const toy: Game<object> = { id: 'toy', asksIn: () => 'de', players: { min: 1, max: 8 }, start: () => ({}), move: () => undefined, tick: () => undefined, screen: () => 'tv', phone: () => null, result: () => null };
const ARENA: Description = { contract: 1, id: 'toy', name: { en: 'T', de: 'T' }, about: { en: 't', de: 't' }, icon: 'i.svg', players: { min: 1, max: 8 }, minutes: 5, modes: { couch: { inputs: ['controller', 'keyboard'] }, own: { inputs: ['controller', 'keyboard', 'touch'], perDevice: 4 } } };

/** So many at the TV with their phones, and Anna far away */
function evening(near: number, perDevice = 4) {
  const session = new Session('ABCD', { toy: toy as Game }, 0, Math.random, ['toy'], [{ ...ARENA, modes: { ...ARENA.modes, own: { ...ARENA.modes.own!, perDevice } } }]);
  let now = 0;
  const connect = () => {
    const got: ServerMessage[] = [], link: Link = { send: (m) => { got.push(JSON.parse(m) as ServerMessage); } };
    return { link, state: (): LobbyView => (got.filter((m) => m.t === 'state').pop() as { session: LobbyView }).session };
  };
  const join = (name: string, at?: string) => {
    const c = connect(), member = session.join(c.link, name, `token-${name}`, now, undefined, 'de', undefined, at) as Member, say = (m: ClientMessage) => session.message(member, m, now);
    say({ t: 'choosing', on: false });
    return { ...c, member, say };
  };
  const tv = connect();
  session.watch(tv.link, 0);
  const people = Array.from({ length: near }, (_, i) => join(`N${i}`)), anna = join('Anna', AWAY);
  return {
    session, tv: { ...tv, say: (m: ClientMessage) => session.onScreen(tv.link, m, now) }, people, anna, connect,
    pass: (ms: number) => { for (let t = 0; t < ms; t += 250) session.tick((now += 250)); },
    leave: () => session.disconnect(anna.link, now),
    back: () => { const c = connect(); session.resume(c.link, 'token-Anna', now); return { ...c, say: (m: ClientMessage) => session.message(anna.member, m, now) }; },
  };
}

test('five at the TV, a sixth has left: after 20 seconds it is the TV again, and back again she can come in', () => {
  const { tv, people, anna, pass, leave, back } = evening(5), [host] = people;
  leave();
  pass(19_000);
  expect(tv.state().gone).toEqual([]);
  pass(1500);
  expect(tv.state().gone).toEqual([anna.member.id]);
  host!.say({ t: 'start', game: 'toy' });
  expect(tv.state().visit).toMatchObject({ mode: 'couch', shown: true, people: people.map((p) => p.member.id) });
  expect(people.every((p) => p.state().visit!.pad)).toBe(true);
  // Nobody is put into a running game without having said so
  const again = back();
  expect(again.state()).toMatchObject({ gone: [], visit: { people: people.map((p) => p.member.id), seats: [] } });
});

test('before the 20 seconds are over, or when she is back in time, everybody has their own device', () => {
  const { tv, people, pass, leave, back } = evening(5);
  leave();
  pass(30_000);
  back();
  expect(tv.state().gone).toEqual([]);
  people[0]!.say({ t: 'start', game: 'toy' });
  expect(tv.state().visit).toMatchObject({ mode: 'own', shown: false });
  expect(tv.state().visit!.people).toHaveLength(6);
});

test('back in a game that everybody has on their own device she comes in with one tap', () => {
  const { people, anna, pass, leave, back } = evening(2), [host] = people;
  leave();
  pass(21_000);
  host!.say({ t: 'mode', game: 'toy', mode: 'own' });
  host!.say({ t: 'start', game: 'toy' });
  const again = back();
  again.say({ t: 'in', visit: again.state().visit!.id });
  expect(again.state().visit).toMatchObject({ mode: 'own', shown: true, seats: [{ person: anna.member.id, input: 'touch' }] });
});

test('whoever leaves in the middle of a game keeps their place in it', () => {
  const { tv, people, pass, leave } = evening(2);
  people[0]!.say({ t: 'start', game: 'toy' });
  leave();
  pass(60_000);
  expect(tv.state().visit!.people).toHaveLength(3);
});

test('the host chooses the TV: phones are controllers there, and Anna has it on her own', () => {
  const { tv, people, anna } = evening(4), [host] = people;
  host!.say({ t: 'mode', game: 'toy', mode: 'tv' });
  expect(tv.state().modes).toEqual({ toy: 'tv' });
  host!.say({ t: 'start', game: 'toy' });
  const { visit } = tv.state();
  expect(visit).toMatchObject({ mode: 'own', shown: true });
  expect(visit!.seats.map((s) => [s.person, s.input, s.pad])).toEqual(people.map((p) => [p.member.id, 'controller', null]));
  expect(people.every((p) => p.state().visit!.pad && !p.state().visit!.shown)).toBe(true);
  expect(anna.state().visit).toMatchObject({ pad: false, shown: true, seats: [{ input: 'touch' }] });
});

test('seven at the TV and Anna fill the round, and everybody has their seat', () => {
  const { session, tv, people, anna, connect } = evening(7, 7), [host] = people;
  expect(session.join(connect().link, 'Late', 'token-Late', 0)).toBe('full');
  host!.say({ t: 'mode', game: 'toy', mode: 'tv' });
  host!.say({ t: 'start', game: 'toy' });
  expect(tv.state().visit!.seats.map((s) => [s.person, s.input, s.pad])).toEqual(people.map((p) => [p.member.id, 'controller', null]));
  expect(people.every((p) => p.state().visit!.pad)).toBe(true);
  expect(anna.state().visit).toMatchObject({ mode: 'own', shown: true, seats: [{ person: anna.member.id, input: 'touch' }] });
  expect(tv.state().visit!.people).toHaveLength(8);
});

test('five are too many for that, so the TV is without her', () => {
  const { tv, people, anna } = evening(5), [host] = people;
  host!.say({ t: 'mode', game: 'toy', mode: 'near' });
  host!.say({ t: 'start', game: 'toy' });
  expect(tv.state().visit).toMatchObject({ mode: 'couch', shown: true, people: people.map((p) => p.member.id) });
  expect(anna.state().visit).toMatchObject({ shown: false, seats: [] });
});

test('a controller that was unplugged when the game began comes in with any button', () => {
  const { tv, people, pass } = evening(1);
  tv.say({ t: 'sit', with: 'controller', pad: 0 });
  const ben = tv.state().players[2]!.id;
  tv.say({ t: 'pads', pads: [] });
  pass(21_000);
  expect(tv.state().gone).toContain(ben);
  people[0]!.say({ t: 'mode', game: 'toy', mode: 'near' });
  people[0]!.say({ t: 'start', game: 'toy' });
  expect(tv.state().visit!.people).not.toContain(ben);
  tv.say({ t: 'pads', pads: [0] });
  tv.say({ t: 'sit', with: 'controller', pad: 0 });
  expect(tv.state().visit!.people).toContain(ben);
  expect(tv.state().players).toHaveLength(3);
});
