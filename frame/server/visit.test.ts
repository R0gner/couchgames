import { expect, test } from 'vitest';
import { result } from '../../sdk/examples';
import type { Game } from '../game';
import type { LobbyView, ServerMessage, VisitView } from '../protocol';
import { Session, type Link, type Member } from './session';

const toy: Game<{ over: boolean }> = {
  id: 'toy', asksIn: () => 'de', players: { min: 1, max: 8 },
  start: () => ({ over: false }), move: (s) => { s.over = true; }, tick: () => undefined, screen: () => 'tv', phone: (_, id) => id, result: (s) => (s.over ? {} : null),
};
const games = { toy: toy as Game, new: { ...toy, id: 'new' } as Game }, frames = ['new'];

function evening(session = new Session('ABCD', games, 0, Math.random, frames), start = 0) {
  let now = start;
  const connect = () => {
    const got: ServerMessage[] = [], link: Link = { send: (m) => { got.push(JSON.parse(m) as ServerMessage); } };
    const state = (): LobbyView => (got.filter((m) => m.t === 'state').pop() as { session: LobbyView }).session;
    return { got, link, state, visit: (): VisitView => state().visit! };
  };
  return {
    session, connect,
    pass: (ms: number) => { for (let t = 0; t < ms; t += 250) session.tick((now += 250)); },
    join: (name: string) => { const c = connect(); return { ...c, member: session.join(c.link, name, `token-${name}`, now) as Member }; },
    watch: (far = false) => { const c = connect(); session.watch(c.link, now, far); return c; },
    say: (m: Member, msg: Parameters<Session['message']>[1]) => session.message(m, msg, now),
    sleep: (link: Link) => session.disconnect(link, now),
  };
}

test('the host takes everybody into a game, and everybody only learns their own key', () => {
  const { join, watch, say } = evening(), tv = watch(), a = join('A'), b = join('B');
  say(b.member, { t: 'start', game: 'new' });
  expect(tv.state().visit).toBeNull();
  say(a.member, { t: 'start', game: 'new' });
  expect(tv.visit()).toMatchObject({ game: 'new', host: 'p1', people: ['p1', 'p2'], shared: 'de', mode: 'couch', seats: [], shown: true });
  expect(tv.state().game).toBeNull();
  expect(a.visit().seats[0]?.key).toMatch(/^[0-9a-f]{32}$/);
  expect(a.visit().seats[0]?.key).not.toBe(b.visit().seats[0]?.key);
  expect(JSON.stringify([tv.got, b.got])).not.toContain(a.visit().seats[0]?.key);
  // Nobody opens a second one on top, and the language stays
  const { id } = tv.visit();
  say(a.member, { t: 'start', game: 'toy' });
  say(a.member, { t: 'start', game: 'new' });
  say(a.member, { t: 'language', language: 'en' });
  expect(tv.visit()).toMatchObject({ id, shared: 'de' });
});

test('a revision goes up with every change of the group, and never without one', () => {
  const { join, watch, say, pass, sleep } = evening(), tv = watch(), a = join('A'), b = join('B');
  say(a.member, { t: 'start', game: 'new' });
  const first = tv.visit().revision;
  pass(3000);
  expect(tv.visit().revision).toBe(first);
  const late = join('C');
  expect(tv.visit()).toMatchObject({ revision: first + 1, people: ['p1', 'p2', 'p3'] });
  expect(late.visit().seats[0]?.key).toBeTruthy();
  sleep(b.link);
  pass(7000);
  expect(tv.visit().revision).toBe(first + 2);
  expect(tv.state().players[1]!.here).toBe(false);
});

test('whoever leaves alone is in the lobby, can come in again with the same key, and the last one ends it', () => {
  const { join, watch, say } = evening(), tv = watch(), a = join('A'), b = join('B');
  say(a.member, { t: 'start', game: 'new' });
  const { id } = tv.visit(), key = a.visit().seats[0]!.key;
  // The host of the evening leaves alone: the next one is it in the game
  say(a.member, { t: 'out', visit: id, everybody: false });
  expect(tv.visit()).toMatchObject({ host: 'p2', people: ['p2'] });
  expect(a.visit()).toMatchObject({ seats: [], shown: false });
  // From outside nobody ends it for the others
  say(a.member, { t: 'out', visit: id, everybody: true });
  expect(tv.visit().id).toBe(id);
  say(a.member, { t: 'in', visit: 'another' });
  expect(a.visit()).toMatchObject({ seats: [], shown: false });
  say(a.member, { t: 'in', visit: id });
  expect(a.visit()).toMatchObject({ seats: [{ person: 'p1', key, input: 'phone' }], shown: true, host: 'p1' });
  // Only the host may for everybody, anybody else goes alone
  say(b.member, { t: 'out', visit: id, everybody: true });
  expect(tv.visit().people).toEqual(['p1']);
  say(a.member, { t: 'out', visit: id, everybody: false });
  expect(tv.state().visit).toBeNull();
  say(a.member, { t: 'start', game: 'new' });
  expect(tv.visit().id).not.toBe(id);
});

