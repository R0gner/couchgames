/** No message gives an answer away before its turn, whatever game is played. The tests of every game look closer. */
import { expect, test } from 'vitest';
import { Session, type Link, type Member } from '../frame/server/session';
import { games } from './index';

/** Whatever a phone could send. What a game does not understand it ignores. */
const VALUES: unknown[] = [450, 1955, 64, 'DE', 'Kuchen', '0123', { lat: 50, lon: 8 }, [[20, 20, 200, 30, 190, 210, 30, 200, 20, 20]]];
/** What all games with questions have in common. The sentence with the answer is different for every question, and long. */
interface Asking { phase: string; at: number; step?: number; questions?: { fact?: string; options?: readonly string[] }[]; /** Drawn from memory: how they look is the answer */ signs?: { svg: string }[] }
const REVEALED = ['show', 'reveal'];

test.each(Object.keys(games))('%s says no answer too early', (id) => {
  const early: string[] = [], game = games[id]!;
  let now = Date.UTC(2026, 11, 26), seed = 5, sent = 0, revealed = 0;
  const session = new Session('ABCD', games, now, () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; });
  const asking = (): Asking | null => (session as unknown as { play: { state: Asking | null } }).play.state;
  const link = (): Link => ({
    send: (m) => {
      sent++;
      const s = asking();
      // "show" begins with something else in some games: then the step says whether the answer is there
      const open = (n: number): boolean => !!s && (n < s.at || (n === s.at && REVEALED.includes(s.phase) && s.step !== 0));
      [...(s?.questions ?? []).map((q) => q.fact), ...(s?.signs ?? []).map((q) => q.svg)].forEach((answer, n) => {
        if (!answer || !m.includes(JSON.stringify(answer))) return;
        if (open(n)) revealed++; else early.push(answer);
      });
    },
  });
  session.watch(link(), now);
  const all = Array.from({ length: Math.max(3, game.players.min) }, (_, i) => session.join(link(), `N${i}`, `t${i}`, now) as Member);
  session.message(all[0]!, { t: 'start', game: id }, now);
  for (let round = 0; round < 60; round++) {
    // With one of its answers, if there are some to choose from: otherwise the game waits for ever
    const choice = asking()?.questions?.[asking()!.at]?.options ?? [];
    for (const m of all) for (const value of [...VALUES, ...choice.slice(0, 1)]) session.message(m, { t: 'move', move: { t: 'guess', value } }, now);
    for (const m of all) for (const move of [{ t: 'lie', text: 'Kuchen' }, { t: 'choose', id: 0 }, { t: 'choose', id: 1 }]) session.message(m, { t: 'move', move }, now);
    for (const m of all) for (const move of [{ t: 'paint', n: 1, seq: round + 1, from: 0, strokes: [{ c: 1, b: 1, p: [450, 64] }] }, { t: 'done' }, ...[1, 2, 3].map((nth) => ({ t: 'rate', n: 1, nth, value: 7 }))]) session.message(m, { t: 'move', move }, now);
    for (const t of ['skip', 'next']) session.message(all[0]!, { t: 'move', move: { t } }, now);
    for (let i = 0; i < 160; i++) session.tick((now += 250));
  }
  expect(sent).toBeGreaterThan(20);
  expect(early).toEqual([]);
  // Only worth something if the answers came at all
  if (asking()!.questions || asking()!.signs) expect(revealed).toBeGreaterThan(10);
});
