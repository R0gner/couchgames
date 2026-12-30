import { expect, test } from 'vitest';
import { ROUND_POINTS, type Context, type PlayerInfo } from '../../frame/game';
import { FIGURES } from '../../frame/look';
import { distance } from './map/geo';
import { APART, LENGTHS, PLAN, USUAL, pick, pilesOf, sortOf } from './pick';
import { START, mixed, orderPoints, rightOrder } from './order/rules';
import { age, amount, anthem, close, country, draw, music, number, order, place, seconds, share, sound, word, year } from './questions/examples';
import { guess, makersFor, type State } from './rules';
import { TIME, hash } from './shared';
import type { Question } from './types';

const NOW = Date.UTC(2026, 11, 26);

function table(names: string[], questions?: Question[]) {
  let seed = 7;
  const seen = new Set<string>();
  const players: PlayerInfo[] = names.map((name, color) => ({ id: name, name, color, look: FIGURES[color]!, here: true }));
  const ctx: Context & { now: number } = {
    language: 'de',
    now: NOW, random: () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; },
    players, host: names[0]!, seen, use: (id) => { seen.add(id); },
  };
  const state = guess.start(ctx) as State;
  if (questions) state.questions = questions;
  const wait = (ms: number) => { for (let t = 0; t < ms; t += 250) { ctx.now += 250; guess.tick(state, ctx); } };
  const move = (who: string, m: unknown) => guess.move(state, who, m, ctx);
  const send = (who: string, value: unknown) => move(who, { t: 'guess', value });
  return { ctx, state, players, seen, wait, move, send };
}
const LONG = 60_000;

test('fifteen questions, nothing twice, the first one is easy to explain', () => {
  const { state } = table(['A']);
  expect(state.questions).toHaveLength(15);
  expect(new Set(state.questions.map((q) => q.id)).size).toBe(15);
  expect(['number', 'place', 'year']).toContain(state.questions[0]!.kind);
  expect(JSON.parse(JSON.stringify(state))).toEqual(state);
});

test('a game of every length is mixed as PLAN says', () => {
  const { ctx } = table(['A']);
  const makers = makersFor(ctx);
  for (const count of LENGTHS) for (let game = 0; game < 100; game++) {
    const all = pick(ctx, count, makers), sorts = all.map(sortOf), kinds = all.map((q) => q.kind);
    expect(all).toHaveLength(count);
    expect(new Set(all.map((q) => q.id)).size).toBe(count);
    for (const s of sorts) expect(PLAN[s].on, s).toBe(true);
    for (const s of new Set(sorts)) expect(sorts.filter((x) => x === s).length).toBeLessThanOrEqual(PLAN[s].most ?? count);
    for (const s of [sorts[0]!, sorts[count - 1]!]) expect(PLAN[s].inside).toBeFalsy();
    const places = all.filter((q) => q.kind === 'place');
    places.forEach((a, i) => places.slice(i + 1).forEach((b) => expect(distance(a, b), `${a.id} ${b.id}`).toBeGreaterThanOrEqual(APART)));
    expect(['number', 'place', 'year']).toContain(kinds[0]);
    kinds.slice(1).forEach((k, i) => expect(k).not.toBe(kinds[i]));
  }
  for (const [option, length] of [[20, 20], [10, 10], [undefined, USUAL], ['20', USUAL], [1e9, USUAL]] as const) {
    expect((guess.start(ctx, option) as State).questions).toHaveLength(length);
  }
  // The flag and the outline of the same country are too easy together
  const twice = Array.from({ length: 12 }, (_, i) => [{ ...country, id: `flag-${i}`, country: `C${i >> 1}` }, { ...number, id: `n${i}` }]).flat();
  const names = pick(ctx, 10, {}, twice).filter((q) => q.kind === 'country').map((q) => (q as { country: string }).country);
  expect(names.length).toBeGreaterThan(2);
  expect(new Set(names).size).toBe(names.length);
  // Only one kind left: better the same again than no game
  const only = Array.from({ length: 12 }, (_, i) => ({ ...number, id: `n${i}` }));
  expect(pick(ctx, 10, {}, only)).toHaveLength(10);
});