test('the TV takes everybody along, a picture that somebody has for themselves does not', () => {
  const { session, join, watch, say } = evening(), tv = watch(), far = watch(true), a = join('A');
  say(a.member, { t: 'start', game: 'new' });
  const { id } = tv.visit();
  expect(far.visit()).toEqual(tv.visit());
  session.onScreen(far.link, { t: 'out', visit: id, everybody: true });
  session.onScreen(a.link, { t: 'out', visit: id, everybody: true });
  session.onScreen(tv.link, { t: 'out', visit: 'an older one', everybody: true });
  expect(tv.visit().id).toBe(id);
  session.onScreen(tv.link, { t: 'out', visit: id, everybody: true });
  expect(tv.state().visit).toBeNull();
});

test('it goes on after a restart, with a revision that no device has seen yet', () => {
  const { session, join, watch, say } = evening(), tv = watch(), a = join('A');
  join('B');
  say(a.member, { t: 'start', game: 'new' });
  const before = tv.visit(), key = a.visit().seats[0]!.key, saved = JSON.parse(JSON.stringify(session.save())) as ReturnType<Session['save']>;
  // Written down some seconds before the end: others were told more than is in the file
  for (let i = 0; i < 20; i++) say(a.member, { t: 'look', look: i % 2 ? 'owl' : 'frog' });
  const latest = tv.visit().revision;
  const again = Session.restore(saved, games, 90_000, Math.random, 5000, true, frames), next = evening(again, 90_000), screen = next.watch(), phone = next.connect();
  again.resume(phone.link, 'token-A', 90_000);
  expect(screen.visit()).toMatchObject({ id: before.id, people: before.people, host: 'p1' });
  expect(screen.visit().revision).toBeGreaterThan(latest);
  expect(phone.visit().seats[0]?.key).toBe(key);
  // The game is not played in a frame any more, or the file is from before there were visits
  expect(Session.restore(saved, games, 0, Math.random, 0, true, []).save().visit).toBeNull();
  const { visit: _, won: __, old: ___, ...older } = saved;
  expect(Session.restore(older, games, 0, Math.random, 0, true, frames).save()).toMatchObject({ visit: null, won: [], old: false });
  expect(() => Session.restore({ ...saved, visit: { ...saved.visit!, id: 'short' } }, games, 0, Math.random, 0, true, frames)).toThrow();
});

test('every match counts once, and only from the group', () => {
  const { session, connect, join, watch, say } = evening(), tv = watch(), a = join('A');
  say(a.member, { t: 'start', game: 'new' });
  const { id } = tv.visit(), good = result();
  session.result(connect().link, id, good);
  session.result(tv.link, 'another', good);
  session.result(tv.link, id, { ...good, winners: 'p1' });
  // Somebody who is not in the game any more
  const b = join('B');
  say(b.member, { t: 'out', visit: id, everybody: false });
  session.result(b.link, id, good);
  expect(session.save().won).toEqual([]);
  session.result(tv.link, id, good);
  session.result(a.link, id, good);
  expect(session.save().won).toEqual([{ game: 'new', match: good.match, winners: good.winners }]);
});

test('an evening in the old way has no frames, and a game that is still running there is not left behind', () => {
  const { session, join, watch, say } = evening(), tv = watch(), a = join('A');
  say(a.member, { t: 'start', game: 'toy' });
  say(a.member, { t: 'start', game: 'new' });
  expect(tv.state()).toMatchObject({ game: 'toy', visit: null });
  say(a.member, { t: 'move', move: 1 });
  say(a.member, { t: 'start', game: 'new' });
  expect(tv.state()).toMatchObject({ game: null, visit: { game: 'new' } });
  say(a.member, { t: 'out', visit: tv.visit().id, everybody: true });
  session.inTheOldWay();
  say(a.member, { t: 'start', game: 'new' });
  expect(tv.state()).toMatchObject({ game: 'new', visit: null, framed: [] });
});
