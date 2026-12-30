import { expect, test } from 'vitest';
import type { Context, PlayerInfo } from '../../frame/game';
import { FIGURES } from '../../frame/look';
import { SEND_POINTS, PAPER } from '../../frame/strokes';
import { gridOf, isPour, region, type Op, type Paper } from './grid';
import { checkOps, MOST_POURS } from './ops';
import { compared, originalOf, pack, whitened, cropped, unpack } from './original';
import { content, originalFor } from './questions/index';
import { ask, choose, recall as game, type Asked, type State } from './rules';
import { boxOf, marksOf } from './score';
import { KINDS, ROUNDS, TIME, USUAL } from './shared';
import { layOf, rectOf } from './stage';
import type { Sign } from './types';

const circle = (x: number, y: number, r: number): number[] => Array.from({ length: 41 }, (_, i) => [Math.round(x + r * Math.cos(i / 6.4)), Math.round(y + r * Math.sin(i / 6.4))]).flat();
const audi = (r = 140): Op[] => [170, 390, 610, 830].map((x) => ({ c: 1, b: 1, p: circle(x, 500, r) }));
const dot = (n: number): Op[] => [{ c: 1, b: 1, p: [100 * n, 100, 100 * n, 700] }];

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
  const paint = (who: string, strokes: unknown = dot(names.indexOf(who) + 1), from = 0, seq = 1) => move(who, { t: 'paint', n: s.at + 1, seq, from, strokes });
  const begin = () => { move(names[0]!, { t: 'next' }); };
  const all = () => { names.forEach((n) => { paint(n); move(n, { t: 'done' }); }); wait(TIME.settle + 500); };
  /** Until this step of the solution */
  const until = (step: number) => { for (let i = 0; i < 400 && !(s.phase === 'show' && s.step === step); i++) wait(250); expect([s.phase, s.step]).toEqual(['show', step]); };
  return { ctx, s, players, wait, move, paint, begin, all, until, seen, phone: (who: string) => game.phone(s, who, ctx), screen: () => game.screen(s, ctx) };
}

test('a whole game: draw, all drawings, the original, points', () => {
  const t = table(['A', 'B', 'C'], 3);
  expect(t.phone('A').next).toBe(true);
  t.begin();
  for (let round = 1; round <= 3; round++) {
    expect(t.s.phase).toBe('draw');
    expect(t.screen()).toMatchObject({ n: round, of: 3, waiting: ['A', 'B', 'C'], drawn: [] });
    expect(t.screen().text).toBe(t.phone('B').text);
    t.all();
    expect(t.screen()).toMatchObject({ phase: 'show', step: 0, solution: null });
    expect(t.screen().drawn.map((d) => [d.id, d.points, d.lay])).toEqual([['A', null, null], ['B', null, null], ['C', null, null]]);
    t.until(1);
    expect(t.screen().solution!.svg).toContain('<svg');
    expect(t.screen().drawn[0]!.points).toBe(null);
    t.until(2);
    expect(t.screen().drawn.every((d) => typeof d.points === 'number' && d.lay!.length === 4)).toBe(true);
    expect(t.phone('A').result).toBe(null);
    expect(t.phone('A').next).toBe(false);
    t.until(3);
    expect(t.phone('A').result!.ops).toEqual(dot(1));
    expect(t.phone('B').next).toBe(false);
    if (round === 1) t.wait(TIME.rest + 250); else t.move('A', { t: 'next' });
  }
  expect(t.s.phase).toBe('end');
  const total = game.result(t.s)!;
  expect(Object.keys(total)).toEqual(['A', 'B', 'C']);
  for (const p of Object.values(total)) { expect(p).toBeGreaterThanOrEqual(0); expect(p).toBeLessThanOrEqual(300); }
  expect(JSON.parse(JSON.stringify(t.s))).toEqual(t.s);
  expect(t.seen.size).toBe(3);
});

/** A game with exactly this sign */
const only = (t: ReturnType<typeof table>, sign: Asked): void => { t.s.signs = [sign]; };
const signFor = (id: string): Sign => content.draft('de').find((s) => s.id === id)!;

