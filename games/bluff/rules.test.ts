import { expect, test } from 'vitest';
import { ROUND_POINTS, type Context, type PlayerInfo } from '../../frame/game';
import { FIGURES } from '../../frame/look';
import { clean } from './compare';
import { questions } from './questions/index';
import { LENGTHS, USUAL, bluff, only, type State } from './rules';
import { TIME } from './shared';
import type { BluffQuestion } from './types';

const Q: BluffQuestion = {
  id: 'bluff-x', text: 'Im Keller steht ...', truth: 'ein Zebra', also: ['Streifenpferd'], lies: ['ein Klavier', 'eine Orgel', 'ein Traktor'], fact: 'Es heißt Erna.', source: 'https://x.y',
};
const LONG = 60_000;

function table(names: string[], list: BluffQuestion[] = [Q, { ...Q, id: 'bluff-y' }]) {
  let seed = 11;
  const seen = new Set<string>();
  const players: PlayerInfo[] = names.map((name, color) => ({ id: name, name, color, look: FIGURES[color]!, here: true }));
  const ctx: Context & { now: number } = {
    language: 'de',
    now: 1_000_000, random: () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; },
    players, host: names[0]!, seen, use: (id) => { seen.add(id); },
  };
  const state = only(list, ctx);
  const wait = (ms: number) => { for (let t = 0; t < ms; t += 250) { ctx.now += 250; bluff.tick(state, ctx); } };
  const move = (who: string, m: unknown) => bluff.move(state, who, m, ctx);
  const lie = (who: string, text: unknown) => move(who, { t: 'lie', text });
  const id = (text: string) => state.options.findIndex((o) => o.text === clean(text));
  const choose = (who: string, text: string) => move(who, { t: 'choose', id: id(text) });
  const settle = () => wait(TIME.settle + 500);
  const phone = (who: string) => bluff.phone(state, who, ctx);
  const screen = () => bluff.screen(state, ctx);
  const until = (t: string) => { for (let i = 0; i < 400 && screen().stage !== t; i++) wait(250); expect(screen().stage).toBe(t); };
  return { ctx, state, players, seen, wait, move, lie, id, choose, settle, phone, screen, until };
}

test('rounds: nothing twice, what was not seen comes first, nonsense gets the usual length', () => {
  const { ctx, seen } = table(['A']);
  for (const [option, length] of [[5, 5], [12, 12], [undefined, USUAL], ['5', USUAL], [1e9, USUAL], [{}, USUAL]] as const) expect((bluff.start(ctx, option) as State).questions).toHaveLength(length);
  seen.clear();
  for (const q of questions.slice(0, questions.length - 5)) seen.add(q.id);
  for (const length of LENGTHS) {
    const ids = (bluff.start(ctx, length) as State).questions.map((q) => q.id);
    expect(new Set(ids).size).toBe(length);
    for (const q of questions.slice(-5)) expect(ids).toContain(q.id);
  }
});

test('a whole round with three people', () => {
  const t = table(['A', 'B', 'C']);
  t.lie('A', 'ein nashorn.');
  expect(t.screen()).toMatchObject({ phase: 'write', done: ['A'], waiting: ['B', 'C'], options: [] });
  t.lie('B', 'eine Wendeltreppe');
  t.lie('C', 'mein Onkel');
  t.settle();
  expect(t.state.phase).toBe('choose');
  expect(t.state.options.map((o) => o.text).sort()).toEqual(['Ein Zebra', 'Ein nashorn', 'Eine Wendeltreppe', 'Mein Onkel']);
  // Their own is not offered, and not taken either
  expect(t.phone('A').options.map((o) => o.text)).not.toContain('Ein nashorn');
  t.choose('A', 'ein nashorn');
  expect(t.state.choices).toEqual({});
  t.choose('A', 'ein Zebra');
  t.choose('B', 'ein nashorn');
  t.choose('C', 'ein nashorn');
  t.settle();
  t.until('points');
  expect(t.state.points).toEqual({ A: 100, B: 0, C: 0 });
  expect(t.phone('A').result).toMatchObject({ points: 100, found: true, fooled: ['B', 'C'], truth: 'Ein Zebra' });
  expect(t.phone('B').result).toMatchObject({ points: 0, found: false, fooledBy: ['A'] });
  expect(t.screen().fact).toBe(Q.fact);
  t.move('B', { t: 'next' });
  expect(t.state.at).toBe(0);
  t.move('A', { t: 'next' });
  expect([t.state.at, t.state.phase, t.state.lies]).toEqual([1, 'write', {}]);
});

