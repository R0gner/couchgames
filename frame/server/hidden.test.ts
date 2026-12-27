/** A phone that nobody looks at: a game with controllers hears of it at once, a quiz does not */
import { expect, test } from 'vitest';
import type { Description } from '../../sdk/contract';
import type { Game } from '../game';
import type { ClientMessage, LobbyView, ServerMessage } from '../protocol';
import { REST, write } from '../remote';
import { Session, type Link, type Member } from './session';

const toy: Game<object> = { id: 'toy', asksIn: () => 'de', players: { min: 1, max: 8 }, start: () => ({}), move: () => undefined, tick: () => undefined, screen: () => 'tv', phone: () => null, result: () => null };
const about = (inputs: ('controller' | 'phone')[]): Description => ({ contract: 1, id: 'toy', name: { en: 'T', de: 'T' }, about: { en: 't', de: 't' }, icon: 'i.svg', players: { min: 1, max: 8 }, minutes: 5, modes: { couch: { inputs } } });

function evening(input: 'controller' | 'phone') {
  const session = new Session('ABCD', { toy: toy as Game }, 0, Math.random, ['toy'], [about([input])]);
  let now = 0;
  const connect = () => {
    const got: ServerMessage[] = [], link: Link = { send: (m) => { got.push(JSON.parse(m) as ServerMessage); } };
    return { link, state: (): LobbyView => (got.filter((m) => m.t === 'state').pop() as { session: LobbyView }).session };
  };
  const tv = connect(), phone = connect();
  session.watch(tv.link, 0);
  const member = session.join(phone.link, 'Ada', 'token-Ada', 0) as Member, say = (m: ClientMessage) => session.message(member, m, now);
  say({ t: 'choosing', on: false });
  say({ t: 'start', game: 'toy' });
  return { session, member, phone, say, connect, here: () => tv.state().players[0]!.here, revision: () => tv.state().visit!.revision, pass: (ms: number) => { for (let t = 0; t < ms; t += 250) session.tick((now += 250)); }, get now() { return now; } };
}

test('the game knows within two seconds that nobody looks at a controller, and at once that somebody does again', () => {
  const { say, here, pass, revision } = evening('controller'), before = revision();
  say({ t: 'hidden', on: true });
  pass(1250);
  expect(here()).toBe(true);
  // Said twice it does not begin anew
  say({ t: 'hidden', on: true });
  pass(500);
  expect(here()).toBe(false);
  expect(revision()).toBe(before + 1);
  say({ t: 'hidden', on: false });
  expect(here()).toBe(true);
  expect(revision()).toBe(before + 2);
});

test('a message on top that is over at once is nothing', () => {
  const { say, here, pass, revision } = evening('controller'), before = revision();
  say({ t: 'hidden', on: true });
  pass(1000);
  say({ t: 'hidden', on: false });
  pass(5000);
  expect(here()).toBe(true);
  expect(revision()).toBe(before);
});

test('it stays so when the connection dies, and coming back or a pressed button is somebody who looks', () => {
  const e = evening('controller'), { session, member, say, here, pass } = e;
  say({ t: 'hidden', on: true });
  session.disconnect(e.phone.link, e.now);
  pass(1750);
  expect(here()).toBe(false);
  session.resume(e.connect().link, 'token-Ada', e.now);
  expect(here()).toBe(true);
  say({ t: 'hidden', on: true });
  pass(2000);
  expect(here()).toBe(false);
  // What is said while nothing is pressed says nothing
  session.relay(member, { t: 'pad', pad: write(1, REST) });
  expect(here()).toBe(false);
  session.relay(member, { t: 'pad', pad: write(2, { ...REST, buttons: 1 }) });
  expect(here()).toBe(true);
});

test('a phone with questions may be put away for a moment', () => {
  const e = evening('phone');
  e.say({ t: 'hidden', on: true });
  e.pass(60_000);
  expect(e.here()).toBe(true);
  e.session.disconnect(e.phone.link, e.now);
  e.pass(5000);
  expect(e.here()).toBe(true);
  e.pass(1500);
  expect(e.here()).toBe(false);
});
