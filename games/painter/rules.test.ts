import { expect, test } from 'vitest';
import type { Context, PlayerInfo } from '../../frame/game';
import { FIGURES } from '../../frame/look';
import { MOST_POINTS, MOST_STROKES, PAPER, SEND_POINTS, checkStrokes, patch, pathOf, pointsOf, strokeOf, type Picture } from './picture';
import { average, award, type Ratings } from './points';
import { content } from './questions/index';
import { THINGS } from './questions/things';
import { choose, painterGame as game, type State } from './rules';
import { ROUNDS, TIME, USUAL } from './shared';

function table(names: string[], option?: unknown) {
  let seed = 7;
  const seen = new Set<string>();
  const players: PlayerInfo[] = names.map((name, color) => ({ id: name, name, color, look: FIGURES[color]!, here: true }));
  const ctx: Context & { now: number } = {
    language: 'de',
    now: 1e12, random: () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, players, host: names[0]!, seen, use: (id) => { seen.add(id); },
  };
  const s = game.start(ctx, option);
  const wait = (ms: number) => { for (let t = 0; t < ms; t += 250) { ctx.now += 250; game.tick(s, ctx); } };
  const move = (who: string, m: unknown) => game.move(s, who, m, ctx);
  const line = (n: number): Picture => [{ c: n % 8, b: 0, p: [n, 0, n, 900] }];
  const paint = (who: string, strokes: unknown = line(names.indexOf(who) + 1), from = 0, seq = 1) => move(who, { t: 'paint', n: s.at + 1, seq, from, strokes });
  const rate = (who: string, value: unknown, nth = s.picture + 1) => move(who, { t: 'rate', n: s.at + 1, nth, value });
  const begin = () => { move(names[0]!, { t: 'next' }); };
  const all = () => { names.forEach((n) => { paint(n); move(n, { t: 'done' }); }); wait(TIME.settle + 500); };
  return { ctx, s, players, wait, move, paint, rate, begin, all, line, seen, phone: (who: string) => game.phone(s, who, ctx), screen: () => game.screen(s, ctx) };
}

test('a whole game: paint, rate, wall, points', () => {
  const t = table(['A', 'B', 'C'], 3);
  t.begin();
  for (let round = 1; round <= 3; round++) {
    expect(t.s.phase).toBe('paint');
    expect(t.screen().thing).toBe(t.phone('B').thing);
    t.all();
    for (let i = 1; i <= 3; i++) {
      expect(t.s.phase).toBe('rate');
      expect(t.screen().nth).toBe(i);
      const whose = t.s.order[t.s.picture]!;
      for (const who of ['A', 'B', 'C']) t.rate(who, whose === 'A' ? 9 : 4);
      t.wait(TIME.change + 500);
    }
    expect(t.s.phase).toBe('show');
    expect(t.phone('A').result).toBe(null);
    t.wait(TIME.before + 3 * TIME.each + 250);
    expect(t.screen().wall[0]).toMatchObject({ id: 'A', average: 9 });
    expect(t.phone('A').result).toMatchObject({ place: 1, of: 3 });
    expect(t.phone('B').next).toBe(false);
    if (round === 1) t.wait(TIME.wall); else t.move('A', { t: 'next' });
  }
  expect(t.s.phase).toBe('end');
  const r = game.result(t.s)!;
  expect(r.A).toBeGreaterThan(r.B!);
  expect(Math.max(...Object.values(r))).toBeLessThanOrEqual(300);
  expect(JSON.parse(JSON.stringify(t.s))).toEqual(t.s);
  expect(t.seen.size).toBe(3);
});