test('whoever types the truth is told so, and nobody else notices', () => {
  const t = table(['A', 'B']);
  const before = [t.screen(), t.phone('B')];
  for (const truth of ['Zebra', 'zebras', 'ein großes Zebra', 'das Streifenpferd']) {
    t.lie('A', truth);
    expect(t.phone('A')).toMatchObject({ close: truth, mine: null });
  }
  expect([t.screen(), t.phone('B')]).toEqual(before);
  t.lie('A', 'ein Pony');
  expect(t.phone('A')).toMatchObject({ close: null, mine: 'Ein Pony' });
  // The old one stays while it is changed into the truth
  t.move('A', { t: 'edit' });
  t.lie('A', 'Zebra');
  expect(t.phone('A')).toMatchObject({ close: 'Zebra', editing: true, mine: 'Ein Pony' });
});

test('at least four answers, no idea gets a prepared one, the same one is there once and belongs to both', () => {
  const t = table(['A', 'B', 'C', 'D']);
  t.lie('A', 'ein Klavier');
  t.lie('B', 'Klaviere');
  t.move('C', { t: 'noIdea' });
  t.move('D', { t: 'noIdea' });
  const [c, d] = [t.phone('C'), t.phone('D')];
  expect(c.given && d.given).toBe(true);
  expect(c.mine).not.toBe(d.mine);
  expect([c.mine, d.mine]).not.toContain('Ein Klavier');
  t.settle();
  expect(t.state.options).toHaveLength(4);
  expect(t.phone('C').options.map((o) => o.text)).not.toContain(c.mine);
  t.choose('C', 'ein Klavier');
  t.choose('A', c.mine!);
  t.choose('B', 'ein Zebra');
  t.choose('D', 'ein Zebra');
  t.settle();
  t.until('points');
  // Nothing for C, although A has believed what C was given
  expect(t.state.points).toEqual({ A: 40, B: 100, C: 0, D: 80 });
  expect(t.phone('A').result).toMatchObject({ fooledBy: [], found: false });
});

test('there are always four to nine different answers, whatever people do', () => {
  for (let n = 1; n <= 8; n++) for (const idea of [0, 1, 2, 3]) {
    const t = table(Array.from({ length: n }, (_, i) => `P${i}`));
    t.players.forEach((p, i) => (i % 4 < idea ? t.lie(p.id, `Ding${String.fromCharCode(97 + i).repeat(5)}`) : t.move(p.id, { t: 'noIdea' })));
    t.settle();
    expect(t.state.phase).toBe('choose');
    expect(t.state.options.length).toBeGreaterThanOrEqual(4);
    expect(t.state.options.length).toBeLessThanOrEqual(9);
    expect(new Set(t.state.options.map((o) => o.text)).size).toBe(t.state.options.length);
    for (const p of t.players) expect(t.phone(p.id).options.length).toBeGreaterThanOrEqual(3);
  }
});

test('somebody who has written nothing gets no more than eight answers either', () => {
  const names = Array.from({ length: 8 }, (_, i) => `P${i}`), t = table(names);
  names.slice(1).forEach((p, i) => t.lie(p, `Ding${String.fromCharCode(97 + i).repeat(5)}`));
  t.players[0]!.here = false;
  t.wait(TIME.gone + 500);
  expect(t.state.phase).toBe('choose');
  expect(t.phone('P0').options).toHaveLength(8);
});

