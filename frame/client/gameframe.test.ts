import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { connect, type Page } from '../../sdk/connect';
import { result, start } from '../../sdk/examples';
import { GameFrame, type Around } from './gameframe';

const ORIGIN = 'https://couchgames.maxkroner.de';

/** The lobby and a game that talk to each other as they do through postMessage, without a browser */
function both() {
  type Listener = (e: MessageEvent) => void;
  const inLobby = new Set<Listener>(), inGame = new Set<Listener>(), said: string[] = [];
  const event = (data: unknown, source: unknown): MessageEvent => ({ data: structuredClone(data), origin: ORIGIN, source } as MessageEvent);
  const lobbyWindow = { postMessage: (m: unknown) => { for (const l of inLobby) l(event(m, gameWindow)); } };
  const gameWindow = { postMessage: (m: unknown) => { for (const l of inGame) l(event(m, lobbyWindow)); } };
  const around: Around = { addEventListener: (_, l) => { inLobby.add(l); }, removeEventListener: (_, l) => { inLobby.delete(l); } };
  const page: Page = { parent: lobbyWindow, location: { hostname: 'game.example' }, addEventListener: (_, l) => { inGame.add(l); }, removeEventListener: (_, l) => { inGame.delete(l); } };
  const frame = new GameFrame(() => gameWindow, ORIGIN, {
    start, ready: (yes) => said.push(`ready ${yes}`), leave: (who) => said.push(`leave ${who ?? ''}`.trim()), playing: (on) => said.push(`playing ${on}`), result: (r) => said.push(`result ${r.match}`), code: () => said.push('code'), stuck: (yes) => said.push(`stuck ${yes}`),
  }, around);
  return { frame, said, page, stranger: (m: unknown) => { for (const l of inLobby) l(event(m, {})); }, silent: () => inGame.clear() };
}
beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

test('a game with the SDK gets its start, and what it says arrives', async () => {
  const { frame, said, page, stranger } = both(), game = (await connect({}, page))!;
  expect(game.start.visit).toBe(start().visit);
  game.ready();
  game.result(result());
  stranger({ couchgames: 1, t: 'leave' });
  game.leave();
  game.leave('me');
  game.playing(false);
  // Until a game says something else a match is running
  expect(said).toEqual(['ready false', 'playing true', 'ready true', `result ${result().match}`, 'leave', 'leave me', 'playing false']);
  const seen: number[] = [];
  game.on('group', (m) => seen.push(m.group.revision));
  frame.group({ ...start().group, revision: 50 }, []);
  expect(seen).toEqual([50]);
  frame.pause(true);
  expect(game.paused).toBe(true);
  // Loaded again while the lobby lies over it
  const again = (await connect({}, page))!;
  expect(again.paused).toBe(true);
  frame.close();
});

test('it only says that something is wrong while nothing is heard, and takes it back', async () => {
  const { frame, said, page, silent } = both();
  await vi.advanceTimersByTimeAsync(14_000);
  expect(said).toEqual([]);
  await vi.advanceTimersByTimeAsync(2000);
  expect(said).toEqual(['stuck true']);
  const game = (await connect({}, page))!;
  game.ready();
  expect(said.slice(1)).toEqual(['ready false', 'playing true', 'stuck false', 'ready true']);
  // It answers the ping by itself
  await vi.advanceTimersByTimeAsync(120_000);
  expect(said).toHaveLength(5);
  silent();
  await vi.advanceTimersByTimeAsync(20_000);
  expect(said[5]).toBe('stuck true');
  frame.close();
});

test('a phone that has slept has not waited', async () => {
  const { frame, said } = both();
  await vi.advanceTimersByTimeAsync(10_000);
  vi.setSystemTime(Date.now() + 600_000);
  await vi.advanceTimersByTimeAsync(10_000);
  expect(said).toEqual([]);
  frame.close();
});

test('a controller that is unplugged is something else than one with nothing pressed', async () => {
  const { frame, page } = both(), game = (await connect({}, page))!, heard: unknown[] = [];
  game.on('pad', ({ buttons, axes }) => heard.push([buttons.length, axes.length]));
  const person = game.seats[0]!.person;
  frame.pad(person, { buttons: 0, axes: [0, 0, 0, 0] });
  frame.pad(person, null);
  expect(heard).toEqual([[17, 4], [0, 0]]);
});
