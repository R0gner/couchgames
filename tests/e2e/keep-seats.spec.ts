/** The page of the screen is loaded again while they play with real controllers, and the browser counts these in another order then (#137) */
import { expect, type Page } from '@playwright/test';
import { inGame, inside, listen, looksRight, phoneContext, problems, readyToPlay, shot, test, withPads, type WithPads } from './helpers';

const publish = async (page: Page, version: string) => expect((await page.request.post(`/restart?version=${version}`, { timeout: 120_000 })).ok()).toBe(true);
test.beforeAll(async ({ browser }) => { const page = await browser.newPage(); await publish(page, 'e2e-others'); await page.close(); });
test.afterAll(async ({ browser }) => { const page = await browser.newPage(); await publish(page, 'e2e'); await page.close(); });
test.beforeEach(() => { problems.length = 0; });
test.afterEach(() => { expect(problems).toEqual([]); });

const paused = (tv: Page): Promise<boolean> => tv.frames()[1]!.evaluate(() => !!(window as unknown as { paused?: boolean }).paused);
const mark = (tv: Page) => tv.evaluate(() => { (window as unknown as { old: boolean }).old = true; }), marked = (tv: Page) => tv.evaluate(() => !!(window as unknown as { old?: boolean }).old).catch(() => true);
const PRO = 'Pro Controller (Vendor: 057e Product: 2009)', XBOX = 'Xbox (STANDARD GAMEPAD)';
/** The question who has which controller. It takes no press before somebody can have read it. */
const asks = async (tv: Page, who: string): Promise<void> => { await expect(tv.locator('.sorting h1')).toContainText(who); await tv.waitForTimeout(1600); };
/** What the page says to the lobby */
const says = (tv: Page): string[] => { const all: string[] = []; tv.on('websocket', (ws) => ws.on('framesent', ({ payload }) => all.push(String(payload)))); return all; };
/** What the game was told last: by person the number of their controller */
const told = (tv: Page): Promise<Record<string, number>> => tv.frames()[1]!.evaluate(() => Object.fromEntries((window as unknown as { seats: { person: string; pad: number }[] }).seats.map((s) => [s.person, s.pad])));
async function playing(on: WithPads, count: number): Promise<void> {
  const { page: tv, press, begin } = on;
  await tv.addInitScript(() => { if (window !== window.top) addEventListener('message', (e) => { const m = e.data as { t?: string; on?: boolean; seats?: unknown }; if (m.seats) (window as unknown as { seats: unknown }).seats = m.seats; if (m.t === 'pause') (window as unknown as { paused: unknown }).paused = m.on; }); });
  await tv.goto('/#play=mygame');
  for (let pad = 0; pad < count; pad++) { await press('choose', pad); await expect(tv.locator('.lb-seat')).toHaveCount(pad + 1); await press('choose', pad); }

  await tv.waitForTimeout(600);
  await begin();
  await inGame(tv);
}

test('controllers of different kinds: everybody has their own again, and nobody notices anything', async ({ browser }) => {
  const on = await withPads(browser, 3, ['Xbox (STANDARD GAMEPAD)', 'Pro Controller (Vendor: 057e Product: 2009)', 'DualSense (STANDARD GAMEPAD)']), { page: tv } = on;
  await playing(on, 3);
  expect(await told(tv)).toEqual({ p1: 0, p2: 1, p3: 2 });
  await on.mix(2, 0, 1);
  await tv.reload();
  await inGame(tv);
  await expect.poll(() => told(tv)).toEqual({ p1: 1, p2: 2, p3: 0 });
  await expect(tv.locator('.sorting')).toHaveCount(0);
});

for (const language of ['de', 'en'] as const) test(`two of the same kind are asked one after the other, and the game waits, ${language}`, async ({ browser }) => {
  const on = await withPads(browser, 3, [PRO, XBOX, PRO]), { page: tv, press } = on;
  await tv.addInitScript((l) => { localStorage.setItem('couch.language', JSON.stringify(l)); }, language);
  await playing(on, 3);
  const names = (await tv.evaluate(() => document.title)) && await tv.frames()[1]!.locator('.people').textContent();
  expect(names).toBeTruthy();
  await on.mix(2, 0, 1);
  await tv.reload();
  await inGame(tv);
  await expect.poll(() => paused(tv)).toBe(true);
  await expect(tv.locator('.sorting h1')).toContainText(language === 'de' ? 'welcher ist deiner?' : 'which one is yours?');
  await looksRight(tv, 'whose controller');
  await shot(tv, `sorting-${language}`);
  const first = await tv.locator('.sorting h1').textContent();
  await asks(tv, '');
  // Somebody who has theirs is not meant
  await press('choose', 2);
  await expect(tv.locator('.sorting h1')).toHaveText(first!);
  await press('choose', 1);
  await expect(tv.locator('.sorting')).toHaveCount(0);
  expect(await told(tv)).toEqual({ p1: 1, p2: 2, p3: 0 });
  await expect.poll(() => paused(tv)).toBe(false);
  // Something in the menu of the game is chosen, so that it goes on with a controller
  await expect(inside(tv).locator('button').first()).toBeFocused();
});

