import { expect, test } from 'vitest';
import { ROUND_POINTS, type Context, type PlayerInfo } from '../../frame/game';
import { FIGURES } from '../../frame/look';
import { LENGTHS, PLAN, USUAL, pick, sortOf } from './pick';
import { amount, number, place, share, year } from './questions/examples';
import { guess, type State } from './rules';
import { TIME } from './shared';
import type { Question } from './types';

const NOW = Date.UTC(2026, 11, 26);

function table(names: string[], questions?: Question[]) {
  let seed = 7;
  const seen = new Set<string>();
  const players: PlayerInfo[] = names.map((name, color) => ({ id: name, name, color, look: FIGURES[color]!, here: true }));
  const ctx: Context & { now: number } = {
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
  const makers = { amount: () => ({ ...amount, id: `a${ctx.random()}` }) };
  for (const count of LENGTHS) for (let game = 0; game < 100; game++) {
    const all = pick(ctx, count, makers), sorts = all.map(sortOf), kinds = all.map((q) => q.kind);
    expect(all).toHaveLength(count);
    expect(new Set(all.map((q) => q.id)).size).toBe(count);
    for (const s of sorts) expect(PLAN[s].on, s).toBe(true);
    for (const s of new Set(sorts)) expect(sorts.filter((x) => x === s).length).toBeLessThanOrEqual(PLAN[s].most ?? count);
    for (const s of [sorts[0]!, sorts[count - 1]!]) expect(PLAN[s].inside).toBeFalsy();
    expect(['number', 'place', 'year']).toContain(kinds[0]);
    kinds.slice(1).forEach((k, i) => expect(k).not.toBe(kinds[i]));
  }
  for (const [option, length] of [[20, 20], [10, 10], [undefined, USUAL], ['20', USUAL], [1e9, USUAL]] as const) {
    expect((guess.start(ctx, option) as State).questions).toHaveLength(length);
  }
  // Only one kind left: better the same again than no game
  const only = Array.from({ length: 12 }, (_, i) => ({ ...number, id: `n${i}` }));
  expect(pick(ctx, 10, {}, only)).toHaveLength(10);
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
  const secrets = ['424242', '1377', '12.3456', '65.4321', 'SECRET', 'FACT', 'example', 'https:'];
  const { ctx, state, wait, send } = table(['A', 'B'], strange);
  let revealed = 0;
  for (let i = 0; i < 4000 && state.phase !== 'end'; i++) {
    wait(250);
    const answered = state.phase === 'show' && state.step >= 1, tv = JSON.stringify(guess.screen(state, ctx));
    const phones = ['A', 'B'].map((p) => JSON.stringify(guess.phone(state, p, ctx)));
    // The TV draws the things to count, so it knows how many. The phones do not.
    phones.forEach((p) => expect(p).not.toContain('987654'));
    if (answered) { revealed++; continue; }
    for (const s of secrets) { if (!(s === 'example' && state.questions[state.at]!.kind === 'amount')) expect(tv).not.toContain(s); phones.forEach((p) => expect(p).not.toContain(s)); }
    phones.forEach((p) => expect(p).not.toContain('137'));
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