test('nobody is told whose a picture is before the wall, only the painter after their own tap', () => {
  const t = table(['A', 'B', 'C', 'D']);
  t.begin();
  t.all();
  for (let i = 0; i < 4; i++) {
    const whose = t.s.order[t.s.picture]!, others = ['A', 'B', 'C', 'D'].filter((n) => n !== whose);
    // The host has two extra buttons, apart from that every phone shows the same
    const plain = (who: string) => JSON.stringify({ ...t.phone(who), skip: false, next: false, total: 0, rank: 0 });
    for (const who of others) expect(plain(who)).toBe(plain(whose));
    /** What everybody would be told if the picture were somebody else's */
    const swapped = (view: () => unknown) => {
      const before = JSON.stringify(view()), s = t.s, at = s.picture, other = others[0]!;
      const order = s.order, pictures = s.pictures, ratings = s.ratings;
      s.order = order.map((id, k) => (k === at ? other : id === other ? whose : id));
      s.pictures = { ...pictures, [other]: pictures[whose]!, [whose]: pictures[other]! };
      s.ratings = { ...ratings, [other]: ratings[whose]!, [whose]: ratings[other]! };
      expect(JSON.stringify(view())).toBe(before);
      Object.assign(s, { order, pictures, ratings });
    };
    swapped(t.screen);
    for (const who of others.slice(1)) swapped(() => t.phone(who));
    t.rate(whose, 10);
    expect(t.phone(whose).own).toBe(true);
    swapped(t.screen);
    for (const who of others) { t.rate(who, 5); expect(t.phone(who).own).toBe(false); }
    swapped(t.screen);
    for (const who of others.slice(1)) swapped(() => t.phone(who));
    expect(t.screen().wall).toEqual([]);
    t.wait(TIME.change + 500);
  }
  // Their own ten has not counted
  expect(t.screen().wall.every((h) => h.average === 5)).toBe(true);
});

test('a rating can be changed until everybody is done, and a late tap does not hit the next picture', () => {
  const t = table(['A', 'B', 'C']);
  t.begin();
  t.all();
  t.rate('A', 3);
  t.rate('A', 8);
  t.rate('B', 5);
  for (const bad of [0, 11, 2.5, '7', null, NaN]) t.rate('C', bad);
  t.wait(TIME.change + 500);
  expect(t.s.picture).toBe(0);
  t.rate('C', 5);
  t.wait(TIME.change - 500);
  t.rate('A', 7);
  t.wait(TIME.change - 500);
  expect(t.s.ratings[t.s.order[0]!]!.A).toBe(7);
  expect(t.s.picture).toBe(0);
  t.wait(1000);
  expect(t.s.picture).toBe(1);
  t.rate('A', 1, 1);
  expect(t.phone('A').rated).toBe(null);
});

test('a phone sends pieces, takes back steps, and gets everything back when it asks', () => {
  const t = table(['A', 'B', 'C']);
  t.begin();
  t.move('A', { t: 'done' });
  expect(t.s.done).toEqual([]);
  t.paint('A', t.line(1), 0, 1);
  t.paint('A', [...t.line(2), ...t.line(3)], 1, 2);
  expect(t.phone('A')).toMatchObject({ got: 2, mine: null });
  t.paint('A', [], 2, 3);
  t.move('A', { t: 'load' });
  expect(t.phone('A').mine).toEqual([...t.line(1), ...t.line(2)]);
  expect(t.phone('B').mine).toBe(null);
  // A gap, another round, nonsense
  t.paint('A', t.line(4), 5, 4);
  t.move('A', { t: 'paint', n: 2, seq: 5, from: 0, strokes: [] });
  for (const bad of [null, 'x', [{ c: 8, b: 0, p: [1, 1] }], [{ c: 0, b: 0, p: [1] }], [{ c: 0, b: 0, p: [1, 1001] }], [{ c: 0, b: 2, p: [1, 1] }]]) t.paint('A', bad, 0, 6);
  expect(t.phone('A').got).toBe(3);
  t.move('A', { t: 'done' });
  t.paint('A', [], 0, 7);
  expect(t.s.pictures.A).toHaveLength(2);
  t.move('A', { t: 'edit' });
  t.paint('A', [], 0, 8);
  expect(t.s.pictures.A).toHaveLength(0);
});

test('nobody waits for ever for somebody who is gone, and an empty picture is not shown', () => {
  const t = table(['A', 'B', 'C', 'D']);
  t.begin();
  for (const n of ['A', 'B', 'C']) { t.paint(n); t.move(n, { t: 'done' }); }
  expect(t.phone('A').skip).toBe(false);
  t.players[3]!.here = false;
  expect(t.phone('A').skip).toBe(true);
  expect(t.phone('B').skip).toBe(false);
  t.wait(TIME.gone + 500);
  expect(t.s.phase).toBe('rate');
  expect(t.s.order.slice().sort()).toEqual(['A', 'B', 'C']);
  for (let i = 0; i < 3; i++) { for (const n of ['A', 'B', 'C']) t.rate(n, 5 + i); t.wait(TIME.change + 500); }
  expect(t.s.phase).toBe('show');
  expect(t.s.points.D).toBeUndefined();
  // Back again, and everybody waits for them
  t.players[3]!.here = true;
  t.wait(TIME.before + 3 * TIME.each + TIME.wall + 500);
  expect(t.screen().waiting).toEqual(['A', 'B', 'C', 'D']);
});

