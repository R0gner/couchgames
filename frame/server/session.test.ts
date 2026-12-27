import { expect, test } from 'vitest';
import type { Game } from '../game';
import { MAX_PLAYERS, type ServerMessage, type SessionView } from '../protocol';
import { Session, type Link, type Member } from './session';

/** Ends as soon as somebody says so */
const toy: Game<{ over: boolean; ticks: number; option: unknown }> = {
  id: 'toy', asksIn: () => 'de', players: { min: 1, max: 8 },
  start: (_, option) => ({ over: false, ticks: 0, option }),
  move: (s) => { s.over = true; },
  tick: (s) => { s.ticks++; },
  screen: () => 'tv', phone: (_, id) => id,
  result: (s) => (s.over ? { p1: 5000, p2: 300 } : null),
};

function evening() {
  const session = new Session('ABCD', { toy: toy as Game }, 0, () => 0.5);
  let now = 0, tokens = 0;
  const pass = (ms: number) => { for (let t = 0; t < ms; t += 250) session.tick((now += 250)); };
  const connect = () => {
    const got: ServerMessage[] = [], link: Link = { send: (m) => { got.push(JSON.parse(m) as ServerMessage); } };
    const state = () => got.filter((m) => m.t === 'state').pop() as { session: SessionView; view: unknown };
    return { got, link, state };
  };
  const join = (name: string) => { const c = connect(), member = session.join(c.link, name, `token${++tokens}`, now) as Member; return { ...c, member }; };
  const leave = (link: Link) => session.disconnect(link, now);
  return { session, pass, connect, join, leave, say: (m: Member, msg: Parameters<Session['message']>[1]) => session.message(m, msg, now), now: () => now };
}

test('everybody gets a seat with a colour of their own, the first one is the host', () => {
  const { session, join } = evening();
  const all = Array.from({ length: MAX_PLAYERS }, (_, i) => join(`N${i}`));
  expect(new Set(session.members.map((m) => m.color)).size).toBe(MAX_PLAYERS);
  expect(session.host).toBe(all[0]!.member.id);
  expect(join('Zu viel').member).toBe('full');
});

test('two people with the same name are told apart, and a name is cleaned', () => {
  const { session, join } = evening();
  join('Max'); join('max'); join('  <b>Ute\u0000   Maria-Magdalena '); join('');
  expect(session.members.map((m) => m.name)).toEqual(['Max', 'max 2', 'bUte Maria-M', 'Gast']);
});

test('nobody has the figure of somebody else', () => {
  const { session, join, say, leave, pass, connect, now } = evening();
  const a = join('A'), b = join('B');
  expect(a.member.look).not.toBe(b.member.look);
  say(b.member, { t: 'look', look: a.member.look });
  expect(b.member.look).not.toBe(a.member.look);
  say(b.member, { t: 'look', look: 'nonsense' });
  say(b.member, { t: 'look', look: 'frog' });
  expect(b.state().session.players[1]!.look).toBe('frog');
  // The one from last time, unless it is taken
  const c = session.join(connect().link, 'C', 'c', now(), 'owl') as Member, d = session.join(connect().link, 'D', 'd', now(), 'owl') as Member;
  expect(c.look).toBe('owl');
  expect(new Set(session.members.map((m) => m.look)).size).toBe(4);
  expect(d.look).not.toBe('owl');
  leave(b.link);
  pass(10_000);
  expect(join('B').member.look).toBe('frog');
});

test('whoever comes back has the same seat, with the token or with the name', () => {
  const { session, join, leave, connect, pass, now } = evening();
  const a = join('Max'), b = join('Papa');
  leave(b.link);
  pass(600_000);
  const again = connect();
  expect(session.resume(again.link, 'token2', now())).toBe(b.member);
  expect(again.state().session.you).toBe(b.member.id);
  leave(again.link);
  // Another browser with the same name gets the seat, and a token of its own: the one before is no use any more
  pass(10_000);
  expect(join('papa').member).toBe(b.member);
  expect(b.member.token).not.toBe('token2');
  expect(session.resume(connect().link, 'token2', now())).toBeNull();
  expect(session.members).toHaveLength(2);
  // Opened somewhere else: the old page is told, and its end does not matter any more
  const other = connect();
  session.resume(other.link, 'token1', now());
  expect(a.got.pop()).toMatchObject({ t: 'error', code: 'elsewhere' });
  leave(a.link);
  expect(a.member.link).toBe(other.link);
  expect(session.resume(connect().link, 'nonsense', now())).toBeNull();
});

test('right after a phone has lost its line nobody else gets the seat with the name', () => {
  const { session, join, leave, connect, pass, now } = evening(), a = join('Max');
  join('Papa');
  leave(a.link);
  pass(5000);
  const other = join('Max');
  expect(other.member).not.toBe(a.member);
  expect(other.member.name).toBe('Max 2');
  expect(session.resume(connect().link, 'token1', now())).toBe(a.member);
});

