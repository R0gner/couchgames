/** The connection of the SDK in real browsers, with a game that only counts. The way to the server is made longer, as from home. */
import { createServer as createHttp, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { createServer, type ViteDevServer } from 'vite';
import { WebSocketServer, type WebSocket } from 'ws';
import { maxPayload, serve, type Serving, type Ws } from '../../sdk/net/server';
import { unwrap, type Bytes } from '../../sdk/net/frames';
import { Counting, rulesOf } from '../../sdk/net/testing/world';

const ONE_WAY = 25;
let vite: ViteDevServer, http: Server, serving: Serving;
/** Everything a little later, in order */
const farther = (ws: WebSocket): Ws => {
  // Whatever was sent before the end still arrives, so the end is later as well
  let state: number = ws.OPEN;
  ws.on('close', () => { setTimeout(() => { state = ws.CLOSED; }, ONE_WAY); });
  return {
    get readyState() { return state; }, get bufferedAmount() { return ws.bufferedAmount; },
    send: (data) => { setTimeout(() => { if (ws.readyState === ws.OPEN) ws.send(data); }, ONE_WAY); },
    close: (code, why) => { setTimeout(() => ws.close(code, why), ONE_WAY); },
    terminate: () => ws.terminate(), ping: () => ws.ping(),
    on: (event: string, listener: (...all: never[]) => void) => ws.on(event, (...all: unknown[]) => { setTimeout(() => listener(...(all as never[])), ONE_WAY); }),
  };
};
test.beforeAll(async () => {
  vite = await createServer({ configFile: false, root: new URL('../../sdk/net', import.meta.url).pathname, server: { port: 0, host: '127.0.0.1' }, logLevel: 'error' });
  await vite.listen();
  serving = serve(rulesOf(), { build: 'test', watchdog: false });
  http = createHttp();
  new WebSocketServer({ server: http, maxPayload }).on('connection', (ws, req) => serving.connect(farther(ws), req));
  await new Promise<void>((done) => { http.listen(0, '127.0.0.1', done); });
});
test.afterAll(async () => { serving.stop(); http.closeAllConnections(); http.close(); await vite.close(); });

interface Look { computes: string; relayed: boolean; status: string; way: number | null; code: string; heard: string; here: string; ended: string; sent: number; page: string }
interface Tools { look(): Look; press(): void; net: { leave(): void; place: number } }
const look = (page: Page): Promise<Look> => page.evaluate(() => (window as unknown as Tools).look());
const computes = (page: Page, who: string): Promise<void> => expect.poll(async () => (await look(page)).computes, { timeout: 25_000 }).toBe(who);
const on = (page: Page): Promise<void> => expect.poll(async () => { try { return (await look(page)).status; } catch { return 'loading'; } }).toBe('on');
const press = (page: Page): Promise<void> => page.evaluate(() => { for (let i = 0; i < 5; i++) (window as unknown as Tools).press(); });
async function join(browser: Browser, more: Record<string, string> = {}): Promise<Page> {
  const page = await (await browser.newContext()).newPage(), url = `ws://127.0.0.1:${(http.address() as AddressInfo).port}`;
  await page.goto(`http://127.0.0.1:${(vite.httpServer!.address() as AddressInfo).port}/testing/page.html?${new URLSearchParams({ url, ...more }).toString()}`);
  await on(page);
  return page;
}
/** Two in one network, the page of the first one computes */
async function lan(browser: Browser): Promise<{ a: Page; b: Page; code: string }> {
  const a = await join(browser), { code } = await look(a), b = await join(browser, { code, score: '0' });
  await press(b);
  await Promise.all([computes(a, 'me'), computes(b, 'page')]);
  await press(a);
  return { a, b, code };
}
/** Everything this page has ever sent is in the game, and nothing twice. The server knows it, whoever computes. */
async function counted(code: string, { page, sent }: Look, wanted: number, at = serving): Promise<void> {
  const room = at.rooms.find(code)! as unknown as { runner: { game: Counting } | null; state: Bytes };
  const game = (): Counting => {
    if (room.runner) return room.runner.game;
    const known = new Counting({ send: () => undefined, backlog: () => 0 });
    known.load(unwrap(room.state)!.game);
    return known;
  };
  expect(sent).toBe(wanted);
  await expect.poll(() => game().counts[page]).toBe(wanted);
  expect(game().faults).toEqual([]);
}

/** All at the same time, each in a room of its own: most of it is waiting */
const cases: Record<string, (browser: Browser) => Promise<void>> = {
  'alone the page computes': async (browser) => {
    const a = await join(browser), { code } = await look(a);
    await press(a);
    await computes(a, 'me');
    await press(a);
    await counted(code, await look(a), 10);
  },
  'the one who computes closes the page': async (browser) => {
    const { a, b, code } = await lan(browser);
    expect((await look(b)).way!).toBeLessThan(ONE_WAY);
    await press(b);
    await a.waitForTimeout(100);
    await press(b);
    await a.close({ runBeforeUnload: false });
    await computes(b, 'server');
    await press(b);
    await counted(code, await look(b), 20);
  },
  'without a direct line it stays with the server': async (browser) => {
    const a = await join(browser), { code } = await look(a), b = await join(browser, { code, direct: '0' });
    await press(b);
    await a.waitForTimeout(6000);
    expect([(await look(a)).computes, (await look(b)).computes]).toEqual(['server', 'server']);
    await counted(code, await look(b), 5);
  },
  'a third one from outside comes and leaves again': async (browser) => {
    const { a, b, code } = await lan(browser), c = await join(browser, { code, outside: '1' });
    await Promise.all([a, b, c].map((p) => computes(p, 'server')));
    await Promise.all([a, b, c].map(press));
    await counted(code, await look(c), 5);
    await c.evaluate(() => (window as unknown as Tools).net.leave());
    await Promise.all([computes(a, 'me'), computes(b, 'page')]);
    // What the page has said first after it took over: the time of the game at that moment
    expect(new Counting({ send: () => undefined, backlog: () => 0 }).quietAt(Number((await look(b)).here.split(' ')[1]))).toBe(true);
    await Promise.all([a, b].map(press));
    await counted(code, await look(a), 15);
    await counted(code, await look(b), 15);
  },
  'three local and one from outside: couch page computes and relays the outside one': async (browser) => {
    const a = await join(browser), { code } = await look(a);
    const [b, c, d] = await Promise.all([join(browser, { code, score: '0' }), join(browser, { code, score: '0' }), join(browser, { code, score: '0', outside: '1' })]);
    await Promise.all([computes(a, 'me'), computes(b, 'page'), computes(c, 'page'), computes(d, 'page')]);
    expect([(await look(b)).relayed, (await look(c)).relayed, (await look(d)).relayed, (await look(d)).status]).toEqual([false, false, true, 'on']);
    expect((await look(b)).way!).toBeLessThan(ONE_WAY);
    await Promise.all([a, b, c, d].map(press));
    for (const page of [a, b, c, d]) await counted(code, await look(page), 5);
  },
  'the one who computes hides the page': async (browser) => {
    const { a, b, code } = await lan(browser), hide = (hidden: boolean): Promise<void> => a.evaluate((on) => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => on });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
    await hide(true);
    await Promise.all([computes(a, 'server'), computes(b, 'server')]);
    await Promise.all([a, b].map(press));
    await hide(false);
    await Promise.all([computes(a, 'me'), computes(b, 'page')]);
    await Promise.all([a, b].map(press));
    await counted(code, await look(a), 15);
    await counted(code, await look(b), 15);
  },
  'the page of the one who computes is loaded again': async (browser) => {
    const { a, b, code } = await lan(browser), before = await look(a), place = (): Promise<number> => a.evaluate(() => (window as unknown as Tools).net.place), old = await place();
    await a.reload();
    await on(a);
    await computes(b, 'server');
    expect(await place()).toBe(old);
    await Promise.all([a, b].map(press));
    await counted(code, before, 5);
    await counted(code, await look(a), 5);
    await counted(code, await look(b), 10);
  },
};
test('one connection, whoever computes: nothing is lost and nothing comes twice', async ({ browser }) => {
  await Promise.all(Object.entries(cases).map(([name, play]) => test.step(name, () => play(browser))));
});