test('counting and stopping are seldom, drawing comes in every second game, and nothing takes over', () => {
  const { ctx } = table(['A']), makers = makersFor(ctx);
  for (const count of LENGTHS) {
    const games = Array.from({ length: 400 }, () => pick(ctx, count, makers).map(sortOf)), share = (...sorts: string[]) => games.filter((g) => g.some((s) => sorts.includes(s))).length / games.length;
    expect(Math.abs(share('draw') - 0.5)).toBeLessThan(0.1);
    expect(Math.abs(share('amount', 'seconds') - 0.25)).toBeLessThan(0.1);
    for (const g of games) {
      expect(g.includes('amount') && g.includes('seconds')).toBe(false);
      for (const s of ['country', 'age', 'sound', 'word', 'draw']) expect(g.filter((x) => x === s).length, s).toBeLessThanOrEqual(3);
    }
  }
});

test('the newest questions come first, then the others that are new to this group', () => {
  const { ctx } = table(['A']), pool = Array.from({ length: 30 }, (_, i) => ({ ...number, id: `n${i}` }));
  ctx.seen = new Set(['n1', 'n20']);
  const ids = pilesOf(ctx, 10, {}, pool, new Set(Array.from({ length: 10 }, (_, i) => `n${i}`))).get('number')!.map((q) => q.id);
  expect(ids.slice(0, 9).sort()).toEqual(['n0', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n9']);
  expect(ids.slice(-2)).toEqual(['n1', 'n20']);
});

test('what was seen comes only when there is nothing new, the oldest first', () => {
  const { ctx } = table(['A']);
  const pool = Array.from({ length: 12 }, (_, i) => ({ ...number, id: `n${i}` }));
  ctx.seen = new Set(['n3', 'n4', 'n5']);
  const ids = pick(ctx, 10, {}, pool).map((q) => q.id);
  expect(ids).toContain('n3');
  expect(ids).not.toContain('n4');
  expect(ids).not.toContain('n5');
});

test('nobody has a time limit, and it goes on once everybody is done', () => {
  const { state, wait, send, move } = table(['A', 'B'], [number, share]);
  move('B', { t: 'next' });
  expect(state.phase).toBe('intro');
  move('A', { t: 'next' });
  wait(3600_000);
  expect(state.phase).toBe('ask');
  send('A', 500);
  wait(3600_000);
  expect(state.phase).toBe('ask');
  send('B', 600);
  wait(500);
  expect(state.phase).toBe('ask');
  wait(TIME.settle);
  expect(state.phase).toBe('show');
});

test('a guess can be changed until everybody is done, and changing it makes everybody wait', () => {
  const { ctx, state, wait, send, move } = table(['A', 'B'], [number]);
  wait(TIME.intro + 500);
  send('A', 500);
  move('A', { t: 'edit' });
  send('B', 700);
  wait(LONG);
  expect(state.phase).toBe('ask');
  expect((guess.phone(state, 'A', ctx) as { mine: unknown }).mine).toBe(500);
  send('A', 533);
  wait(TIME.settle + 500);
  expect(state.phase).toBe('show');
  send('A', 1);
  expect(state.guesses.A).toBe(533);
});

test('nobody waits for ever for a phone that is gone', () => {
  const { ctx, state, players, wait, send, move } = table(['A', 'B', 'C'], [number, share, number]);
  wait(TIME.intro + 500);
  players[1]!.here = false;
  send('A', 500);
  send('C', 500);
  // The host may go on right away
  expect((guess.phone(state, 'A', ctx) as { skip: boolean }).skip).toBe(true);
  expect((guess.phone(state, 'C', ctx) as { skip: boolean }).skip).toBe(false);
  move('C', { t: 'skip' });
  expect(state.phase).toBe('ask');
  wait(TIME.gone + 500);
  expect(state.phase).toBe('show');
  while (state.at === 0) wait(250);
  // Next time nobody waits at all
  send('A', 50);
  send('C', 50);
  wait(TIME.settle + 500);
  expect(state.phase).toBe('show');
  while (state.at === 1) wait(250);
  // Back again, so they count again
  players[1]!.here = true;
  wait(500);
  send('A', 500);
  send('C', 500);
  wait(LONG);
  expect(state.phase).toBe('ask');
  expect((guess.phone(state, 'A', ctx) as { skip: boolean }).skip).toBe(true);
  move('A', { t: 'skip' });
  expect(state.phase).toBe('show');
});

test('nonsense from a browser is ignored', () => {
  const { state, wait, send, move } = table(['A'], [number, place, year]);
  wait(TIME.intro + 500);
  for (const v of [0, -5, 1.5, 1e9, '12', null, undefined, NaN, {}, []]) send('A', v);
  for (const m of [null, 5, 'x', {}, { t: 'guess' }, { t: '__proto__' }]) move('A', m);
  move('nobody', { t: 'guess', value: 5 });
  expect(state.guesses).toEqual({});
  state.at = 1;
  for (const v of [5, { lat: 100, lon: 0 }, { lat: 1 }, { lat: NaN, lon: 0 }]) send('A', v);
  expect(state.guesses).toEqual({});
  send('A', { lat: 1, lon: 2, name: 'more' });
  expect(state.guesses.A).toEqual({ lat: 1, lon: 2 });
  state.at = 2;
  state.guesses = {};
  send('A', 2090);
  send('A', 12);
  expect(state.guesses).toEqual({});
});

test('no answer is in any view before it is revealed', () => {
  const strange = [
    { ...number, answer: 424_242, fact: 'FACT' }, { ...year, year: 1377, fact: 'FACT' },
    { ...place, lat: 12.3456, lon: 65.4321, name: 'SECRET', fact: 'FACT' }, { ...amount, answer: 137, seed: 987_654 },
  ];
  // 987654 is what the picture is made from, whoever has it has the number as well
  const secrets = ['987654', '424242', '1377', '12.3456', '65.4321', 'SECRET', 'FACT', 'example', 'https:'];
  const { ctx, state, wait, send } = table(['A', 'B'], strange);
  let revealed = 0;
  for (let i = 0; i < 4000 && state.phase !== 'end'; i++) {
    wait(250);
    const answered = state.phase === 'show' && state.step >= 1, tv = JSON.stringify(guess.screen(state, ctx));
    const phones = ['A', 'B'].map((p) => JSON.stringify(guess.phone(state, p, ctx)));
    if (answered) { revealed++; continue; }
    for (const s of secrets) { if (!(s === 'example' && state.questions[state.at]!.kind === 'amount')) expect(tv).not.toContain(s); phones.forEach((p) => expect(p).not.toContain(s)); }
    // What is drawn are places in the picture, one of them may be 137 by chance
    [tv, ...phones].forEach((p) => expect(p.replace(/"at":\[\[.*?\]\]/, '')).not.toContain('137'));
    // Nobody learns what the others have guessed before everybody is done
    if (state.phase === 'ask') {
      const value = state.questions[state.at]!.kind === 'place' ? { lat: 1.111, lon: 2.222 } : 1888;
      if (i % 3 === 0) send('A', value);
      if (i % 40 === 0) send('B', value);
      if (state.guesses.A) { expect(JSON.stringify(guess.screen(state, ctx))).not.toMatch(/1888|1\.111/); if (!state.guesses.B) expect(JSON.stringify(guess.phone(state, 'B', ctx))).not.toMatch(/1888|1\.111/); }
    }
  }
  expect(state.phase).toBe('end');
  expect(revealed).toBeGreaterThan(20);
});

const DRAWING = [[10, 10, 90, 10, 90, 90, 10, 90, 10, 10]];

test('no kind tells its answer too early', () => {
  const { ctx, state, wait, send } = table(['A', 'B'], [{ ...age, answer: 97, fact: 'FACT' }, { ...sound, fact: 'FACT' }, { ...word, answer: 'SECRET', fact: 'FACT' }, { ...country, fact: 'FACT' }, draw,
    { ...anthem, fact: 'FACT' }, { ...music, year: 1797, fact: 'FACT' }, { ...order, things: order.things.map((t) => ({ ...t, shown: 'SECRET' })), fact: 'FACT' }, { ...close, fact: 'FACT' }]);
  const guesses: Record<string, unknown> = { age: 55, sound: 'Eule', word: 'Mond', country: 'BR', draw: DRAWING, year: 1888, order: START, close: 'Waffel' };
  const revealed = new Set<string>(), right = rightOrder(order);
  for (let i = 0; i < 4000 && state.phase !== 'end'; i++) {
    wait(250);
    if ((state.phase as string) === 'end') break;
    const q = state.questions[state.at]!, tv = guess.screen(state, ctx) as { question: { shape?: string; visible?: boolean } }, phones = ['A', 'B'].map((p) => JSON.stringify(guess.phone(state, p, ctx)));
    if (state.phase === 'show' && state.step >= 1) { revealed.add(q.kind); continue; }
    for (const view of [JSON.stringify(tv), ...phones]) expect(view).not.toMatch(/FACT|SECRET|"answer":[^n]|example|https:|Niemand|97|PE|Peru|CL|weight/);
    for (const view of [JSON.stringify(tv), ...phones]) expect(view).not.toContain(right);
    // The shape is there for some seconds only, on a phone exactly as long as on the TV
    if (q.kind === 'draw' && state.phase !== 'intro') expect(tv.question.shape).toBe(tv.question.visible ? 'star' : undefined);
    phones.forEach((p) => expect(p.includes('star')).toBe(tv.question?.shape === 'star'));
    if (state.phase === 'ask') { send('A', guesses[q.kind]); if (i % 40 === 0) send('B', guesses[q.kind]); }
  }
  expect(state.phase).toBe('end');
  expect([...revealed].sort()).toEqual(['age', 'close', 'country', 'draw', 'order', 'sound', 'word', 'year']);
});

test('the order of the answers to choose from says nothing', () => {
  const first = Array.from({ length: 200 }, (_, i) => {
    const { ctx, state } = table(['A'], [{ ...sound, id: `s${i}` }]);
    state.phase = 'ask';
    const phone = guess.phone(state, 'A', ctx) as { question: { options: string[] } }, tv = guess.screen(state, ctx) as { question: { options: string[] } };
    expect(phone.question.options).toEqual(tv.question.options);
    return phone.question.options.indexOf('Specht');
  });
  for (const at of [0, 1, 2, 3]) expect(first.filter((x) => x === at).length).toBeGreaterThan(25);
});

test('nonsense is ignored in every kind', () => {
  for (const q of [age, country, anthem, music, sound, word, draw, seconds, order, close]) {
    const { state, wait, send } = table(['A'], [q]);
    wait(TIME.intro + 7000);
    for (const v of [0, -1, 1e9, '', '   ', 'x'.repeat(5000), null, undefined, NaN, {}, [], ['0', '1', '2', '3'], [[]], [['a', 'b']], [[1, 2, NaN, 4]], [Array(5000).fill(1)], { lat: 1, lon: 2 }]) send('A', v);
    if (q.kind === 'order') for (const v of ['0012', '012', '01234', '1234', 123]) send('A', v);
    expect(state.guesses, q.kind).toEqual({});
  }
});

test('what was stopped stays, and only the host can hear a sound again', () => {
  const { ctx, state, wait, send, move } = table(['A', 'B'], [seconds, sound]);
  wait(TIME.intro + 500);
  send('A', 6.8);
  send('A', 7);
  move('A', { t: 'edit' });
  move('A', { t: 'hear' });
  expect([state.guesses.A, state.again]).toEqual([6.8, 0]);
  expect(guess.phone(state, 'A', ctx)).toMatchObject({ change: false, hear: false });
  send('B', 9);
  while (state.at === 0) wait(250);
  move('B', { t: 'hear' });
  expect(state.again).toBe(0);
  move('A', { t: 'hear' });
  expect(state.again).toBe(1);
  expect(guess.screen(state, ctx)).toMatchObject({ again: 1 });
  send('A', 'Eule');
  send('B', 'Taube');
  while (state.phase === 'ask' || state.step < 2) wait(250);
  // Wrong is wrong, there is no closest one
  expect(state.points).toMatchObject({ A: expect.any(Number) });
  expect((guess.phone(state, 'A', ctx) as { result: { points: number } }).result.points).toBe(0);
});

test('an outline is gone before the map is there, a flag stays', () => {
  const outline: Question = { ...country, show: 'outline' }, { state, ctx, wait } = table(['A'], [outline]), seen = () => [guess.screen(state, ctx), guess.phone(state, 'A', ctx)].map((v) => (v as { question: { picture?: string; visible?: boolean } }).question);
  wait(TIME.intro + 500);
  for (const view of seen()) expect(view).toMatchObject({ visible: true, picture: hash('PE'), show: 'outline' });
  wait(8000);
  for (const view of seen()) { expect(view.visible).toBe(false); expect(view.picture).toBeUndefined(); }
  guess.move(state, 'A', { t: 'guess', value: 'BR' }, ctx);
  while (state.phase === 'ask') wait(250);
  expect(seen()[0]!.picture).toBe(hash('PE'));
});

test('a language of several countries is right in each of them, and only the TV gets the recording', () => {
  const { state, ctx, wait, send } = table(['A', 'B', 'C'], [anthem]);
  wait(TIME.intro + 500);
  expect((guess.screen(state, ctx) as { question: object }).question).toMatchObject({ sound: hash('example.mp3') });
  for (const view of ['A', 'B'].map((p) => guess.phone(state, p, ctx) as { question: object; hear: boolean })) expect(view.question).not.toHaveProperty('sound');
  expect(['A', 'B'].map((p) => (guess.phone(state, p, ctx) as { hear: boolean }).hear)).toEqual([true, false]);
  send('A', 'PE'); send('B', 'CL'); send('C', 'BO');
  while (state.phase === 'ask') wait(250);
  expect(state.points).toEqual({ A: 100, B: 100, C: 60 });
});

test('an order is worth more the more of it is right, and as it is at first says nothing', () => {
  const at: number[] = [];
  for (let i = 0; i < 400; i++) {
    const q = { ...order, id: `order-${i}` }, all = Array.from('0123').flatMap((a) => Array.from('0123').flatMap((b) => Array.from('0123').flatMap((c) => Array.from('0123').map((d) => a + b + c + d)))).filter((g) => new Set(g).size === 4);
    const points = all.map((g) => orderPoints(q, g));
    expect(all.filter((_, n) => points[n] === 100)).toEqual([rightOrder(q)]);
    expect(orderPoints(q, Array.from(rightOrder(q)).reverse().join(''))).toBe(0);
    expect(orderPoints(q, START)).toBe(25);
    expect(points.reduce((a, b) => a + b, 0) / 24).toBeLessThan(40);
    at.push(mixed(q).indexOf(0));
  }
  for (const place of [0, 1, 2]) expect(at.filter((x) => x === place).length).toBeGreaterThan(40);
  const { state, ctx, wait, send } = table(['A', 'B'], [order]), right = rightOrder(order);
  wait(TIME.intro + 500);
  const { options } = (guess.phone(state, 'A', ctx) as { question: { options: string[] } }).question;
  expect(Array.from(right, (i) => options[Number(i)])).toEqual(['Maus', 'Katze', 'Pferd', 'Elefant']);
  send('A', right);
  send('B', right[1]! + right[0]! + right.slice(2));
  while (state.phase === 'ask' || state.step < 1) wait(250);
  expect(state.points).toEqual({ A: 100, B: 75 });
  expect(guess.screen(state, ctx)).toMatchObject({ answer: { value: right, shown: ['20 Gramm', '4 Kilo', '500 Kilo', '5 Tonnen'] } });
});

test('whoever wants to see more of a picture sees it alone, and gets fewer points', () => {
  const { state, ctx, wait, send, move } = table(['A', 'B', 'C', 'D'], [close, number]);
  const picture = (who?: string) => ((who ? guess.phone(state, who, ctx) : guess.screen(state, ctx)) as { question: { picture: string } }).question.picture, stage = (n: number) => hash(`example-${n}.webp`);
  const hint = (who: string) => (guess.phone(state, who, ctx) as { hint: number | null }).hint;
  wait(TIME.intro + 500);
  expect([hint('A'), picture('A'), picture()]).toEqual([70, stage(1), stage(1)]);
  move('A', { t: 'hint' });
  expect([hint('A'), hint('B'), picture('A'), picture('B'), picture()]).toEqual([40, 70, stage(2), stage(1), stage(1)]);
  move('A', { t: 'hint' }); move('A', { t: 'hint' }); move('B', { t: 'hint' }); move('D', { t: 'hint' });
  expect([hint('A'), picture('A')]).toEqual([null, stage(3)]);
  send('B', 'Erdbeere');
  // Sent is sent, more of it only for whoever changes their answer
  move('B', { t: 'hint' });
  expect([hint('B'), picture('B')]).toEqual([null, stage(2)]);
  send('A', 'Erdbeere'); send('C', 'Erdbeere'); send('D', 'Waffel');
  while (state.phase === 'ask') wait(250);
  expect(picture()).toBe(stage(1));
  while (state.step < 1) wait(250);
  expect(picture()).toBe(stage(3));
  expect(state.points).toEqual({ A: 40, B: 70, C: 100, D: 0 });
  while (state.at === 0) wait(250);
  expect(hint('A')).toBeNull();
  // Begun before there were any hints
  delete state.hints;
  move('A', { t: 'hint' });
  expect(() => guess.phone(state, 'A', ctx)).not.toThrow();
});

test('points: at most 100 for a question a whole game ends by itself', () => {
  const { ctx, state, wait } = table(['A', 'B'], Array.from({ length: 10 }, (_, i) => ({ ...number, id: `n${i}` })));
  expect(guess.result(state)).toBeNull();
  for (let i = 0; i < 4000 && state.phase !== 'end'; i++) {
    wait(250);
    if (state.phase === 'ask') { guess.move(state, 'A', { t: 'guess', value: 533 }, ctx); guess.move(state, 'B', { t: 'guess', value: 1066 }, ctx); }
    Object.values(state.points).forEach((p) => expect(p).toBeLessThanOrEqual(ROUND_POINTS));
  }
  expect(guess.result(state)).toEqual({ A: 1000, B: 460 });
  expect(guess.phone(state, 'B', ctx)).toMatchObject({ rank: 2, total: 460 });
});

test('somebody who comes in the middle plays from there on', () => {
  const { ctx, state, players, wait, send } = table(['A'], [number, share]);
  wait(TIME.intro + 500);
  players.push({ id: 'B', name: 'B', color: 1, look: 'dog', here: true });
  send('A', 500);
  wait(LONG);
  expect(state.phase).toBe('ask');
  send('B', 500);
  wait(TIME.settle + 500);
  expect(state.phase).toBe('show');
  // And somebody who leaves does not stop anybody
  while (state.at === 0) wait(250);
  players.pop();
  send('A', 500);
  wait(TIME.settle + 500);
  expect(state.phase).toBe('show');
  expect(() => guess.screen(state, ctx)).not.toThrow();
});

/** A game with a time limit, at its first question */
function timed(names: string[], questions: Question[], limit = 30) {
  const all = table(names, questions);
  Object.assign(all.state, { limit });
  all.wait(TIME.intro + 500);
  const left = (who?: string) => ((who ? guess.phone(all.state, who, all.ctx) : guess.screen(all.state, all.ctx)) as { left: number | null }).left;
  const draft = (who: string, value: unknown) => all.move(who, { t: 'draft', value });
  return { ...all, left, draft };
}

test('the host may choose a time limit, and nothing else counts as one', () => {
  const { ctx } = table(['A']), of = (option: unknown) => { const s = guess.start(ctx, option) as State; return [s.questions.length, s.limit]; };
  expect(of({ length: 10, limit: 30 })).toEqual([10, 30]);
  expect(of({ limit: 90 })).toEqual([USUAL, 90]);
  expect(of(20)).toEqual([20, 0]);
  for (const nonsense of [{ limit: 1 }, { limit: '30' }, { limit: -5 }, null, [], { length: {} }]) expect(of(nonsense)).toEqual([USUAL, 0]);
});

test('only the kinds that are switched on come, each alone gives a game, and nonsense means all of them', () => {
  const { ctx } = table(['A']), kinds = (option: unknown) => new Set((guess.start(ctx, option) as State).questions.map((q) => q.kind));
  for (const kind of ['number', 'year', 'place', 'country', 'age', 'sound', 'word', 'draw', 'seconds', 'amount']) for (const length of LENGTHS) {
    const { questions } = guess.start(ctx, { length, kinds: [kind] }) as State;
    expect(questions.length, kind).toBeGreaterThanOrEqual(10);
    expect(new Set(questions.map((q) => q.kind))).toEqual(new Set([kind]));
  }
  expect(Array.from(kinds({ kinds: ['age', 'word', 'nonsense'] })).sort()).toEqual(['age', 'word']);
  for (const kinds of [[], ['nonsense'], 'age', null, {}]) expect(new Set((guess.start(ctx, { length: 20, kinds }) as State).questions.map((q) => q.kind)).size).toBeGreaterThan(4);
});

test('when the time is over, what is typed counts, sent or not, also from a phone that has fallen asleep', () => {
  const { state, players, wait, send, move, draft, left, ctx } = timed(['A', 'B', 'C', 'D', 'E'], [number, share]);
  expect(left()).toBe(30);
  draft('A', 400);
  draft('B', 45);
  draft('B', 450);
  players[1]!.here = false;
  // C changes their guess and has deleted everything: the old one stays. D changes it and is not finished.
  send('C', 500);
  move('C', { t: 'edit' });
  draft('C', 7);
  draft('C', null);
  send('D', 500);
  draft('D', 1);
  move('D', { t: 'edit' });
  draft('D', 600);
  expect(JSON.stringify(guess.screen(state, ctx))).not.toMatch(/400|450|600/);
  expect(guess.phone(state, 'A', ctx)).toMatchObject({ mine: null, draft: 400 });
  expect(JSON.stringify(guess.phone(state, 'E', ctx))).not.toMatch(/400|450|600/);
  wait(20_000);
  expect([left(), left('A')]).toEqual([10, 10]);
  wait(10_000);
  expect([state.phase, left()]).toEqual(['ask', 0]);
  // On its way when the time was over
  draft('A', 420);
  wait(TIME.late + 250);
  expect(state.phase).toBe('show');
  expect(state.guesses).toEqual({ A: 420, B: 450, C: 500, D: 600 });
  while (state.step < 2) wait(250);
  expect(guess.phone(state, 'E', ctx)).toMatchObject({ result: null, limit: true, total: 0 });
  while (state.at === 0) wait(250);
  expect([left(), state.drafts]).toEqual([30, {}]);
});

test('with a time limit it goes on as soon as everybody is done, and also when nobody has answered', () => {
  const { state, wait, send } = timed(['A', 'B'], [number, share]);
  send('A', 500);
  send('B', 500);
  wait(TIME.settle + 500);
  expect(state.phase).toBe('show');
  while (state.at === 0) wait(250);
  wait(30_000 + TIME.late + 500);
  expect([state.phase, state.guesses]).toEqual(['show', {}]);
  while (state.phase !== 'end') wait(250);
});

test('the time runs from when it can be answered, a sound played again does not add any', () => {
  const heard = timed(['A'], [{ ...sound, seconds: 8 }]);
  expect(heard.left()).toBeNull();
  heard.wait(8000 + TIME.beforeSound);
  expect(heard.left()).toBe(30);
  heard.wait(5000);
  heard.move('A', { t: 'hear' });
  heard.wait(5000);
  expect(heard.left()).toBe(20);
  const counted = timed(['A'], [amount]);
  while ((guess.phone(counted.state, 'A', counted.ctx) as { question: { visible: boolean } }).question.visible) { expect(counted.left()).toBeNull(); counted.wait(250); }
  expect(counted.left()).toBeGreaterThanOrEqual(29);
});

test('while all phones are gone the time stands still, without a limit nothing is kept that was not sent', () => {
  const { ctx, state, wait, left } = timed(['A'], [number]);
  wait(10_000);
  ctx.now += 3600_000;
  wait(1000);
  expect(state.phase).toBe('ask');
  expect(left()).toBeGreaterThan(12);
  const free = timed(['A'], [number], 0);
  free.draft('A', 400);
  expect([free.state.drafts, free.left()]).toEqual([{}, null]);
  free.wait(3600_000);
  expect(free.state.phase).toBe('ask');
});

test('a phone can show what is on the TV, as long as it is there, and never learns how many it is', () => {
  const look = (q: Question) => {
    const { state, ctx, wait } = table(['A'], [q]);
    const views = () => [guess.screen(state, ctx), guess.phone(state, 'A', ctx)].map((v) => (v as { question: Record<string, unknown> | null }).question!);
    wait(TIME.intro + 500);
    return { views, wait, state };
  };
  for (const q of [age, country, close, { ...place, picture: age.picture }, { ...year, picture: age.picture }]) {
    const [tv, phone] = look(q).views();
    expect(phone!.picture, q.kind).toBeTruthy();
    expect([phone!.picture, phone!.show]).toEqual([tv!.picture, tv!.show]);
    expect(String(phone!.picture)).toMatch(/^[0-9a-z]+$/);
  }
  const { views, wait, state } = look({ ...amount, what: 'geese', answer: 137, seed: 987_654 }), drawn = views()[1]!.drawn as { at: number[][] };
  expect(views()[0]!.drawn).toBe(drawn);
  expect(Object.keys(drawn).sort()).toEqual(['at', 'size', 'what']);
  expect(drawn.at).toHaveLength(137);
  while (views()[0]!.visible) { expect(views()[1]!.drawn).toBe(drawn); wait(250); }
  expect(views()[1]!.drawn).toBeUndefined();
  expect(state.phase).toBe('ask');
});