test('the host may go on after a while, without the ones who think for long', () => {
  const t = table(['A', 'B', 'C']);
  t.begin();
  t.paint('A');
  t.move('A', { t: 'done' });
  t.paint('B');
  t.wait(TIME.patience + 500);
  t.move('B', { t: 'skip' });
  expect(t.s.phase).toBe('paint');
  t.move('A', { t: 'skip' });
  expect(t.s.phase).toBe('rate');
  expect(t.s.order).toHaveLength(2);
});

test('a time limit takes what is there, and a round in which nobody paints is over', () => {
  const t = table(['A', 'B', 'C'], { rounds: 3, limit: 60 });
  t.begin();
  expect(t.screen().left).toBe(60);
  t.paint('A');
  t.wait(55_000);
  expect(t.phone('A').left).toBe(5);
  t.paint('B');
  t.wait(5000 + TIME.grace + 250);
  expect(t.s.phase).toBe('rate');
  expect(t.s.order.slice().sort()).toEqual(['A', 'B']);
  t.wait(70_000);
  t.wait(TIME.before + 3 * TIME.each + TIME.wall);
  expect(t.s.at).toBe(1);
  t.wait(62_000);
  expect(t.s.at).toBe(2);
  expect(t.s.phase).toBe('paint');
});

test('somebody who leaves takes their picture along', () => {
  const t = table(['A', 'B', 'C', 'D']);
  t.begin();
  t.all();
  t.players.splice(1, 1);
  for (let i = 0; i < 4; i++) { for (const n of ['A', 'C', 'D']) t.rate(n, 5); t.wait(TIME.change + 500); }
  expect(t.screen().wall.map((h) => h.id).sort()).toEqual(['A', 'C', 'D']);
});

test('the choice of the host', () => {
  const t = table(['A', 'B', 'C']);
  for (const [option, rounds, limit] of [[5, 5, 0], [undefined, USUAL, 0], ['x', USUAL, 0], [{ rounds: 8, limit: 120 }, 8, 120], [{ rounds: 99, limit: 1e9 }, USUAL, 0], [null, USUAL, 0]] as const) {
    const s = game.start(t.ctx, option) as State;
    expect([s.things.length, s.limit]).toEqual([rounds, limit]);
  }
});

test('things to paint: enough, nothing twice, new ones first', () => {
  expect(THINGS).toHaveLength(150);
  expect(new Set(THINGS.map((t) => t.id)).size).toBe(150);
  expect(new Set(THINGS.map((t) => t.text)).size).toBe(150);
  for (const t of [...THINGS, ...content.draft('en')]) { expect(t.id.length).toBeLessThanOrEqual(60); expect(t.text.length, t.text).toBeLessThanOrEqual(42); }
  const { ctx } = table(['A', 'B', 'C']);
  const had: string[] = [];
  for (let i = 0; i < 16; i++) for (const t of choose(ctx, ROUNDS[0])) { ctx.use(t.id); had.push(t.id); }
  expect(new Set(had).size).toBe(48);
  expect(choose(ctx, 8).map((t) => t.kind).slice(0, 4)).toEqual(['easy', 'tricky', 'funny', 'easy']);
});

test('five minutes of quick scribbling fit into a picture, and every piece into a message', () => {
  // A finger that never rests: loops, 60 points a second, lifted every two seconds
  const strokes = Array.from({ length: 150 }, (_, k) => strokeOf(k % 8, k % 2, Array.from({ length: 120 }, (_x, i) => {
    const a = i / 6 + k; return [500 + 180 * Math.cos(a) + 2 * i, 500 + 150 * Math.sin(a * 1.1) - i] as const;
  })));
  expect(pointsOf(strokes)).toBeLessThan(MOST_POINTS * 0.8);
  expect(checkStrokes(strokes)).toEqual(strokes);
  const longest = Array.from({ length: SEND_POINTS / 10 }, () => ({ c: 7, b: 1, p: Array.from({ length: 20 }, () => PAPER) }));
  expect(JSON.stringify({ t: 'move', move: { t: 'paint', n: 8, seq: 1e9, from: 1000, strokes: longest } }).length).toBeLessThan(65_536);
  const dot = { c: 0, b: 0, p: [1, 1] };
  expect(patch(Array.from({ length: MOST_STROKES }, () => dot), MOST_STROKES, [dot])).toBe(null);
  expect(checkStrokes(Array.from({ length: 11 }, () => ({ c: 0, b: 0, p: Array.from({ length: 4000 }, () => 1) })))).toBe(null);
  expect(pathOf([5, 6])).toBe('M5 6L5.1 6');
});

