/** Who is still choosing their figure on the phone that will be their controller, and when the game is told */
import { expect, test } from 'vitest';
import type { Description } from '../../sdk/contract';
import type { Game } from '../game';
import type { LobbyView, ServerMessage } from '../protocol';
import { Session, type Link, type Member } from './session';

const toy: Game<object> = { id: 'toy', asksIn: () => 'de', players: { min: 1, max: 8 }, start: () => ({}), move: () => undefined, tick: () => undefined, screen: () => 'tv', phone: () => null, result: () => null };
const about = (inputs: ('controller' | 'phone')[]): Description => ({ contract: 1, id: 'toy', name: { en: 'T', de: 'T' }, about: { en: 't', de: 't' }, icon: 'i.svg', players: { min: 1, max: 8 }, minutes: 5, modes: { couch: { inputs } } });

function evening(inputs: ('controller' | 'phone')[]) {
  const session = new Session('ABCD', { toy: toy as Game }, 0, Math.random, ['toy'], [about(inputs)]);
  const connect = () => {
    const got: ServerMessage[] = [], link: Link = { send: (m) => { got.push(JSON.parse(m) as ServerMessage); } };
    return { link, state: (): LobbyView => (got.filter((m) => m.t === 'state').pop() as { session: LobbyView }).session };
  };
  const tv = connect();
  session.watch(tv.link, 0);
  return { session, tv: { ...tv, say: (m: Parameters<Session['message']>[1]) => session.onScreen(tv.link, m) }, join: (name: string) => { const c = connect(), member = session.join(c.link, name, `token-${name}`, 0) as Member; return { ...c, member, say: (m: Parameters<Session['message']>[1]) => session.message(member, m, 0) }; } };
}
const told = (s: LobbyView) => s.visit!.choosing;

test('whoever comes late is choosing from the first message on, and one new revision says that they are done', () => {
  const { tv, join } = evening(['controller']), ada = join('Ada');
  ada.say({ t: 'choosing', on: false });
  ada.say({ t: 'start', game: 'toy' });
  expect(told(tv.state())).toEqual([]);
  const ben = join('Ben'), { revision } = tv.state().visit!;
  expect(tv.state().visit).toMatchObject({ people: ['p1', 'p2'], choosing: ['p2'] });
  ben.say({ t: 'look', look: tv.state().players[1]!.look === 'owl' ? 'bear' : 'owl' });
  expect(tv.state().visit).toMatchObject({ choosing: [], revision: revision + 1 });
  // The phone says it as well, and nothing is new
  ben.say({ t: 'choosing', on: false });
  expect(tv.state().visit!.revision).toBe(revision + 1);
});

test('the host begins while somebody is still choosing, and a phone that sends something is done', () => {
  const { session, tv, join } = evening(['controller']), ada = join('Ada'), ben = join('Ben');
  ada.say({ t: 'choosing', on: false });
  ada.say({ t: 'start', game: 'toy' });
  expect(told(tv.state())).toEqual(['p2']);
  session.relay(ben.member, { t: 'wire', wire: '' });
  expect(told(tv.state())).toEqual([]);
});

test('a real controller can play whatever the phone shows, and a page of the game comes instead of the figures', () => {
  const real = evening(['controller']);
  real.tv.say({ t: 'sit', with: 'controller', pad: 0 });
  const { state } = real.tv, who = real.session.join({ send: () => undefined }, 'Ada', 'token-Ada', 0, undefined, 'de', 'p1') as Member;
  real.session.message(who, { t: 'choosing', on: true }, 0);
  real.session.message(who, { t: 'start', game: 'toy' }, 0);
  expect(state().visit).toMatchObject({ people: ['p1'], choosing: [] });

  const phones = evening(['phone']), ben = phones.join('Ben');
  ben.say({ t: 'start', game: 'toy' });
  expect(phones.tv.state()).toMatchObject({ choosing: ['p1'], visit: { people: ['p1'], choosing: [] } });
});
