/** What people point at in the lobby: the open game, wishes, whoever chooses. All of it goes on after a restart. */
import { expect, test } from 'vitest';
import type { Description } from '../../sdk/contract';
import type { Game } from '../game';
import type { LobbyView, ServerMessage } from '../protocol';
import { Session, type Link, type Member } from './session';

const toy: Game<object> = { id: 'toy', asksIn: () => 'de', players: { min: 1, max: 8 }, start: () => ({}), move: () => undefined, tick: () => undefined, screen: () => 'tv', phone: () => null, result: () => null };
const game = (id: string): Description => ({ contract: 1, id, name: { en: id, de: id }, about: { en: id, de: id }, icon: 'i.svg', players: { min: 1, max: 8 }, modes: { couch: { inputs: ['phone'] } }, minutes: 5 });
const games = { toy: toy as Game, two: { ...toy, id: 'two' } as Game }, frames = ['toy', 'two'], all = [...frames, 'link'].map(game);
type Said = Parameters<Session['message']>[1];

function evening(session = new Session('ABCD', games, 0, Math.random, frames, all), now = 0) {
  const connect = () => {
    const got: ServerMessage[] = [], link: Link = { send: (m) => { got.push(JSON.parse(m) as ServerMessage); } };
    return { link, state: (): LobbyView => (got.filter((m) => m.t === 'state').pop() as { session: LobbyView }).session };
  };
  return {
    session, connect,
    pass: (ms: number) => { for (let t = 0; t < ms; t += 250) session.tick((now += 250)); },
    join: (name: string) => { const c = connect(), member = session.join(c.link, name, `token-${name}`, now) as Member; return { ...c, member, say: (m: Said) => session.message(member, m, now) }; },
    watch: (far = false) => { const c = connect(); session.watch(c.link, now, far); return { ...c, say: (m: Said) => session.onScreen(c.link, m) }; },
    gone: (link: Link) => session.disconnect(link, now),
  };
}

test('the host looks at games and everybody sees it, others and unknown games do not count', () => {
  const { watch, join } = evening(), tv = watch(), a = join('A'), b = join('B');
  expect(tv.state()).toMatchObject({ focus: null, last: null, back: false, wishes: {}, screens: [{ id: 's1', far: false }], screen: 's1' });
  a.say({ t: 'focus', game: 'two' });
  b.say({ t: 'focus', game: 'toy' });
  a.say({ t: 'focus', game: 'constructor' });
  expect(tv.state().focus).toBe('two');
  // At the TV sits the host as well, somebody far away does not
  tv.say({ t: 'focus', game: 'link' });
  expect(b.state().focus).toBe('link');
  const far = watch(true);
  far.say({ t: 'focus', game: 'toy' });
  far.say({ t: 'start', game: 'toy' });
  far.say({ t: 'host', person: b.member.id });
  expect(far.state()).toMatchObject({ focus: 'link', visit: null, host: 'p1' });
  // This one has no page in a frame
  tv.say({ t: 'start', game: 'link' });
  expect(tv.state().visit).toBeNull();
  tv.say({ t: 'start', game: 'toy' });
  expect(a.state().visit).toMatchObject({ game: 'toy', host: 'p1' });
  // Nobody chooses while a game is there
  tv.say({ t: 'focus', game: 'two' });
  expect(tv.state().focus).toBe('toy');
});

test('everybody wishes for themselves, a wish is over once it is played or somebody goes', () => {
  const { watch, join } = evening(), tv = watch(), a = join('A'), b = join('B'), c = join('C');
  b.say({ t: 'wish', game: 'toy' });
  c.say({ t: 'wish', game: 'two' });
  a.say({ t: 'wish', game: 'nonsense' });
  expect(tv.state().wishes).toEqual({ p2: 'toy', p3: 'two' });
  a.say({ t: 'start', game: 'toy' });
  expect(tv.state().wishes).toEqual({ p3: 'two' });
  const { id } = tv.state().visit!;
  a.say({ t: 'out', visit: id, everybody: true });
  expect(tv.state()).toMatchObject({ visit: null, focus: 'toy', last: 'toy', back: true });
  b.say({ t: 'wish', game: 'link' });
  expect(tv.state().back).toBe(true);
  b.say({ t: 'wish', game: null });
  c.say({ t: 'leave' });
  expect(tv.state().wishes).toEqual({});
  a.say({ t: 'focus', game: 'two' });
  expect(tv.state()).toMatchObject({ last: 'toy', back: false });
});

