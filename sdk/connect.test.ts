import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { connect, type ConnectOptions, type Lobby, type Page } from './connect';
import { fromGame, type GameMessage } from './contract';
import { person, SECRET, start } from './examples';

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
  lobby.over({ finished: true, together: false, rounds: 2, points: { p1: 120, p2: 200 } });
  lobby.leave();
  expect(l.got).toEqual([
    { message: { t: 'hello', contract: 1 }, to: '*' }, { message: { t: 'ready' }, to: REAL },
    { message: { t: 'over', finished: true, together: false, rounds: 2, points: { p1: 120, p2: 200 } }, to: REAL }, { message: { t: 'leave' }, to: REAL },
  ]);
});

test('nobody else can start it: not another page, not another window, not something broken', async () => {
  const l = new PretendedLobby(), coming = connect({ wait: 500 }, l.page);
  l.say(start(), { origin: 'https://evil.example' });
  l.say(start(), { origin: 'http://localhost:5173' });
  l.say(start(), { source: {} });
  l.say({ ...start(), match: 'x' });
  l.say({ t: 'stop' });
  vi.advanceTimersByTime(500);
  expect(await coming).toBeNull();
  expect(l.said).toEqual(['hello']);
});

test('nobody else is heard later either', async () => {
  const l = new PretendedLobby(), lobby = await l.started({ lobbies: [REAL, 'https://other.example'] });
  l.say({ t: 'stop' }, { origin: 'https://other.example' });
  l.say({ t: 'stop' }, { source: {} });
  l.say({ t: 'ping' }, { origin: 'https://other.example' });
  expect(lobby.stopping).toBe(false);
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

test('pause and stop can be asked for, and are told once', async () => {
  const l = new PretendedLobby(), lobby = await l.started(), told: string[] = [];
  l.say({ t: 'pause', on: true });
  expect(lobby.paused).toBe(true);
  lobby.on('pause', (m) => told.push(`pause ${m.on}`));
  lobby.on('stop', () => { told.push('stop'); lobby.over({ finished: false, together: false, rounds: 0, points: {} }); });
  l.say({ t: 'pause', on: true });
  l.say({ t: 'pause', on: false });
  l.say({ t: 'stop' });
  l.say({ t: 'stop' });
  expect(told).toEqual(['pause false', 'stop']);
  expect(lobby.stopping).toBe(true);
  expect(l.said).toEqual(['hello', 'over']);
});

test('answers a ping by itself, and gives controllers on', async () => {
  const l = new PretendedLobby(), lobby = await l.started(), pads: unknown[] = [];
  lobby.on('pad', (m) => pads.push(m.axes));
  l.say({ t: 'ping' });
  l.say({ t: 'pad', person: 'p1', buttons: [1], axes: [0, -1] });
  expect(l.said).toEqual(['hello', 'pong']);
  expect(pads).toEqual([[0, -1]]);
});

test('a second start changes nothing, and neither does a second result', async () => {
  const l = new PretendedLobby(), lobby = await l.started();
  l.say({ ...start(), match: `other-${SECRET}` });
  expect(lobby.start.match).toBe(start().match);
  lobby.over({ finished: true, together: false, rounds: 1, points: { p1: 50 } });
  lobby.over({ finished: false, together: false, rounds: 1, points: {} });
  expect(l.said).toEqual(['hello', 'over']);
});

test('a wrong result is noticed by whoever writes the game', async () => {
  const l = new PretendedLobby(), lobby = await l.started();
  expect(() => lobby.over({ finished: true, together: false, rounds: 1, points: { p1: 500 } })).toThrow(/between 0 and 100/);
  expect(l.said).toEqual(['hello']);
});
