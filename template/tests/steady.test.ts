/**
 * Nothing that is drawn shakes, jumps or flickers, at any picture rate. Plays without a browser and without a clock:
 * https://github.com/couchgames-gg/couchgames/blob/main/docs/check.md
 */
import { check, textOf, type Subject } from 'couchgames-sdk/check';
import { expect, test } from 'vitest';
import { begin, COIN, SIZE, step } from '../src/rules';

/** The same row of numbers for the same seed */
const numbers = (seed: number) => () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };

const subject: Subject = {
  name: 'mygame',
  step: 1000 / 60,
  begin({ seed }) {
    const random = numbers(seed), match = begin(['ada', 'ben'], random);
    let coin = match.coin, coins = 1;
    // Everybody runs to the coin
    const go = (seconds: number): void => {
      step(match, new Map(match.players.map((p) => [p.id, { x: match.coin.x - p.x, y: match.coin.y - p.y }])), seconds, random);
      if (match.coin !== coin) { coin = match.coin; coins++; }
    };
    return {
      step: () => go(1 / 60),
      state: () => match,
      // Where src/draw.ts draws them. As soon as it moves something by itself, take the places from there.
      picture(seconds) {
        const before = coins;
        go(seconds);
        return { events: coins > before ? [{ name: 'taken' }] : [], things: [{ id: `coin ${coins}`, kind: 'coin', at: [coin.x, coin.y], size: COIN * 2 }, ...match.players.map((p) => ({ id: p.id, kind: 'player', at: [p.x, p.y], size: SIZE * 2, text: `${p.coins}` }))] };
      },
    };
  },
  plays: { 'a match': { game: 'mygame', version: '1', seed: 5, steps: 600, inputs: [] } },
  kinds: { player: {}, coin: {} },
  exceptions: [
    { rule: 'suddenly-gone', kind: 'coin', on: 'taken', reason: 'somebody has it' },
    { rule: 'suddenly-there', kind: 'coin', on: 'taken', reason: 'the next one is somewhere else at once' },
  ],
};

test('nothing looks wrong at any picture rate', async () => {
  const report = await check(subject);
  expect(report.findings.length, textOf(report, subject)).toBe(0);
});