test('the best drawing gets the most, and the server says who that is', () => {
  const t = table(['A', 'B', 'C']);
  only(t, ask(signFor('logo-audi')));
  t.begin();
  t.paint('A', audi().slice(1));
  t.paint('B', audi());
  for (const n of ['A', 'B', 'C']) t.move(n, { t: 'done' });
  t.until(3);
  expect(t.phone('B').result).toMatchObject({ best: true });
  expect(t.phone('B').result!.points).toBeGreaterThan(75);
  expect(t.phone('A').result).toMatchObject({ best: false });
  // "Weiß ich nicht": nothing to see, nothing to win, and the others are not kept waiting
  expect(t.phone('C')).toMatchObject({ result: null, total: 0, rank: 3 });
  expect(t.screen().drawn.map((d) => d.id)).toEqual(['A', 'B']);
});

test('nothing of the original is in any message before its step', () => {
  const t = table(['A', 'B'], { rounds: 8 });
  const messages = (): string => JSON.stringify([t.screen(), t.phone('A'), t.phone('B')]);
  /** Everything that says something about a sign */
  const secrets = (s: Asked): string[] => [JSON.stringify(s.svg).slice(1, -1), s.id, s.from.page, s.grid.runs, ...(s.fact ? [JSON.stringify(s.fact)] : [])];
  const check = (): void => {
    const m = messages();
    t.s.signs.forEach((s, i) => {
      if (i < t.s.at || (i === t.s.at && t.s.phase === 'show' && t.s.step >= 1)) return;
      for (const secret of secrets(s)) expect(m.includes(secret), `${s.text}: ${secret.slice(0, 40)}`).toBe(false);
      if (i > t.s.at || t.s.phase === 'intro') expect(m.includes(JSON.stringify(s.text))).toBe(false);
    });
    expect(m).not.toMatch(/"(kind|id|grid|marks|worth|signs)":"?(logo|road|flag|symbol|\{|\[)/);
    if (t.s.phase === 'draw') { expect(m).not.toMatch(/"points":\d/); expect(m).toContain('"solution":null'); }
  };
  check();
  t.begin();
  for (let k = 0; k < 8; k++) {
    check();
    // What the others draw is a surprise, and what it is worth as well
    t.paint('A', dot(3));
    t.move('A', { t: 'done' });
    t.wait(500);
    expect(t.s.worth.A).toBeTruthy();
    check();
    expect(JSON.stringify([t.screen(), t.phone('A'), t.phone('B')])).not.toContain(JSON.stringify(dot(3)));
    t.move('B', { t: 'done' });
    for (let i = 0; i < 80 && t.s.phase !== 'show'; i++) t.wait(250);
    check();
    t.until(1);
    expect(messages()).toContain(secrets(t.s.signs[k]!)[0]);
    check();
    t.until(3);
    check();
    t.move('A', { t: 'next' });
  }
  expect(t.s.phase).toBe('end');
});

test('the order of the paints says nothing, and the numbers in the grid go with them', () => {
  for (const sign of content.draft('de')) {
    const asked = ask(sign), { grid } = originalFor(sign.id), before = unpack(grid), after = unpack(asked.grid);
    expect(asked.paints.slice().sort()).toEqual([...sign.paints].sort());
    const colours = (c: Uint8Array, paints: readonly string[]): string[] => Array.from(c, (v) => (v ? paints[v - 1] ?? 'white' : ''));
    expect(colours(after.c, asked.paints)).toEqual(colours(before.c, sign.paints));
  }
  expect(content.draft('de').some((s) => ask(s).paints.join() !== s.paints.join())).toBe(true);
});

test('a phone sends pieces, takes back steps, and gets everything back when it asks', () => {
  const t = table(['A', 'B']);
  t.begin();
  t.paint('A', dot(1), 0, 1);
  t.paint('A', [...dot(2), { c: 1, x: 900, y: 900 }], 1, 2);
  expect(t.phone('A')).toMatchObject({ got: 2, mine: null });
  t.paint('A', [], 2, 3);
  t.move('A', { t: 'load' });
  expect(t.phone('A').mine).toEqual([...dot(1), ...dot(2)]);
  expect(t.phone('B').mine).toBe(null);
  // A gap, another round, nonsense
  t.paint('A', dot(4), 5, 4);
  t.move('A', { t: 'paint', n: 2, seq: 5, from: 0, strokes: [] });
  const most = t.s.signs[0]!.paints.length;
  for (const bad of [
    null, 'x', [null], [[]], [{ c: most + 1, b: 0, p: [1, 1] }], [{ c: 0, b: 0, p: [1] }], [{ c: 0, b: 0, p: [1, 1001] }], [{ c: 0, b: 2, p: [1, 1] }],
    [{ c: most + 1, x: 1, y: 1 }], [{ c: -1, x: 1, y: 1 }], [{ c: 0, x: 1 }], [{ c: 0, x: 1001, y: 1 }], [{ c: 0, x: 1.5, y: 1 }], [{ c: 0, x: '1', y: 1 }], [{ x: 1, y: 1 }],
  ]) t.paint('A', bad, 0, 6);
  for (const bad of [null, 5, 'done', {}, { t: 'paint' }, { t: 'nonsense' }]) t.move('A', bad);
  t.move('Z', { t: 'done' });
  expect(t.phone('A').got).toBe(3);
  expect(t.s.done).toEqual([]);
  t.move('A', { t: 'done' });
  t.paint('A', [], 0, 7);
  expect(t.s.drawings.A).toHaveLength(2);
  t.move('A', { t: 'edit' });
  t.paint('A', [], 0, 8);
  expect(t.s.drawings.A).toHaveLength(0);
});

test('what a phone may send', () => {
  const pour = { c: 2, x: 10, y: 1000 };
  expect(checkOps([{ ...pour, extra: 'x' }], 2)).toEqual([pour]);
  expect(checkOps([pour], 1)).toBe(null);
  const t = table(['A']);
  t.begin();
  const drop = { c: 1, x: 5, y: 5 };
  t.paint('A', Array.from({ length: MOST_POURS }, () => drop));
  expect(t.s.drawings.A).toHaveLength(MOST_POURS);
  t.paint('A', [drop], MOST_POURS, 2);
  expect(t.s.drawings.A).toHaveLength(MOST_POURS);
  const longest = Array.from({ length: SEND_POINTS / 10 }, () => ({ c: 5, b: 1, p: Array.from({ length: 20 }, () => PAPER) }));
  expect(JSON.stringify({ t: 'move', move: { t: 'paint', n: 8, seq: 1e9, from: 1000, strokes: longest } }).length).toBeLessThan(65_536);
});

test('a drawing is scored after "Fertig", one with every tick, and again only if it was changed', () => {
  const t = table(['A', 'B', 'C']);
  t.begin();
  for (const n of ['A', 'B']) { t.paint(n); t.move(n, { t: 'done' }); }
  t.paint('C');
  expect(t.s.worth).toEqual({});
  t.wait(250);
  expect(Object.keys(t.s.worth)).toEqual(['A']);
  t.wait(250);
  expect(Object.keys(t.s.worth)).toEqual(['A', 'B']);
  t.wait(1000);
  expect(t.s.worth.C).toBeUndefined();
  const before = t.s.worth.A;
  t.move('A', { t: 'edit' });
  t.paint('A', [], 1, 2);
  t.move('A', { t: 'done' });
  t.wait(250);
  expect(t.s.worth.A).toBe(before);
  t.move('A', { t: 'edit' });
  t.paint('A', dot(5), 1, 3);
  expect(t.s.worth.A).toBeUndefined();
});

test('after "Fertig" one can go on until everybody is done', () => {
  const t = table(['A', 'B']);
  t.begin();
  for (const n of ['A', 'B']) { t.paint(n); t.move(n, { t: 'done' }); }
  t.wait(1000);
  expect(t.screen().ready).toBe(true);
  t.move('B', { t: 'edit' });
  t.wait(10_000);
  expect(t.s.phase).toBe('draw');
  expect(t.screen()).toMatchObject({ done: ['A'], waiting: ['B'], ready: false });
  t.move('B', { t: 'done' });
  t.wait(TIME.settle + 250);
  expect(t.s.phase).toBe('show');
});

test('a time limit takes what is there, and if nobody has drawn anything the original still comes', () => {
  const t = table(['A', 'B', 'C'], { rounds: 3, limit: 60 });
  t.begin();
  expect(t.screen().left).toBe(60);
  t.paint('A');
  t.wait(55_000);
  expect(t.phone('A').left).toBe(5);
  t.paint('B');
  t.wait(5000 + TIME.grace + 250);
  expect(t.s).toMatchObject({ phase: 'show', step: 0, order: ['A', 'B'] });
  t.until(3);
  expect(t.phone('B').result).toBeTruthy();
  t.move('A', { t: 'next' });
  t.wait(60_000 + TIME.grace + 250);
  expect(t.s).toMatchObject({ phase: 'show', step: 1, order: [] });
  t.wait(TIME.original + 250);
  expect(t.s.step).toBe(3);
  expect(t.screen().solution).toBeTruthy();
});

test('the time stands still while the game does', () => {
  const t = table(['A', 'B'], { rounds: 3, limit: 60 });
  t.begin();
  t.wait(10_000);
  t.ctx.now += 600_000;
  t.wait(250);
  expect(t.s.phase).toBe('draw');
  expect(t.screen().left).toBeGreaterThan(40);
});

test('nobody waits for ever for somebody who is gone, and their drawing counts anyway', () => {
  const t = table(['A', 'B', 'C']);
  t.begin();
  t.paint('C');
  for (const n of ['A', 'B']) { t.paint(n); t.move(n, { t: 'done' }); }
  expect(t.phone('A').skip).toBe(false);
  t.players[2]!.here = false;
  expect(t.phone('A').skip).toBe(true);
  expect(t.phone('B').skip).toBe(false);
  t.wait(TIME.gone + 500);
  expect(t.s).toMatchObject({ phase: 'show', order: ['A', 'B', 'C'] });
  t.until(3);
  t.move('A', { t: 'next' });
  // The next time nobody waits for them, until they are back
  expect(t.screen().waiting).toEqual(['A', 'B']);
  t.players[2]!.here = true;
  t.wait(250);
  expect(t.screen().waiting).toEqual(['A', 'B', 'C']);
});

test('the host may go on after a while, without the ones who think for long', () => {
  const t = table(['A', 'B']);
  t.begin();
  t.move('A', { t: 'done' });
  t.wait(TIME.patience + 500);
  t.move('B', { t: 'skip' });
  expect(t.s.phase).toBe('draw');
  t.move('A', { t: 'skip' });
  expect(t.s.phase).toBe('show');
});

test('somebody who leaves takes their drawing along', () => {
  const t = table(['A', 'B', 'C']);
  only(t, ask(signFor('logo-audi')));
  t.begin();
  t.paint('A', audi().slice(2));
  t.paint('B', audi());
  t.paint('C', audi().slice(1));
  for (const n of ['A', 'B', 'C']) t.move(n, { t: 'done' });
  t.wait(TIME.settle + 1000);
  t.players.splice(1, 1);
  t.until(3);
  expect(t.screen().drawn.map((d) => d.id)).toEqual(['A', 'C']);
  // The best one of those who are still there
  expect(['A', 'C'].map((n) => t.phone(n).result!.best)).toEqual([false, true]);
});

test('one person alone', () => {
  const t = table(['A'], 3);
  t.begin();
  t.all();
  t.until(3);
  // The only drawing is not the best one of anything
  expect(t.phone('A')).toMatchObject({ rank: 1, next: true, result: { best: false } });
});

test('the choice of the host', () => {
  const t = table(['A']);
  for (const [option, rounds, limit] of [[5, 5, 0], [undefined, USUAL, 0], ['x', USUAL, 0], [{ rounds: 8, limit: 120 }, 8, 120], [{ rounds: 99, limit: 1e9 }, USUAL, 0], [null, USUAL, 0]] as const) {
    const s = game.start(t.ctx, option) as State;
    expect([s.signs.length, s.limit]).toEqual([rounds, limit]);
  }
  const kindsOf = (option: unknown): string[] => Array.from(new Set((game.start(t.ctx, option) as State).signs.map((s) => s.id.split('-')[0]!)));
  expect(kindsOf({ rounds: 3, kinds: ['logo'] })).toEqual(['logo']);
  // No sign there, nonsense or nothing at all: then everything comes
  for (const kinds of [[], ['x'], 'logo', null]) expect(game.start(t.ctx, { rounds: 3, kinds }).signs).toHaveLength(3);
});

const invented = (kind: Sign['kind'], n: number): Sign[] => Array.from({ length: n }, (_, i): Sign => ({ id: `${kind}-${i}`, kind, text: `${kind} ${i}`, paints: ['#000000'], from: { page: 'https://example.org/', licence: 'own' } }));

test('kinds take turns, unseen ones come first, and none twice in a row if there is another way', () => {
  const all = [...invented('logo', 40), ...invented('road', 20), ...invented('flag', 20), ...invented('symbol', 3)], { ctx } = table(['A']);
  const had: string[] = [];
  for (let i = 0; i < 10; i++) {
    const picked = choose(ctx, 8, KINDS, all), kinds = picked.map((s) => s.kind);
    // Later there are only logos left that nobody has seen, and that matters more
    if (i < 6) kinds.forEach((k, n) => { if (n) expect(k).not.toBe(kinds[n - 1]); });
    if (!i) for (const k of KINDS) expect(kinds.filter((x) => x === k)).toHaveLength(2);
    for (const s of picked) { ctx.use(s.id); had.push(s.id); }
  }
  // 80 of 83, and none of them twice
  expect(new Set(had).size).toBe(80);
  // Three are left. After them what was the longest ago.
  const last = choose(ctx, 8, KINDS, all).map((s) => s.id);
  expect(all.filter((s) => !had.includes(s.id)).every((s) => last.includes(s.id))).toBe(true);
  expect(choose(ctx, 3, ['flag'], all).every((s) => s.kind === 'flag')).toBe(true);
  // Fewer than wanted, or none of that kind at all
  expect(choose(ctx, 8, ['symbol'], all)).toHaveLength(3);
  expect(choose(ctx, 5, ['flag'], invented('logo', 9))).toHaveLength(5);
  expect(choose(ctx, ROUNDS[0], KINDS, [...invented('logo', 9), ...invented('road', 1)]).map((s) => s.kind)).toContain('road');
});

// ---- where a drawing lies on the original

const at = (op: Op[], paper?: Paper) => boxOf(gridOf(op, paper))!;

test('a drawing lies down on the original wherever it was made', () => {
  const sign = signFor('logo-audi'), original = originalOf(sign, originalFor(sign.id).grid), rect = rectOf(original.grid);
  const t = table(['A']);
  only(t, ask(sign));
  for (const [x, y, k] of [[0, 0, 1], [100, -250, 0.6], [30, 300, 0.8]] as const) {
    t.s.phase = 'draw';
    t.s.done = [];
    const ops = audi().map((o) => (isPour(o) ? o : { ...o, p: o.p.map((v, i) => Math.round((v - 500) * k + 500 + (i % 2 ? y : x * k))) }));
    t.paint('A', ops, 0, 1);
    t.move('A', { t: 'done' });
    t.wait(250);
    const [kx, ky, x0, y0] = t.s.worth.A!.lay, box = at(ops), grid = boxOf(original.grid)!;
    const left = kx * box.x0 * 5 + x0, right = kx * box.x1 * 5 + x0, top = ky * box.y0 * 5 + y0;
    const wantLeft = rect[0] + (grid.x0 / original.grid.w) * rect[2], wantRight = rect[0] + (grid.x1 / original.grid.w) * rect[2], wantTop = rect[1] + (grid.y0 / original.grid.h) * rect[3];
    expect(Math.abs(left - wantLeft)).toBeLessThan(45);
    expect(Math.abs(right - wantRight)).toBeLessThan(45);
    expect(Math.abs(top - wantTop)).toBeLessThan(45);
    t.s.worth = {};
  }
  expect(layOf(gridOf([]), [1, 1, 0, 0])).toEqual([1, 1, 0, 0]);
});

// ---- flags: there is no sign with a paper yet, so one is invented here

const WIDE: Paper = [3, 2];
/** Three stripes, one below the other: colour 1, white, colour 2 */
const stripes: Op[] = [{ c: 1, b: 0, p: [0, 222, 1000, 222] }, { c: 1, b: 0, p: [0, 444, 1000, 444] }];

test('paint on a flag stays in its stripe, also if the lines do not quite reach the edge', () => {
  const share = (ops: Op[], y: number): number => region(gridOf(ops, WIDE).c, { c: 2, x: 500, y }, WIDE).reduce((a, b) => a + b, 0) / (200 * 133);
  const short: Op[] = [{ c: 1, b: 0, p: [25, 222, 980, 222] }, { c: 1, b: 0, p: [20, 444, 970, 444] }];
  for (const ops of [stripes, short]) for (const y of [100, 333, 600]) {
    expect(share(ops, y)).toBeGreaterThan(0.25);
    expect(share(ops, y)).toBeLessThan(0.36);
  }
  // Nothing on it yet: all of the flag, and not what is below it
  expect(share([], 300)).toBeCloseTo(1, 1);
  expect(region(gridOf([], WIDE).c, { c: 2, x: 500, y: 900 }, WIDE).some(Boolean)).toBe(false);
});

test('a flag is played like everything else, with all of its paper', () => {
  const paper = WIDE, wide = 200, high = 133, paints = ['#cc0000', '#00aa00'];
  const c = Uint8Array.from({ length: wide * high }, (_, i) => [1, 0, 2][Math.floor((3 * Math.floor(i / wide)) / high)]!), grid = whitened({ w: wide, h: high, c }, 2);
  const full = (a: number, b: number): Op[] => [...stripes, { c: a, x: 500, y: 100 }, { c: b, x: 500, y: 600 }];
  const good = full(1, 2), wrong = full(2, 1), marks = marksOf(grid, 3, [compared({ paints, paper }, gridOf([], paper))], [compared({ paints, paper }, gridOf(good, paper))]);
  const t = table(['A', 'B']);
  only(t, { id: 'flag-x', text: 'Die Flagge', paints, paper, svg: '<svg/>', grid: { w: wide, h: high, runs: pack(grid.c), marks }, from: { page: 'https://example.org/', licence: 'own' } });
  t.begin();
  t.paint('A', good);
  t.paint('B', wrong);
  for (const n of ['A', 'B']) t.move(n, { t: 'done' });
  t.until(3);
  const [a, b] = t.screen().drawn;
  expect(a!.points).toBeGreaterThan(80);
  expect(b!.points).toBeLessThan(a!.points!);
  // The original fills the paper, and the drawing stays where it is
  expect(t.screen().solution!.at.map(Math.round)).toEqual([0, 1, 1000, 665]);
  const [kx, ky, x0, y0] = a!.lay!;
  expect(Math.abs(kx - 1) + Math.abs(ky - 1)).toBeLessThan(0.05);
  expect(Math.abs(x0) + Math.abs(y0)).toBeLessThan(25);
  expect(cropped(gridOf(good, paper), paper)).toMatchObject({ w: wide, h: high });
});

// ----

test('a phone that has slept gets the same drawing back, also after a restart of the server', () => {
  const t = table(['A', 'B']);
  t.begin();
  t.paint('A', audi());
  const again = JSON.parse(JSON.stringify(t.s)) as State;
  game.move(again, 'A', { t: 'load' }, t.ctx);
  expect(game.phone(again, 'A', t.ctx).mine).toEqual(audi());
  game.move(again, 'A', { t: 'done' }, t.ctx);
  t.ctx.now += 250;
  game.tick(again, t.ctx);
  expect(again.worth.A!.points).toBeGreaterThanOrEqual(0);
});
