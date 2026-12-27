/** A group of which some have everything on one page, from the lobby into a game and out of it (#33) */
import { expect, test } from 'vitest';
import type { Description } from '../../sdk/contract';
import type { Game } from '../game';
import type { LobbyView, ServerMessage } from '../protocol';
import { Session, type Link, type Member } from './session';

const toy: Game<object> = { id: 'toy', asksIn: () => 'de', players: { min: 1, max: 8 }, start: () => ({}), move: () => undefined, tick: () => undefined, screen: () => 'tv', phone: () => null, result: () => null };
const about: Description = { contract: 1, id: 'toy', name: { en: 'T', de: 'T' }, about: { en: 't', de: 't' }, icon: 'i.svg', players: { min: 1, max: 8 }, minutes: 5, modes: { couch: { inputs: ['phone'] }, own: { inputs: ['keyboard', 'touch'], perDevice: 1, mixed: true } } };
const make = () => new Session('ABCD', { toy: toy as Game }, 0, Math.random, ['toy'], [about]);

function evening(session = make()) {
  const connect = () => {
    const got: ServerMessage[] = [], link: Link = { send: (m) => { got.push(JSON.parse(m) as ServerMessage); } };
    return { link, state: (): LobbyView => (got.filter((m) => m.t === 'state').pop() as { session: LobbyView }).session };
  };
  return {
    session,
    join: (name: string, at?: string) => { const c = connect(), member = session.join(c.link, name, `token-${name}`, 0, undefined, 'de', undefined, at) as Member; return { ...c, member, say: (m: Parameters<Session['message']>[1]) => session.message(member, m, 0) }; },
    watch: (far = false, name?: string) => { const c = connect(); session.watch(c.link, 0, far, undefined, name); return { ...c, say: (m: Parameters<Session['message']>[1]) => session.onScreen(c.link, m) }; },
  };
}
const shows = (s: LobbyView) => { const v = s.visit!; return [v.shown, v.own, v.seats.map((x) => x.input).join()]; };

test('two on the couch, a laptop and a phone far away', () => {
  const { join, watch } = evening(), tv = watch(), ada = join('Ada'), ben = join('Ben'), cem = watch(true, 'Cem'), dora = join('Dora', 'away');
  expect(tv.state().players.map((p) => p.name)).toEqual(['Ada', 'Ben', 'Cem', 'Dora']);
  expect(tv.state()).toMatchObject({ screens: [{ far: false }, { far: true }], held: { p3: [{ with: 'keyboard', screen: 's2' }] }, phones: { p1: null, p4: 'away' } });
  ada.say({ t: 'start', game: 'toy' });
  expect([tv, ada, ben, cem, dora].map((d) => shows(d.state()))).toEqual([[true, false, ''], [true, false, 'phone'], [true, false, 'phone'], [true, true, 'keyboard'], [true, true, 'touch']]);
  expect(tv.state().visit!.mode).toBe('couch');
  // Whoever goes at their own laptop goes alone, and does not get the picture for all instead
  const { id } = tv.state().visit!;
  cem.say({ t: 'out', visit: id, everybody: false });
  expect(tv.state().visit!.people).toEqual(['p1', 'p2', 'p4']);
  expect(shows(cem.state())).toEqual([false, false, '']);
  cem.say({ t: 'in', visit: id });
  expect(shows(cem.state())).toEqual([true, true, 'keyboard']);
});

test('the laptop that has begun the round: its owner leaves alone', () => {
  const { join, watch } = evening(), pc = watch();
  pc.say({ t: 'sit', with: 'keyboard' });
  const ben = join('Ben', 'away');
  pc.say({ t: 'start', game: 'toy' });
  expect(shows(pc.state())).toEqual([true, true, 'keyboard']);
  pc.say({ t: 'out', visit: pc.state().visit!.id, everybody: false });
  expect(ben.state().visit!.people).toEqual(['p2']);
  expect(pc.state().visit!.shown).toBe(false);
});

test('only phones, and somebody far away with a laptop is not their screen', () => {
  const { session, join, watch } = evening(), ada = join('Ada');
  expect(session.lookedAt).toBe(false);
  const cem = watch(true);
  expect(ada.state().screens).toEqual([{ id: 's1', far: true }]);
  ada.say({ t: 'start', game: 'toy' });
  expect(shows(ada.state())).toEqual([true, true, 'touch']);
  // Nobody plays there, so it is a second picture
  expect(shows(cem.state())).toEqual([true, false, '']);
});

test('near or away can be changed until a game begins, and is kept over a restart', () => {
  const { session, join, watch } = evening(), tv = watch(), ada = join('Ada');
  ada.say({ t: 'away', on: true });
  expect(tv.state().phones).toEqual({ p1: 'away' });
  const again = evening(Session.restore(session.save(), { toy: toy as Game }, 0, Math.random, 0, true, ['toy'], [about]));
  expect(again.session.save().members[0]!.at).toBe('away');
  ada.say({ t: 'start', game: 'toy' });
  ada.say({ t: 'away', on: false });
  expect(tv.state().phones).toEqual({ p1: 'away' });
  expect(shows(ada.state())).toEqual([true, true, 'touch']);
});