test('the server begins anew while a page computes: the game goes on in the same room, and everybody has their place', async ({ browser }) => {
  // One of its own, the others do not want to notice
  const start = (): Serving => serve(rulesOf(), { build: 'test', watchdog: false }), own = createHttp(), place = (page: Page): Promise<number> => page.evaluate(() => (window as unknown as Tools).net.place);
  let now = start();
  new WebSocketServer({ server: own, maxPayload }).on('connection', (ws, req) => now.connect(farther(ws), req));
  await new Promise<void>((done) => { own.listen(0, '127.0.0.1', done); });
  try {
    const url = `ws://127.0.0.1:${(own.address() as AddressInfo).port}`, a = await join(browser, { url }), { code } = await look(a), b = await join(browser, { url, code, score: '0' });
    await Promise.all([computes(a, 'me'), computes(b, 'page')]);
    await Promise.all([a, b].map(press));
    const places = [await place(a), await place(b)], time = Number((await look(a)).heard) || 0;
    now.stop();
    now = start();
    expect(now.rooms.size).toBe(0);
    await Promise.all([a, b].map(press));
    await expect.poll(() => now.rooms.find(code)?.connected).toBe(true);
    await Promise.all([on(a), on(b)]);
    await Promise.all([a, b].map(press));
    await counted(code, await look(a), 15, now);
    await counted(code, await look(b), 15, now);
    expect([await place(a), await place(b), (await look(a)).ended, (await look(b)).ended]).toEqual([...places, '', '']);
    await expect.poll(async () => Number((await look(a)).heard)).toBeGreaterThan(time);
    await Promise.all([computes(a, 'me'), computes(b, 'page')]);
  } finally { now.stop(); own.closeAllConnections(); own.close(); }
});