test('from the menu of the lobby by controller, with somebody who is not there, and a phone among them', async ({ browser }) => {
  const on = await withPads(browser, 3, PRO), { page: tv, press } = on;
  await playing(on, 3);
  const phone = listen(await (await phoneContext(browser)).newPage());
  await phone.goto(`/#${(await tv.locator('.late').textContent())!}`);
  await phone.getByRole('button', { name: 'Ich bin neu dabei' }).tap();
  await phone.locator('#name').fill('Dora');
  await phone.getByRole('button', { name: 'Mitspielen' }).tap();
  await expect.poll(() => tv.locator('iframe').count()).toBe(1);
  await press('back');
  await expect(tv.locator('.asking')).toBeVisible();
  await looksRight(tv, 'the menu with controllers');
  // It has a button of its own, so that it is not in the way between going on and stopping
  await expect(tv.locator('.asking .aside')).toContainText('Controller neu zuordnen');
  await press('wish');
  await asks(tv, '');
  await expect(tv.locator('.asking')).toHaveCount(0);
  const heading = tv.locator('.sorting h1'), first = (await heading.textContent())!;
  await press('choose', 2);
  await expect(heading).not.toHaveText(first);
  await looksRight(tv, 'one of them is known');
  await shot(tv, 'sorting-one-known');
  // That was somebody else: from the start, with the button of whoever is known
  await asks(tv, '');
  await press('back', 2);
  await expect(heading).toHaveText(first);
  await asks(tv, first);
  await press('choose', 1);
  await expect(heading).not.toHaveText(first);
  await asks(tv, '');
  await press('wish', 0);
  await asks(tv, '');
  await press('choose', 0);
  await expect(tv.locator('.sorting')).toHaveCount(0);
  expect(await told(tv)).toMatchObject({ p1: 1, p3: 0 });
});

test('a new version in the middle of a game: nothing is loaded before they are back, and playing counts', async ({ browser }) => {
  const on = await withPads(browser, 2, [PRO, XBOX]), { page: tv, press } = on, said = says(tv);
  await playing(on, 2);
  await readyToPlay(on, 0, 1);
  await expect.poll(() => said.some((m) => m.includes('"acted"'))).toBe(true);
  await mark(tv);
  await tv.frames()[1]!.evaluate(() => { (window as unknown as { old: boolean }).old = true; });
  await publish(tv, 'e2e-others-2');
  await expect.poll(() => said.filter((m) => m.includes('"watch"')).length).toBeGreaterThan(0);
  await tv.waitForTimeout(4000);
  expect(await marked(tv)).toBe(true);
  expect(await tv.frames()[1]!.evaluate(() => (window as unknown as { old?: boolean }).old)).toBe(true);
  expect(await told(tv)).toEqual({ p1: 0, p2: 1 });
  // The old page still does what it is there for
  await tv.goBack();
  await expect(tv.locator('.asking')).toBeVisible();
  await press('down');
  await press('choose');
  await expect(tv.locator('iframe')).toHaveCount(0);
  await expect.poll(() => marked(tv), { timeout: 20_000 }).toBe(false);
  await expect(tv.locator('.lb-seat')).toHaveCount(2);
  await expect(tv.locator('.sorting')).toHaveCount(0);
  await publish(tv, 'e2e-others');
});

test('a server that the page does not understand any more: it says so, and waits for the end of the round or a click', async ({ browser }) => {
  test.slow();
  const on = await withPads(browser, 2, [PRO, XBOX]), { page: tv } = on;
  let old = false, cut: () => void = () => undefined;
  await tv.routeWebSocket(/\/ws$/, (ws) => {
    if (old) { ws.onMessage(() => ws.send(JSON.stringify({ t: 'error', code: 'version', build: 'later' }))); return; }
    ws.connectToServer();
    cut = () => { void ws.close(); };
  });
  await playing(on, 2);
  await mark(tv);
  old = true;
  cut();
  const notice = tv.getByRole('button', { name: /Es gibt eine neue Version/ });
  await expect(notice).toBeVisible({ timeout: 15_000 });
  await looksRight(tv, 'a new version over a game');
  expect(await marked(tv)).toBe(true);
  await expect(inside(tv).getByRole('heading', { name: 'Münzen' })).toBeVisible();
  old = false;
  await notice.click();
  await expect.poll(() => marked(tv), { timeout: 60_000 }).toBe(false);
  await inGame(tv);
});

test('whoever plays with the keys in the frame of a game counts as playing, and nobody who does nothing', async ({ browser }) => {
  const on = await withPads(browser, 2, [PRO, XBOX]), { page: tv } = on, said = says(tv), acted = (): number => said.filter((m) => m.includes('"acted"')).length;
  await playing(on, 2);
  // Loaded again: nobody has touched this page yet. Looking into it from here would be a touch for the browser, so only what it says counts.
  await tv.waitForTimeout(6000);
  await tv.reload();
  const before = acted();
  await tv.waitForTimeout(9000);
  expect(acted()).toBe(before);
  await tv.keyboard.press('ArrowLeft');
  await expect.poll(acted).toBe(before + 1);
});
