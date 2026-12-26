/** What people say about themselves when they join stays on the server, whatever game is played. */
import { expect, test } from 'vitest';
import { Session, type Link, type Member } from '../frame/server/session';
import { games } from './index';

/** Whatever a phone could send. What a game does not understand it ignores. */
const VALUES: unknown[] = [450, 1955, 64, 'DE', 'Kuchen', { lat: 50, lon: 8 }];

test.each(Object.keys(games))('%s never sends the year of birth of anybody', (id) => {
  const born = [1901, 1902, 1903], sent: string[] = [], game = games[id]!;
  let now = Date.UTC(2026, 11, 26), seed = 5;
  const session = new Session('ABCD', games, now, () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; });
  const link = (): Link => ({ send: (m) => { sent.push(m); } });
  session.watch(link(), now);
  const all = Array.from({ length: Math.max(3, game.players.min) }, (_, i) => session.join(link(), `N${i}`, `t${i}`, now, undefined, born[i % 3]) as Member);
  expect(all.map((m) => m.born).slice(0, 3)).toEqual(born);
  session.message(all[0]!, { t: 'start', game: id }, now);
  for (let round = 0; round < 60; round++) {
    for (const m of all) for (const value of VALUES) session.message(m, { t: 'move', move: { t: 'guess', value } }, now);
    for (const m of all) for (const move of [{ t: 'lie', text: 'Kuchen' }, { t: 'choose', id: 0 }, { t: 'choose', id: 1 }]) session.message(m, { t: 'move', move }, now);
    for (const m of all) for (const move of [{ t: 'paint', n: 1, seq: round + 1, from: 0, strokes: [{ c: 1, b: 1, p: [450, 64] }] }, { t: 'done' }, ...[1, 2, 3].map((nth) => ({ t: 'rate', n: 1, nth, value: 7 }))]) session.message(m, { t: 'move', move }, now);
    for (const t of ['skip', 'next']) session.message(all[0]!, { t: 'move', move: { t } }, now);
    for (let i = 0; i < 160; i++) session.tick((now += 250));
  }
  expect(sent.length).toBeGreaterThan(20);
  const keys = new Set<string>(), values = new Set<string>();
  const look = (v: unknown): void => {
    if (typeof v === 'number' || typeof v === 'string') values.add(String(v));
    if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { keys.add(k); look(x); }
  };
  for (const m of sent) look(JSON.parse(m));
  expect([...keys].filter((k) => /born|birth/i.test(k))).toEqual([]);
  // The answer to a question may be one of them by chance, but not all three
  expect(born.every((b) => values.has(String(b)))).toBe(false);
});
