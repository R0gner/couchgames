import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { connect, lobbyLink, type ConnectOptions, type Lobby, type Page } from './connect';
import { fromGame, type GameMessage } from './contract';
import { person, result, SECRET, start } from './examples';

const REAL = 'https://couchgames.maxkroner.de';

/** A lobby with a game in its frame, without a browser */
class PretendedLobby {
  readonly got: { message: GameMessage | null; to: string }[] = [];
  readonly window = { postMessage: (data: unknown, to: string) => { this.got.push({ message: fromGame(structuredClone(data)), to }); } };
  private listeners = new Set<(e: MessageEvent) => void>();
  readonly page: Page;
  constructor(readonly origin = REAL, hostname = 'game.example') {
    this.page = {
      parent: this.window, location: { hostname },
      addEventListener: (_, l) => { this.listeners.add(l); }, removeEventListener: (_, l) => { this.listeners.delete(l); },
    };
  }
  get listening(): number { return this.listeners.size; }
  get said(): (string | undefined)[] { return this.got.map((g) => g.message?.t); }
  say(message: object, { origin = this.origin, source = this.window as unknown } = {}): void {
    for (const l of Array.from(this.listeners)) l({ data: structuredClone({ couchgames: 1, ...message }), origin, source } as MessageEvent);
  }
  async started(options?: ConnectOptions): Promise<Lobby> {
    const coming = connect(options, this.page);
    this.say(start());
    return (await coming)!;
  }
}

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

test('without a lobby there is none, at once', async () => {
  const page = { location: { hostname: 'game.example' }, addEventListener() {}, removeEventListener() {} } as unknown as { parent: unknown };
  page.parent = page;
  expect(await connect({}, page as Page)).toBeNull();
});

test('in the frame of a page that says nothing the game is on its own after a while', async () => {
  const l = new PretendedLobby(), coming = connect({ wait: 500 }, l.page);
  vi.advanceTimersByTime(500);
  expect(await coming).toBeNull();
  expect(l.listening).toBe(0);
});

test('says hello, is started, and then only talks to this lobby', async () => {
  const l = new PretendedLobby(), lobby = await l.started();
  expect(lobby.start).toEqual(start());
  lobby.ready();
  lobby.result(result());
  lobby.leave();
  lobby.leave('everybody');
  lobby.playing(false);
  expect(l.got).toEqual([
    { message: { t: 'hello', contract: 1 }, to: '*' }, { message: { t: 'ready' }, to: REAL },
    { message: { t: 'result', ...result() }, to: REAL }, { message: { t: 'leave' }, to: REAL }, { message: { t: 'leave', who: 'everybody' }, to: REAL },
    { message: { t: 'playing', on: false }, to: REAL },
  ]);
});

test('nobody else can start it: not another page, not another window, not something broken', async () => {
  const l = new PretendedLobby(), coming = connect({ wait: 500 }, l.page);
  l.say(start(), { origin: 'https://evil.example' });
  l.say(start(), { origin: 'http://localhost:5173' });
  l.say(start(), { source: {} });
  l.say({ ...start(), visit: 'x' });
  l.say({ t: 'pause', on: true });
  vi.advanceTimersByTime(500);
  expect(await coming).toBeNull();
  expect(l.said).toEqual(['hello']);
});

test('nobody else is heard later either', async () => {
  const l = new PretendedLobby(), lobby = await l.started({ lobbies: [REAL, 'https://other.example'] });
  l.say({ t: 'pause', on: true }, { origin: 'https://other.example' });
  l.say({ t: 'pause', on: true }, { source: {} });
  l.say({ t: 'ping' }, { origin: 'https://other.example' });
  expect(lobby.paused).toBe(false);
  expect(l.said).toEqual(['hello']);
});

