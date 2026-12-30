import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, test } from 'vitest';
import type { Game } from '../game';
import type { ServerMessage, SessionView } from '../protocol';
import { Keeper } from '../../server/keep';
import { Session, sessionsOf, type Link, type Member } from './session';

/** Counts what is tapped */
const toy: Game<{ taps: number[]; over: boolean }> = {
  id: 'toy', asksIn: () => 'de', players: { min: 1, max: 8 },
  start: (ctx) => { ctx.use('toy-1'); return { taps: [], over: false }; },
  move: (s, _, m) => { if (m === 'end') s.over = true; else s.taps.push(1); },
  tick: () => undefined,
  screen: (s) => s.taps.length, phone: (s) => s.taps.length,
  result: (s) => (s.over ? { p1: 70, p2: 30 } : null),
};
const games = { toy: toy as Game }, RULES = { toy: 'a' }, MINUTE = 60_000, START = 1_800_000_000_000;

let folder = '', logs: string[] = [], wall = START;
beforeEach(() => { folder = mkdtempSync(join(tmpdir(), 'couch-')); logs = []; wall = START; });
afterEach(() => { chmodSync(folder, 0o700); rmSync(folder, { recursive: true }); });
const file = () => join(folder, 'sessions.json');
const keeper = (rules: Record<string, string> = RULES, where = folder) => new Keeper(sessionsOf(games), where, rules, (s) => logs.push(s), () => wall);
const load = (rules?: Record<string, string>) => keeper(rules).load(wall, () => 0.5);
function connect() {
  const got: ServerMessage[] = [], link: Link = { send: (m) => { got.push(JSON.parse(m) as ServerMessage); } };
  return { got, link, state: () => got.filter((m) => m.t === 'state').pop() as { session: SessionView; view: unknown } };
}

/** Max and Ute have played once and are in the middle of the second game */
function evening(code = 'ABCD') {
  const session = new Session(code, games, wall, () => 0.5), tv = connect(), max = connect(), ute = connect();
  session.watch(tv.link, wall);
  const host = session.join(max.link, 'Max', `secret-max-${code}`, wall, 'owl') as Member, guest = session.join(ute.link, 'Ute', `secret-ute-${code}`, wall) as Member;
  const say = (m: Member, move: unknown) => session.message(m, { t: 'move', move }, wall);
  session.message(host, { t: 'start', game: 'toy', option: { length: 5 } }, wall);
  say(guest, 'end');
  session.message(host, { t: 'start', game: 'toy' }, wall);
  say(host, 'tap');
  say(guest, 'tap');
  return { session, host, guest, say, sessions: new Map([[code, session]]) };
}

test('everybody has their seat, their points and the game as it was', () => {
  const { sessions } = evening();
  keeper().save(sessions, true);
  wall += 5000;
  const session = load().get('ABCD')!, max = connect(), tv = connect();
  expect(session.resume(max.link, 'secret-ute-WXYZ', wall)).toBeNull();
  const m = session.resume(max.link, 'secret-max-ABCD', wall)!;
  session.watch(tv.link, wall);
  expect(max.state()).toMatchObject({ view: 2, session: { you: 'p1', host: 'p1', game: 'toy', over: false, played: 1, renewed: false, players: [{ name: 'Max', look: 'owl', points: 70 }, { name: 'Ute', points: 30 }] } });
  // Somebody new gets a new seat, and what the group has seen is still known
  expect((session.join(connect().link, 'Papa', 'x', wall) as Member).id).toBe('p3');
  session.message(m, { t: 'move', move: 'end' }, wall);
  session.message(m, { t: 'start', game: 'toy' }, wall);
  expect(session.save().play).toMatchObject({ seen: [['toy-1', expect.any(Number)]] });
  expect(tv.state().session.players[0]!.points).toBe(140);
});

test('with other rules the group chooses again, is told so, and keeps everything else', () => {
  const { sessions } = evening();
  for (const rules of [{ toy: 'b' }, {}] as Record<string, string>[]) {
    keeper().save(sessions, true);
    const session = load(rules).get('ABCD')!, max = connect(), m = session.resume(max.link, 'secret-max-ABCD', wall)!;
    expect(max.state()).toMatchObject({ view: null, session: { game: null, renewed: true, played: 1, players: [{ points: 70 }, { points: 30 }] } });
    session.message(m, { t: 'start', game: 'toy' }, wall);
    expect(max.state().session).toMatchObject({ game: 'toy', renewed: false });
  }
});

test('a file from before what is played was kept apart goes on as well', () => {
  const { sessions, session } = evening(), { play, ...rest } = session.save();
  keeper().save(sessions, true);
  writeFileSync(file(), JSON.stringify({ at: wall, rules: RULES, sessions: [{ ...rest, ...play }] }));
  const max = connect(), again = load().get('ABCD')!;
  again.resume(max.link, 'secret-max-ABCD', wall);
  expect(max.state()).toMatchObject({ view: 2, session: { game: 'toy', over: false, played: 1, players: [{ points: 70 }, { points: 30 }] } });
  expect(again.save().play).toEqual({ ...play, used: [] });
});