test('while the host is gone the next one is it, and only the host may start', () => {
  const { session, join, leave, pass, say, connect, now } = evening();
  const a = join('A'), b = join('B');
  say(b.member, { t: 'start', game: 'toy' });
  expect(b.state().session.game).toBeNull();
  leave(a.link);
  pass(5000);
  expect(session.host).toBe('p1');
  pass(20_000);
  expect(session.host).toBe('p2');
  say(b.member, { t: 'start', game: 'constructor' });
  expect(b.state().session.game).toBeNull();
  say(b.member, { t: 'start', game: 'toy' });
  expect(b.state().session.game).toBe('toy');
  session.resume(connect().link, 'token1', now());
  expect(session.host).toBe('p1');
});

test('the points of the evening add up', () => {
  const { session, join, say, connect, now } = evening();
  const a = join('A'), b = join('B'), tv = connect();
  session.watch(tv.link, now());
  for (let i = 1; i <= 2; i++) {
    say(a.member, { t: 'start', game: 'toy' });
    expect(tv.state()).toMatchObject({ view: 'tv', session: { over: false, you: null } });
    say(b.member, { t: 'move', move: 1 });
    expect(tv.state().session).toMatchObject({ over: true, played: i, players: [{ points: 5000 * i }, { points: 300 * i }] });
  }
  say(a.member, { t: 'lobby' });
  expect(tv.state().session.game).toBeNull();
  expect(tv.state().session.players).toHaveLength(2);
});

test('what the host has chosen is kept for playing again', () => {
  const { session, join, say } = evening();
  const a = join('A'), option = () => (session as unknown as { play: { state: { option: unknown } } }).play.state.option;
  say(a.member, { t: 'start', game: 'toy', option: 20 });
  expect(option()).toBe(20);
  say(a.member, { t: 'move', move: 1 });
  say(a.member, { t: 'start', game: 'toy' });
  expect(option()).toBe(20);
});

test('the game stands still while all phones are gone, and nothing is sent twice', () => {
  const { session, join, leave, pass, say } = evening();
  const a = join('A');
  say(a.member, { t: 'start', game: 'toy' });
  const before = a.got.length;
  pass(5000);
  expect(a.got.length).toBe(before);
  leave(a.link);
  pass(10_000);
  const ticks = (session as unknown as { play: { state: { ticks: number } } }).play.state.ticks;
  pass(60_000);
  expect((session as unknown as { play: { state: { ticks: number } } }).play.state.ticks).toBe(ticks);
});

test('it counts as playing only while somebody does something, and ends when all have left', () => {
  const { session, join, leave, pass, connect, now } = evening();
  const tv = connect();
  session.watch(tv.link, now());
  expect(session.playing).toBe(false);
  const a = join('A');
  expect(session.playing).toBe(true);
  pass(21 * 60_000);
  expect(session.playing).toBe(false);
  leave(a.link); leave(tv.link);
  pass(44 * 60_000);
  expect(session.dead).toBe(false);
  pass(2 * 60_000);
  expect(session.dead).toBe(true);
});

test('the first person brings the language of the group, the host or a TV changes it', () => {
  const { session, join, say, connect, now } = evening();
  const tv = connect(), a = connect(), nobody = connect();
  session.watch(tv.link, now());
  const language = () => tv.state().session.language;
  const host = session.join(a.link, '', 'a', now(), undefined, 'en') as Member;
  expect(language()).toBe('en');
  expect(host.name).toBe('Guest');
  // Whoever comes later only reads it, and only the lobby knows which games still ask in German
  const b = join('B');
  session.join(connect().link, 'C', 'c', now(), undefined, 'de');
  say(b.member, { t: 'language', language: 'de' });
  session.onScreen(nobody.link, { t: 'language', language: 'de' as 'de' });
  session.onScreen(tv.link, { t: 'language', language: 'xx' as 'de' });
  expect(language()).toBe('en');
  expect(tv.state().session.otherwise).toEqual(['toy']);
  session.onScreen(tv.link, { t: 'language', language: 'de' as 'de' });
  expect(language()).toBe('de');
  expect(tv.state().session.otherwise).toEqual([]);
  say(host, { t: 'language', language: 'en' });
  expect(language()).toBe('en');
});

test('a game keeps the language that it was started in, until everybody is in the lobby again', () => {
  const { join, say } = evening();
  const a = join('A'), language = () => a.state().session.language;
  say(a.member, { t: 'start', game: 'toy' });
  say(a.member, { t: 'language', language: 'en' });
  say(a.member, { t: 'move', move: 1 });
  expect(language()).toBe('de');
  say(a.member, { t: 'lobby' });
  say(a.member, { t: 'language', language: 'en' });
  expect(language()).toBe('en');
});

test('the language goes on after a restart, and a file from before there were languages is German', () => {
  const { session, join, say, now } = evening();
  say(join('A').member, { t: 'language', language: 'en' });
  const saved = JSON.parse(JSON.stringify(session.save()));
  const again = (file: typeof saved) => Session.restore(file, { toy: toy as Game }, now(), () => 0.5, 0, true).save().language;
  expect(again(saved)).toBe('en');
  delete saved.language;
  expect(again(saved)).toBe('de');
});
