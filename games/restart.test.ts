/** A game that the server was restarted in goes on as if nothing had happened, whatever game it is and wherever it was. */
import { expect, test } from 'vitest';
import type { Link, Member } from '../frame/server/session';
import { Session, type SavedSession } from '../frame/server/session';
import { games } from './index';

const NAMES = ['Max', 'Ute', 'Papa'], SCREEN = '5'.repeat(32);
const OPTION = { length: 10, rounds: 3, limit: 90, show: 'presenter' };
const VALUES: unknown[] = [450, 1955, 64, 'DE', 'Kuchen', { lat: 50, lon: 8 }];

/** Three phones and a TV play, and everything they are shown is written down. restarts: after which steps the server is gone for ten minutes. */
function play(id: string, restarts: readonly number[], steps = 6000) {
  let now = Date.UTC(2026, 11, 26), seed = 5;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  let session = new Session('ABCD', games, now, random);
  const last = new Map<string, string>(), links = new Map<string, Link>(), shown: string[] = [], phases = new Set<string>();
  const link = (name: string): Link => {
    const l: Link = { send: (m) => { if (links.get(name) === l && m.startsWith('{"t":"state"')) last.set(name, m); } };
    links.set(name, l);
    return l;
  };
  let members: Member[] = NAMES.map((n) => session.join(link(n), n, `token-${n}`, now) as Member);
  session.watch(link('tv'), now, false, SCREEN);
  session.message(members[0]!, { t: 'start', game: id, option: OPTION }, now);
  const say = (i: number, move: unknown) => session.message(members[i]!, { t: 'move', move }, now);
  for (let step = 0; step < steps; step++) {
    // Papa is slow and Ute does nothing at all sometimes, so that the time is over now and then
    const who = [step % 7 === 0 ? 0 : -1, step % 90 === 50 ? 1 : -1, step % 40 === 30 ? 2 : -1].filter((i) => i >= 0);
    for (const i of who) {
      for (const value of VALUES) say(i, { t: i === 2 ? 'draft' : 'guess', value });
      say(i, { t: 'lie', text: `Kuchen ${i}` });
      for (const id of [0, 1, 2]) say(i, { t: 'choose', id });
      for (const n of [1, 2, 3]) for (const nth of [1, 2, 3]) say(i, { t: 'rate', n, nth, value: 3 + i });
      for (const n of [1, 2, 3]) say(i, { t: 'paint', n, seq: step + 1, from: 0, strokes: [{ c: i, b: 1, p: [450, 64, 10 * i, step % 900] }] });
      if (step % 3 === 0) say(i, { t: 'done' });
    }
    if (restarts.includes(step)) {
      const saved = JSON.parse(JSON.stringify(session.save())) as SavedSession, before = new Map(last);
      now += 600_000;
      session = Session.restore(saved, games, now, random, 600_000, true);
      last.clear();
      session.watch(link('tv'), now, false, SCREEN);
      members = NAMES.map((n) => session.resume(link(n), `token-${n}`, now)!);
      expect(last).toEqual(before);
    }
    session.tick((now += 250));
    phases.add((JSON.parse(last.get('tv')!) as { view: { phase: string } }).view.phase);
    shown.push(['tv', ...NAMES].map((n) => last.get(n)).join('\n'));
  }
  return { shown, phases, session };
}

test.each(Object.keys(games))('%s goes on where it was', (id) => {
  const without = play(id, []);
  // Every phase has to be interrupted once at least, so this is often and nowhere in particular
  const restarts = Array.from({ length: 250 }, (_, i) => 5 + i * 23), interrupted = new Set(restarts.map((s) => (JSON.parse(without.shown[s]!.split('\n')[0]!) as { view: { phase: string } }).view.phase));
  expect(without.phases.size).toBeGreaterThanOrEqual(4);
  expect(interrupted).toEqual(without.phases);
  const again = play(id, restarts);
  expect(again.shown.findIndex((s, i) => s !== without.shown[i])).toBe(-1);
  expect(again.session.members.map((m) => m.points)).toEqual(without.session.members.map((m) => m.points));
});

test.each(Object.keys(games))('%s: a time limit has not gone on while the server was away', (id) => {
  let now = 1e12;
  const random = () => 0.4, got = new Map<string, string>(), link = (name: string): Link => ({ send: (m) => { if (m.startsWith('{"t":"state"')) got.set(name, m); } });
  let session = new Session('ABCD', games, now, random);
  const all = NAMES.map((n) => session.join(link(n), n, n, now) as Member);
  session.message(all[0]!, { t: 'start', game: id, option: OPTION }, now);
  session.message(all[0]!, { t: 'move', move: { t: 'next' } }, now);
  const pass = (ms: number) => { for (let t = 0; t < ms; t += 250) session.tick((now += 250)); };
  const left = () => (JSON.parse(got.get('Max')!) as { view: { left: number } }).view.left;
  // Until the limit runs, some questions show something first
  for (let i = 0; i < 200 && left() === null; i++) pass(250);
  pass(30_000);
  const before = left();
  expect(before).toBeGreaterThan(0);
  const saved = JSON.parse(JSON.stringify(session.save())) as SavedSession;
  now += 40 * 60_000;
  session = Session.restore(saved, games, now, random, 40 * 60_000, true);
  // One phone is quicker than the others: nobody loses time by loading the page again
  pass(4000);
  session.resume(link('Max'), 'Max', now);
  pass(8000);
  expect(left()).toBe(before);
  session.resume(link('Ute'), 'Ute', now);
  session.resume(link('Papa'), 'Papa', now);
  pass(2000);
  expect(left()).toBe(before - 2);
});