// ---- points

const names = (n: number) => Array.from({ length: n }, (_, i) => `p${i}`);

test('whoever gives everybody the same changes nothing, and neither does the own number', () => {
  const r: Ratings = { a: { b: 8, c: 7, d: 9 }, b: { a: 4, c: 5, d: 3 }, c: { a: 6, b: 6, d: 5 }, d: { a: 2, b: 3, c: 2 } };
  const all = ['a', 'b', 'c', 'd'], before = award(all, r);
  const same = (n: number) => award(all, Object.fromEntries(all.map((p) => [p, { ...r[p], e: n, [p]: 10 }])));
  expect(same(1)).toEqual(before);
  expect(same(10)).toEqual(before);
  expect(before.a).toBeGreaterThan(80);
  expect(average({ a: { a: 10, b: 4, c: 5 } }, 'a')).toBe(4.5);
  expect(award(['a'], { a: { b: 9 } })).toEqual({ a: 50 });
});

/** Everybody paints about equally well over many rounds. The first one rates as `how` says, the others honestly. */
function simulate(players: number, how: 'honest' | 'ones' | 'tens' | 'mean', rounds = 6000) {
  let seed = 11;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const normal = () => Math.sqrt(-2 * Math.log(random() + 1e-12)) * Math.cos(2 * Math.PI * random());
  const all = names(players), sum = all.map(() => 0), every: number[] = [];
  let wins = 0;
  for (let k = 0; k < rounds; k++) {
    const quality = all.map(() => 5.5 + 1.8 * normal()), best = Math.max(...quality.slice(1));
    const honest = (p: number, kind: number) => Math.max(1, Math.min(10, Math.round(quality[p]! + kind + 1.3 * normal())));
    // Some are kind, some are strict
    const mood = all.map(() => 1.2 * normal());
    const cheat = (p: number): number => ({ honest: honest(p, mood[0]!), ones: 1, tens: 10, mean: quality[p] === best ? 1 : 10 })[how];
    const points = award(all, Object.fromEntries(all.map((p, i) => [p, Object.fromEntries(all.map((r, j) => [r, j ? honest(i, mood[j]!) : cheat(i)]))])));
    all.forEach((p, i) => { sum[i]! += points[p]!; every.push(points[p]!); });
    if (points.p0 === Math.max(...Object.values(points))) wins++;
  }
  every.sort((a, b) => a - b);
  const at = (q: number) => every[Math.floor(q * (every.length - 1))]!;
  return { first: sum[0]! / rounds, others: sum.slice(1).reduce((a, b) => a + b, 0) / rounds / (players - 1), low: at(0.1), high: at(0.9), wins: Math.round((100 * wins) / rounds) };
}

test('a simulation with 3 to 8 players: cheating is not worth it, being kind costs nothing', () => {
  const lines: string[] = [];
  for (let n = 3; n <= 8; n++) {
    const [honest, ones, tens, mean] = (['honest', 'ones', 'tens', 'mean'] as const).map((how) => simulate(n, how)) as [ReturnType<typeof simulate>, ReturnType<typeof simulate>, ReturnType<typeof simulate>, ReturnType<typeof simulate>];
    lines.push(`| ${n} | ${honest.low} to ${honest.high} | ${[honest, ones, tens, mean].map((r) => `${r.first.toFixed(0)} / ${r.others.toFixed(0)} | ${r.wins} %`).join(' | ')} |`);
    expect(ones).toEqual(tens);
    expect(Math.abs(honest.others - 50)).toBeLessThan(2);
    expect(ones.first - ones.others).toBeLessThan(honest.first - honest.others + 2);
    // With three it hides who the better one of the other two is, that cannot be helped
    expect(ones.wins).toBeLessThan(honest.wins + (n < 4 ? 7 : 4));
  }
  if (process.env.TABLE) console.log(lines.join('\n'));
});

test('the time stands still while the game does', () => {
  const t = table(['A', 'B', 'C'], { rounds: 3, limit: 60 });
  t.begin();
  t.paint('A');
  t.wait(10_000);
  t.ctx.now += 600_000;
  t.wait(250);
  expect(t.s.phase).toBe('paint');
  expect(t.screen().left).toBeGreaterThan(40);
});