test('no message says what is true or whose an answer is before its turn', () => {
  const t = table(['A', 'B', 'C']), secret = /"(truth|by|believed|given|fooledBy|fooled)":(?!false|null)/;
  const messages = () => [JSON.stringify(t.screen()), ...t.players.map((p) => JSON.stringify(t.phone(p.id)))];
  const quiet = () => messages().forEach((m) => { expect(m).not.toContain('Zebra'); expect(m).not.toContain(Q.fact); });
  quiet();
  t.lie('A', 'ein Pony');
  t.lie('B', 'ein Esel');
  quiet();
  expect(messages()[0]).not.toMatch(/Pony|Esel/);
  expect(messages()[2]).not.toContain('Pony');
  t.lie('C', 'ein Maulwurf');
  t.settle();
  // Now all are there, and nothing tells them apart
  for (const o of t.screen().options) expect(Object.keys(o)).toEqual(['id', 'text']);
  for (const p of t.players) {
    for (const o of t.phone(p.id).options) expect(Object.keys(o)).toEqual(['id', 'text']);
    expect(t.phone(p.id)).toMatchObject({ result: null });
  }
  messages().forEach((m) => { expect(m).not.toMatch(secret); expect(m).not.toContain(Q.fact); });
  t.choose('A', 'ein Esel');
  messages().slice(2).forEach((m) => expect(m).not.toMatch(/"mine":"/));
  expect(messages()[0]).not.toMatch(secret);
  t.choose('B', 'ein Pony');
  t.choose('C', 'ein Zebra');
  t.settle();
  // One after the other
  for (let i = 0; i < 400 && t.screen().stage !== 'truth'; i++) {
    const { options, stage, now, fact } = t.screen(), truth = options.find((o) => o.text === 'Ein Zebra')!;
    expect('truth' in truth).toBe(false);
    if (stage !== 'drum') expect('believed' in truth).toBe(false);
    expect(fact).toBe('');
    if (stage === 'who') expect(Object.keys(options.find((o) => o.id === now)!)).toEqual(['id', 'text', 'believed']);
    for (const p of t.players) { expect(t.phone(p.id).result).toBeNull(); expect(JSON.stringify(t.phone(p.id))).not.toContain('Zebra'); }
    t.wait(250);
  }
  expect(t.screen().options.find((o) => o.truth)).toMatchObject({ text: 'Ein Zebra', believed: ['C'] });
});

test('the truth is in any place, not in a certain one', () => {
  const places = new Set<number>(), t = table(['A'], Array.from({ length: 40 }, (_, i) => ({ ...Q, id: `bluff-${i}` })));
  for (let i = 0; i < 40; i++) {
    t.lie('A', 'ein Pony');
    t.settle();
    places.add(t.id('ein Zebra'));
    t.choose('A', 'ein Zebra');
    t.settle();
    t.until('points');
    t.move('A', { t: 'next' });
  }
  expect(places.size).toBe(4);
});

test('the reveal takes no longer than about 40 seconds with eight people who all believe something else', () => {
  const names = Array.from({ length: 8 }, (_, i) => `P${i}`), t = table(names), things = names.map((_, i) => `Ding${String.fromCharCode(97 + i).repeat(5)}`);
  names.forEach((p, i) => t.lie(p, things[i]));
  t.settle();
  names.forEach((p, i) => t.choose(p, things[(i + 1) % 8]!));
  t.settle();
  const from = t.ctx.now;
  t.until('points');
  expect(t.ctx.now - from).toBeLessThan(36_000);
  expect(t.state.stages.map((s) => s.t).slice(-3)).toEqual(['drum', 'truth', 'points']);
  expect(t.state.stages.some((s) => s.t === 'rest')).toBe(false);
});

test('nobody waits for ever for somebody who is gone, a prepared answer takes the place of theirs', () => {
  const t = table(['A', 'B', 'C', 'D']);
  t.lie('A', 'ein Pony');
  t.lie('B', 'ein Esel');
  t.lie('D', 'ein Maulwurf');
  t.wait(LONG);
  expect(t.state.phase, 'C is thinking').toBe('write');
  t.players[2]!.here = false;
  t.wait(TIME.gone + 500);
  expect(t.state.phase).toBe('choose');
  expect(t.state.options).toHaveLength(5);
  expect(t.state.options.filter((o) => !o.truth && !o.by.length)).toHaveLength(1);
  // They have been given up on already, so nobody waits again
  for (const p of ['A', 'B', 'D']) t.choose(p, 'ein Zebra');
  expect(t.screen().waiting).toEqual([]);
  t.settle();
  expect(t.state.phase).toBe('reveal');
  t.players[2]!.here = true;
  t.until('points');
  expect(t.phone('C').result).toMatchObject({ points: 0, missed: true });
  t.move('A', { t: 'next' });
  expect(t.screen().waiting).toContain('C');
});

test('the host may go on without the others after a while, nobody else may', () => {
  const t = table(['A', 'B']);
  t.move('A', { t: 'skip' });
  t.lie('A', 'ein Pony');
  expect(t.phone('A').skip).toBe(false);
  t.wait(TIME.patience + 500);
  expect([t.phone('A').skip, t.phone('B').skip]).toEqual([true, false]);
  t.move('B', { t: 'skip' });
  expect(t.state.phase).toBe('write');
  t.move('A', { t: 'skip' });
  expect(t.state.phase).toBe('choose');
  // And nobody at all: it waits
  t.players.forEach((p) => { p.here = false; });
  t.wait(LONG * 3);
  expect(t.state.phase).toBe('choose');
});

test('an answer can be changed until everybody is done', () => {
  const t = table(['A', 'B']);
  t.lie('A', 'ein Pony');
  t.move('A', { t: 'edit' });
  expect(t.screen().done).toEqual([]);
  t.lie('A', 'ein Esel');
  t.lie('B', 'ein Maulwurf');
  t.settle();
  expect(t.id('ein Pony')).toBe(-1);
  t.choose('A', 'ein Zebra');
  t.choose('B', 'ein Esel');
  t.move('B', { t: 'edit' });
  t.wait(LONG);
  expect(t.state.phase).toBe('choose');
  t.choose('B', 'ein Zebra');
  t.settle();
  expect(t.state.phase).toBe('reveal');
});

test('nonsense from a browser changes nothing', () => {
  const t = table(['A', 'B']);
  for (const m of [null, 5, 'x', [], {}, { t: 'lie' }, { t: 'lie', text: {} }, { t: 'lie', text: '   ' }, { t: 'choose', id: 0 }, { t: 'next' }]) t.move('A', m);
  t.lie('nobody', 'ein Pony');
  expect(t.state.lies).toEqual({});
  t.lie('A', 'ein Pony');
  t.lie('B', 'ein Esel');
  t.settle();
  for (const id of [-1, 99, 0.5, NaN, '0', null, {}, '__proto__']) t.move('A', { t: 'choose', id });
  t.lie('A', 'ein Hase');
  expect(t.state.choices).toEqual({});
  expect(JSON.parse(JSON.stringify(t.state))).toEqual(t.state);
});

test('somebody who comes or leaves in the middle breaks nothing, and a game ends by itself', () => {
  const t = table(['A', 'B']);
  t.lie('A', 'ein Pony');
  t.lie('B', 'ein Esel');
  t.settle();
  t.players.push({ id: 'C', name: 'C', color: 2, look: 'dog', here: true });
  expect(t.phone('C').options).toHaveLength(4);
  t.choose('A', 'ein Esel');
  t.choose('C', 'ein Pony');
  t.players.splice(1, 1);
  t.settle();
  t.until('points');
  expect(t.state.points).toMatchObject({ A: 60, C: 0 });
  expect(bluff.result(t.state)).toBeNull();
  for (let i = 0; i < 400 && t.state.phase !== 'end'; i++) { t.wait(1000); t.lie('A', 'ein Pony'); t.lie('C', 'ein Esel'); t.choose('A', 'ein Zebra'); t.choose('C', 'ein Zebra'); }
  const result = bluff.result(t.state)!;
  expect(result).toMatchObject({ A: 140, C: 80 });
  for (const p of Object.values(result)) expect(p).toBeLessThanOrEqual(2 * ROUND_POINTS);
  expect(t.phone('A').rank).toBe(1);
});

test('with a time limit whatever is typed by then counts, and nobody waits any longer', () => {
  const t = table(['A', 'B', 'C', 'D']);
  expect(bluff.start(t.ctx, { length: 5, limit: 60 })).toMatchObject({ limit: 60 });
  expect(bluff.start(t.ctx, { length: 5, limit: 7 })).toMatchObject({ limit: 0 });
  expect(t.screen().left).toBeNull();
  Object.assign(t.state, { limit: 60, left: 60_000 });
  t.lie('A', 'ein Pony');
  t.move('B', { t: 'draft', text: 'ein Es' });
  t.move('B', { t: 'draft', text: 'ein Esel' });
  t.move('C', { t: 'draft', text: 'ein Zebra' });
  t.wait(50_000);
  expect([t.screen().left, t.phone('B').left, t.phone('B').draft, t.phone('A').draft]).toEqual([10, 10, 'ein Esel', null]);
  t.wait(10_000 + TIME.late + 250);
  expect(t.state.phase).toBe('choose');
  expect(t.state.options.map((o) => o.text)).toEqual(expect.arrayContaining(['Ein Pony', 'Ein Esel', 'Ein Zebra']));
  expect(t.state.options).toHaveLength(5);
  expect(t.state.options.flatMap((o) => o.by).sort()).toEqual(['A', 'B']);
  expect(t.screen().left).toBe(60);
  t.choose('A', 'ein Zebra');
  t.wait(60_000 + TIME.late + 250);
  expect(t.state.phase).toBe('reveal');
  expect(t.screen().left).toBeNull();
});