test('a lobby on the same computer is only for a game that is there as well', async () => {
  expect(await new PretendedLobby('http://localhost:4000', '127.0.0.1').started()).toBeTruthy();
  const l = new PretendedLobby('http://localhost.evil.example', 'localhost'), coming = connect({ wait: 500 }, l.page);
  l.say(start());
  vi.advanceTimersByTime(500);
  expect(await coming).toBeNull();
});

test('knows who is there, and an old list does not replace a newer one', async () => {
  const l = new PretendedLobby(), lobby = await l.started(), seen: number[] = [], { group, seats } = start();
  const off = lobby.on('group', (m) => seen.push(m.group.people.length));
  const three = { ...group, revision: 5, host: 'p2', people: [...group.people, person('p3', 'Cem')] };
  l.say({ t: 'group', group: three, seats: [...seats, { person: 'p3', key: SECRET, input: 'controller', pad: null }] });
  l.say({ t: 'group', group: { ...group, revision: 4 }, seats });
  expect(seen).toEqual([3]);
  expect(lobby.group).toEqual(three);
  expect(lobby.seats).toHaveLength(2);
  off();
  l.say({ t: 'group', group: { ...three, revision: 6 }, seats });
  expect(seen).toEqual([3]);
  expect(lobby.group.revision).toBe(6);
});

test('pause can be asked for, and is told once', async () => {
  const l = new PretendedLobby(), lobby = await l.started(), told: string[] = [];
  l.say({ t: 'pause', on: true });
  expect(lobby.paused).toBe(true);
  lobby.on('pause', (m) => told.push(`pause ${m.on}`));
  l.say({ t: 'pause', on: true });
  l.say({ t: 'pause', on: false });
  expect(told).toEqual(['pause false']);
});

test('answers a ping by itself, and gives controllers on', async () => {
  const l = new PretendedLobby(), lobby = await l.started(), pads: unknown[] = [];
  lobby.on('pad', (m) => pads.push(m.axes));
  l.say({ t: 'ping' });
  l.say({ t: 'pad', person: 'p1', buttons: [1], axes: [0, -1] });
  expect(l.said).toEqual(['hello', 'pong']);
  expect(pads).toEqual([[0, -1]]);
});

test('a second start changes nothing, and a visit has as many results as they play matches', async () => {
  const l = new PretendedLobby(), lobby = await l.started();
  l.say({ ...start(), visit: `other-${SECRET}` });
  expect(lobby.start.visit).toBe(start().visit);
  for (const match of ['m-1', 'm-2']) lobby.result({ ...result(), match });
  expect(l.said).toEqual(['hello', 'result', 'result']);
});

test('a wrong result is noticed by whoever writes the game', async () => {
  const l = new PretendedLobby(), lobby = await l.started();
  expect(() => lobby.result({ ...result(), points: { p1: 500 } })).toThrow(/between 0 and 100/);
  expect(l.said).toEqual(['hello']);
});

test('a game can lead into the lobby', () => { expect(lobbyLink('morituri')).toBe('https://couchgames.maxkroner.de/#play=morituri'); });

test('the key of the lobby is passed on, but not while somebody writes', async () => {
  const l = new PretendedLobby(), keys: ((e: KeyboardEvent) => void)[] = [];
  const press = (code: string, more: object = {}, on: object = { tagName: 'CANVAS' }): void => keys.forEach((k) => k({ code, composedPath: () => [on], ...more } as unknown as KeyboardEvent));
  const coming = connect({}, { ...l.page, document: { addEventListener: (_, listener) => { keys.push(listener); } } });
  l.say(start());
  await coming;
  press('KeyH');
  expect(l.got.slice(1)).toEqual([{ message: { t: 'code' }, to: REAL }]);
  press('KeyJ');
  press('KeyH', { repeat: true });
  press('KeyH', { ctrlKey: true });
  press('KeyH', {}, { tagName: 'INPUT' });
  press('KeyH', {}, { tagName: 'DIV', isContentEditable: true });
  expect(l.said).toEqual(['hello', 'code']);
});
