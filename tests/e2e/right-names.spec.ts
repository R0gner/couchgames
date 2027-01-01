/** Whoever is the dog in the lobby is the dog in the game, with their own controller (#139) */
import { expect, type Browser, type Page } from '@playwright/test';
import { inGame, looksRight, problems, readyToPlay, test, withPads, type WithPads } from './helpers';

const publish = async (page: Page, version: string) => expect((await page.request.post(`/restart?version=${version}`, { timeout: 120_000 })).ok()).toBe(true);
test.beforeAll(async ({ browser }) => { const page = await browser.newPage(); await publish(page, 'e2e-others'); await page.close(); });
test.afterAll(async ({ browser }) => { const page = await browser.newPage(); await publish(page, 'e2e'); await page.close(); });
test.beforeEach(() => { problems.length = 0; });
test.afterEach(() => { expect(problems).toEqual([]); });

interface Spied { told: { group: { people: { id: string; name: string; color: string }[] }; seats: { person: string; pad: number | null }[] }; at: Record<string, number>; paused: boolean; pads: { id: string; index: number; axes: number[]; connected: boolean }[] }
/** What the game is told, and where it draws whom */
const spy = (tv: Page): Promise<unknown> => tv.addInitScript(() => {
  if (window === window.top) return;
  const w = window as unknown as Spied, draw = CanvasRenderingContext2D.prototype.fillText;
  w.at = {};
  addEventListener('message', ({ data }) => { if (data.group) w.told = data; if (data.t === 'pause') w.paused = data.on; });
  CanvasRenderingContext2D.prototype.fillText = function (text: string, x: number, y: number) { w.at[text.replace(/ \d+$/, '')] = x; draw.call(this, text, x, y); };
});
const game = (tv: Page) => tv.frames()[1]!;
const told = (tv: Page) => game(tv).evaluate(() => (window as unknown as Spied).told);
const names = (tv: Page): Promise<string[]> => tv.locator('.lb-name > span').allTextContents();
/** Holds the stick of this controller to one side, and then to the other. Who has moved, by name. */
async function moves(tv: Page, pad: number): Promise<string[]> {
  const where = () => game(tv).evaluate(() => ({ ...(window as unknown as Spied).at })), push = (x: number) => Promise.all(tv.frames().map((f) => f.evaluate(([p, to]) => { (window as unknown as Spied).pads[p]!.axes[0] = to; }, [pad, x] as const)));
  const moved = new Set<string>();
  for (const x of [1, -1]) {
    const before = await where();
    await push(x);
    await expect.poll(async () => { for (const [name, to] of Object.entries(await where())) if (Math.abs(to - before[name]!) > 1) moved.add(name); return moved.size; }).toBeGreaterThan(0);
    await push(0);
    await tv.waitForTimeout(300);
  }
  return Array.from(moved);
}
/** Seats are taken in this order, by the numbers of the controllers. Gives back what everybody is called in the lobby. */
async function sitDown(on: WithPads, order: readonly number[]): Promise<string[]> {
  const { page: tv, press } = on;
  await tv.goto('/#play=mygame');
  for (const [i, pad] of order.entries()) { await press('choose', pad); await expect(tv.locator('.lb-seat')).toHaveCount(i + 1); await press('choose', pad); }
  await expect(tv.locator('.lb-seat.choosing')).toHaveCount(0);
  const all = await names(tv);
  await tv.waitForTimeout(600);
  await on.begin(order[0]);
  await inGame(tv);
  return all;
}

const FIREFOX = 'Mozilla/5.0 (X11; Linux x86_64; rv:162.0) Gecko/20100101 Firefox/162.0', ORDER = [2, 0, 3, 1];
/** Firefox numbers controllers in every window by who presses first there. In the frame they have pressed in this order. */
const anew = (browser: Browser): Browser => ({ newContext: (o: object) => browser.newContext({ ...o, userAgent: FIREFOX }) }) as unknown as Browser;
const inFrame = (tv: Page, order: readonly number[]): Promise<unknown> => tv.addInitScript((was) => {
  if (window !== window.top) navigator.getGamepads = () => was.map((real, index) => ({ ...(window as unknown as Spied).pads[real]!, index })) as unknown as Gamepad[];
}, order);

for (const firefox of [false, true]) test(`four join in another order than their numbers: name, colour and who moves${firefox ? ', in a browser that numbers them anew in the frame' : ''}`, async ({ browser }) => {
  const on = await withPads(firefox ? anew(browser) : browser, 4), { page: tv } = on;
  await spy(tv);
  if (firefox) await inFrame(tv, [1, 3, 0, 2]);
  const lobby = await sitDown(on, ORDER), { group, seats } = await told(tv);
  expect(new Set(lobby).size).toBe(4);
  expect(group.people.map((p) => p.name)).toEqual(lobby);
  expect(new Set(group.people.map((p) => p.color)).size).toBe(4);
  expect(group.people.map((p) => seats.find((s) => s.person === p.id)!.pad)).toEqual(firefox ? [null, null, null, null] : ORDER);
  await readyToPlay(on, ...ORDER);
  await expect.poll(() => game(tv).evaluate(() => Object.keys((window as unknown as Spied).at).length)).toBe(4);
  for (const [i, pad] of ORDER.entries()) expect(await moves(tv, pad)).toEqual([lobby[i]]);
});

test('two that were asleep come back in the other order while they play: the game waits, and they are asked', async ({ browser }) => {
  const on = await withPads(browser, 3, ['Pro Controller', 'Pro Controller', 'Xbox']), { page: tv, press, plug } = on;
  await spy(tv);
  const [first, second] = await sitDown(on, [0, 1, 2]) as [string, string];
  await readyToPlay(on, 0, 1, 2);
  await expect.poll(() => game(tv).evaluate(() => Object.keys((window as unknown as Spied).at).length)).toBe(3);
  await plug(0, false); await plug(1, false);
  for (const pad of [0, 1]) await game(tv).evaluate((p) => { (window as unknown as Spied).pads[p]!.connected = false; }, pad);
  await expect.poll(async () => (await told(tv)).seats.filter((s) => s.pad! >= 32).length).toBe(2);
  // Nobody is asked as long as there is nothing that could be theirs
  await expect(tv.locator('.sorting')).toHaveCount(0);
  await Promise.all(tv.frames().map((f) => f.evaluate(() => { for (const p of (window as unknown as Spied).pads) p.connected = true; })));
  await expect(tv.locator('.sorting h1')).toContainText(first);
  await expect.poll(() => game(tv).evaluate(() => (window as unknown as Spied).paused)).toBe(true);
  await looksRight(tv, 'whose controller');
  await tv.waitForTimeout(1600);
  // What was number 0 has number 1 now. The other one is clear then.
  await press('choose', 1);
  await expect(tv.locator('.sorting')).toHaveCount(0);
  await expect.poll(() => game(tv).evaluate(() => (window as unknown as Spied).paused)).toBe(false);
  expect(await moves(tv, 1)).toEqual([first]);
  expect(await moves(tv, 0)).toEqual([second]);
});
