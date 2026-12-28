/** The connection of the SDK in real browsers, with a game that only counts. The way to the server is made longer, as from home. */
import { createServer as createHttp, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { createServer, type ViteDevServer } from 'vite';
import { WebSocketServer, type WebSocket } from 'ws';
import { maxPayload, serve, type Serving, type Ws } from '../../sdk/net/server';
import type { Counting } from '../../sdk/net/testing/world';
import { rulesOf } from '../../sdk/net/testing/world';

const ONE_WAY = 25;
let vite: ViteDevServer, http: Server, serving: Serving;
/** Everything a little later, in order */
const farther = (ws: WebSocket): Ws => ({
  get readyState() { return ws.readyState; }, get bufferedAmount() { return ws.bufferedAmount; },
  send: (data) => { setTimeout(() => { if (ws.readyState === ws.OPEN) ws.send(data); }, ONE_WAY); },
  close: (code, why) => { setTimeout(() => ws.close(code, why), ONE_WAY); },
  terminate: () => ws.terminate(), ping: () => ws.ping(),
  on: (event: string, listener: (...all: never[]) => void) => ws.on(event, (...all: unknown[]) => { setTimeout(() => listener(...(all as never[])), ONE_WAY); }),
});
test.beforeAll(async () => {
  vite = await createServer({ configFile: false, root: new URL('../../sdk/net', import.meta.url).pathname, server: { port: 0, host: '127.0.0.1' }, logLevel: 'error' });
  await vite.listen();
  serving = serve(rulesOf(), { build: 'test' });
  http = createHttp();
  new WebSocketServer({ server: http, maxPayload }).on('connection', (ws, req) => serving.connect(farther(ws), req));
  await new Promise<void>((done) => { http.listen(0, '127.0.0.1', done); });
});
test.afterAll(async () => { serving.stop(); http.closeAllConnections(); http.close(); await vite.close(); });

interface Look { computes: string; status: string; way: number | null; code: string; heard: string; ended: string; sent: number; page: string }
const look = (page: Page): Promise<Look> => page.evaluate(() => (window as unknown as { look(): Look }).look());
const computes = (page: Page, who: string): Promise<void> => expect.poll(async () => (await look(page)).computes, { timeout: 20_000 }).toBe(who);
async function join(browser: Browser, more: Record<string, string> = {}): Promise<Page> {
  const page = await (await browser.newContext()).newPage(), url = `ws://127.0.0.1:${(http.address() as AddressInfo).port}`;
  await page.goto(`http://127.0.0.1:${(vite.httpServer!.address() as AddressInfo).port}/testing/page.html?${new URLSearchParams({ url, ...more }).toString()}`);
  await expect.poll(async () => (await look(page)).status).toBe('on');
  return page;
}

test('two in one network, then the one who computes closes the page: nothing is lost', async ({ browser }) => {
  const a = await join(browser), { code } = await look(a);
  await computes(a, 'me');
  const b = await join(browser, { code, score: '0' }), press = (): Promise<void> => b.evaluate(() => { for (let i = 0; i < 5; i++) (window as unknown as { press(): void }).press(); });
  await press();
  await computes(b, 'page');
  await computes(a, 'me');
  expect((await look(b)).way!).toBeLessThan(ONE_WAY);
  await press();
  await a.waitForTimeout(100);
  await press();
  await a.close({ runBeforeUnload: false });
  await computes(b, 'server');
  await press();
  const { page, sent } = await look(b), room = serving.rooms.find(code)! as unknown as { runner: { game: Counting } | null };
  expect(sent).toBe(20);
  await expect.poll(() => room.runner?.game.counts[page]).toBe(20);
  expect(room.runner!.game.faults).toEqual([]);
});
test('without a direct line it stays with the server', async ({ browser }) => {
  const a = await join(browser), { code } = await look(a), b = await join(browser, { code, direct: '0' });
  await a.waitForTimeout(6000);
  expect([(await look(a)).computes, (await look(b)).computes]).toEqual(['server', 'server']);
});
