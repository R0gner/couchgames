/** Plays many rounds with the real rules. BALANCE=1 prints the table for docs/bluff.md. */
import { expect, test } from 'vitest';
import type { Context } from '../../frame/game';
import { FIGURES } from '../../frame/look';
import { bluff, only } from './rules';
import { TIME } from './shared';
import type { BluffQuestion } from './types';

const Q: BluffQuestion = { id: 'bluff-x', text: 'x ...', truth: 'Zebra', lies: ['Klavier', 'Orgel', 'Traktor'], fact: 'x.', source: '' };
const LIES = ['Apfel', 'Birne', 'Dattel', 'Erbse', 'Feige', 'Gurke', 'Hafer', 'Ingwer'], ROUNDS = 1000, FINDS = [0.3, 0.4, 0.5];

/** Everybody finds the truth that often, otherwise they believe any of the others */
function average(count: number, finds: number): number {
  let seed = 1234 + count, sum = 0;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const ctx: Context & { now: number } = {
    now: 1, random, host: 'P0', language: 'de', seen: new Set(), use: () => undefined,
    players: Array.from({ length: count }, (_, i) => ({ id: `P${i}`, name: `P${i}`, color: i, look: FIGURES[i]!, here: true })),
  };
  const settle = () => { bluff.tick(s, ctx); ctx.now += TIME.settle; bluff.tick(s, ctx); };
  const s = only([Q], ctx);
  for (let r = 0; r < ROUNDS; r++) {
    Object.assign(s, only([Q], ctx));
    ctx.players.forEach((p, i) => bluff.move(s, p.id, { t: 'lie', text: LIES[i] }, ctx));
    settle();
    for (const p of ctx.players) {
      const offered = bluff.phone(s, p.id, ctx).options, wrong = offered.filter((o) => o.text !== 'Zebra');
      bluff.move(s, p.id, { t: 'choose', id: (random() < finds ? offered.find((o) => o.text === 'Zebra')! : wrong[Math.floor(random() * wrong.length)]!).id }, ctx);
    }
    settle();
    for (const p of ctx.players) sum += s.points[p.id]!;
  }
  return sum / ROUNDS / count;
}

test('an ordinary table gets about half of the points, however many they are', () => {
  const rows = [2, 3, 4, 5, 6, 7, 8].map((n) => [n, ...FINDS.map((f) => Math.round(average(n, f)))]);
  if (process.env.BALANCE) process.stdout.write(rows.map((r) => `| ${r.join(' | ')} |`).join('\n'));
  for (const [n, few, usual, many] of rows as [number, number, number, number][]) {
    expect(usual, `${n} players`).toBeGreaterThanOrEqual(45);
    expect(usual, `${n} players`).toBeLessThanOrEqual(55);
    expect(few).toBeGreaterThanOrEqual(38);
    expect(many).toBeLessThanOrEqual(60);
  }
});