test('all ways out of a game lead back to the same shelf', () => {
  const { watch, join } = evening(), tv = watch(), a = join('A');
  for (const out of [() => tv.say({ t: 'out', visit: tv.state().visit!.id, everybody: true }), () => a.say({ t: 'out', visit: tv.state().visit!.id, everybody: false })]) {
    a.say({ t: 'start', game: 'two' });
    expect(tv.state().back).toBe(false);
    out();
    expect(tv.state()).toMatchObject({ visit: null, last: 'two', back: true });
  }
});

test('the choosing is handed over, and comes back while that person is gone', () => {
  const { watch, join, gone, pass, session } = evening(), tv = watch(), a = join('A'), b = join('B'), c = join('C');
  b.say({ t: 'host', person: 'p2' });
  expect(tv.state().host).toBe('p1');
  a.say({ t: 'host', person: 'p2' });
  a.say({ t: 'focus', game: 'two' });
  expect(tv.state()).toMatchObject({ host: 'p2', focus: null });
  // In a game as well
  b.say({ t: 'start', game: 'toy' });
  expect(tv.state().visit!.host).toBe('p2');
  b.say({ t: 'out', visit: tv.state().visit!.id, everybody: true });
  gone(b.link);
  pass(10_000);
  expect(tv.state().host).toBe('p2');
  pass(11_000);
  expect(tv.state().host).toBe('p1');
  // Nobody can hand it to somebody who is not there
  tv.say({ t: 'host', person: 'p3' });
  tv.say({ t: 'host', person: 'p2' });
  tv.say({ t: 'host', person: 'nobody' });
  expect(tv.state().host).toBe('p3');
  c.say({ t: 'leave' });
  expect(session.host).toBe('p1');
});

test('a screen that is gone for a moment is still there', () => {
  const { watch, join, gone, pass } = evening(), tv = watch(), a = join('A');
  gone(tv.link);
  pass(10_000);
  expect(a.state().screens).toHaveLength(1);
  pass(11_000);
  expect(a.state().screens).toEqual([]);
  // Nobody else has a picture, so this one is for all
  watch(true);
  expect(a.state().screens).toEqual([{ id: 's2', far: false }]);
  watch(true);
  expect(a.state().screens[1]).toEqual({ id: 's3', far: true });
});

test('it goes on after a restart, without what does not exist any more, and also from an older file', () => {
  const { watch, join, session } = evening(), tv = watch(), a = join('A'), b = join('B');
  a.say({ t: 'start', game: 'two' });
  tv.say({ t: 'out', visit: tv.state().visit!.id, everybody: true });
  b.say({ t: 'wish', game: 'link' });
  a.say({ t: 'wish', game: 'toy' });
  a.say({ t: 'host', person: 'p2' });
  const saved = JSON.stringify(session.save());
  const next = (file: string, known = all) => { const s = Session.restore(JSON.parse(file) as ReturnType<Session['save']>, games, 5000, Math.random, 0, true, frames.filter((f) => known.some((d) => d.id === f)), known), e = evening(s, 5000), screen = e.watch(); s.resume(e.connect().link, 'token-B', 5000); return screen.state(); };
  expect(next(saved)).toMatchObject({ focus: 'two', last: 'two', back: true, wishes: { p1: 'toy', p2: 'link' }, host: 'p2', screens: [{ far: false }, { far: false }] });
  expect(next(saved, [game('toy')])).toMatchObject({ focus: null, last: null, back: false, wishes: { p1: 'toy' } });
  const { shelf, ...old } = JSON.parse(saved) as ReturnType<Session['save']>;
  expect(shelf).toBeTruthy();
  expect(next(JSON.stringify(old))).toMatchObject({ focus: null, last: null, back: false, wishes: {}, host: 'p1' });
  for (const broken of [1, { wishes: 'x', focus: {}, chooser: 5 }, { wishes: { p9: 'toy', p1: 3 } }]) expect(next(JSON.stringify({ ...old, shelf: broken }))).toMatchObject({ focus: null, wishes: {} });
});