test('a game that was over is not missed', () => {
  const { sessions, guest, say } = evening();
  say(guest, 'end');
  keeper().save(sessions, true);
  const max = connect();
  load({ toy: 'b' }).get('ABCD')!.resume(max.link, 'secret-max-ABCD', wall);
  expect(max.state().session).toMatchObject({ game: null, renewed: false, players: [{ points: 140 }, { points: 60 }] });
});

test('nobody else may read the file, and nothing of it is logged', () => {
  const { sessions } = evening();
  writeFileSync(`${file()}.new`, 'left behind', { mode: 0o666 });
  keeper().save(sessions, true);
  expect(statSync(file()).mode & 0o777).toBe(0o600);
  expect(readdirSync(folder)).toEqual(['sessions.json']);
  load();
  const text = readFileSync(file(), 'utf8');
  writeFileSync(file(), text.slice(0, -20));
  load();
  writeFileSync(file(), `secret-max ${text}`);
  load();
  expect(logs).toHaveLength(3);
  expect(logs.join(' ')).not.toMatch(/secret|Max|Ute|ABCD/);
});

test('a broken or foreign file does not keep the server from starting', () => {
  const { session } = evening(), good = JSON.parse(JSON.stringify(session.save())) as Record<string, unknown>;
  const member = (good.members as object[])[0]!;
  const contents = ['', '{', 'null', '[]', '7', '{"sessions":{}}', '{"at":1,"rules":{},"sessions":7}', '\0\0\0'];
  for (const text of contents) { writeFileSync(file(), text); expect(load().size, text).toBe(0); }
  const wrong: unknown[] = [null, 7, {}, ...Object.keys(good).filter((k) => !['language'].includes(k)).map((k) => ({ ...good, [k]: null })),
    { ...good, code: '../x' }, { ...good, members: [member, member] }, { ...good, members: [{ ...member, color: 99 }] }, { ...good, members: [null] }, { ...good, members: [{ ...member, token: '' }] }, { ...good, nextId: 1 }];
  writeFileSync(file(), JSON.stringify({ at: wall, rules: RULES, sessions: [...wrong, good] }));
  expect(Array.from(load().keys())).toEqual(['ABCD']);
  // A state that the game cannot show
  for (const state of [null, 7, {}, { taps: 3 }]) {
    writeFileSync(file(), JSON.stringify({ at: wall, rules: RULES, sessions: [{ ...good, play: { ...(good.play as object), state } }] }));
    const s = load().get('ABCD')!, max = connect();
    expect(s.resume(max.link, 'secret-max-ABCD', wall)).not.toBeNull();
    expect(() => s.tick(wall + 250)).not.toThrow();
  }
  rmSync(file());
  mkdirSync(file());
  expect(load().size).toBe(0);
});

test('what is older than sessions live is gone, also from the disk', () => {
  const { sessions } = evening();
  keeper().save(sessions, true);
  wall += 44 * MINUTE;
  expect(load().size).toBe(1);
  // It was not connected in between, so the time counts from the first stop
  wall += 2 * MINUTE;
  expect(load().size).toBe(0);
  expect(readFileSync(file(), 'utf8')).not.toContain('Max');
});

test('it waits for those who were there, but not for ever', () => {
  const { sessions } = evening();
  keeper().save(sessions, true);
  const session = load().get('ABCD')!, max = connect();
  const here = () => max.state().session.players[1]!.here;
  session.resume(max.link, 'secret-max-ABCD', wall);
  const pass = (ms: number) => { for (let t = 0; t < ms; t += 250) session.tick((wall += 250)); };
  pass(19_000);
  expect(here()).toBe(true);
  pass(9000);
  expect(here()).toBe(false);
});

test('while it runs it is written down when something changes', () => {
  const k = keeper(), { sessions, session, host, say } = evening();
  k.save(sessions);
  const first = readFileSync(file(), 'utf8');
  wall += 5000;
  k.save(sessions);
  expect(readFileSync(file(), 'utf8')).toBe(first);
  say(host, 'tap');
  k.save(sessions);
  expect(readFileSync(file(), 'utf8')).not.toBe(first);
  wall += 2 * MINUTE;
  k.save(sessions);
  expect((JSON.parse(readFileSync(file(), 'utf8')) as { at: number }).at).toBe(wall);
  sessions.delete(session.code);
  k.save(sessions);
  expect(readFileSync(file(), 'utf8')).not.toContain('Max');
});

test('without a folder it says so once and keeps nothing', () => {
  const { sessions } = evening();
  const none = keeper(RULES, ''), missing = keeper(RULES, join(folder, 'missing'));
  for (const k of [none, missing]) {
    expect(k.load(wall, () => 0.5).size).toBe(0);
    for (let i = 0; i < 3; i++) k.save(sessions, true);
  }
  expect(logs).toHaveLength(2);
  expect(existsSync(join(folder, 'missing'))).toBe(false);
});
