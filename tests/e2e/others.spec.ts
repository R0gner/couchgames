/** A game from another address, the template of the SDK: in the library, in its frame, back again, and from its own page into the lobby (#27, #29) */
import { expect, test, type Page } from '@playwright/test';
import { inGame, inside, join, listen, phoneContext, problems, shot, withPads, wrong } from './helpers';

const publish = async (page: Page, version: string) => expect((await page.request.post(`/restart?version=${version}`, { timeout: 120_000 })).ok()).toBe(true);
test.beforeAll(async ({ browser }) => { const page = await browser.newPage(); await publish(page, 'e2e-others'); await page.close(); });
test.afterAll(async ({ browser }) => { const page = await browser.newPage(); await publish(page, 'e2e'); await page.close(); });
test.beforeEach(() => { problems.length = 0; });
test.afterEach(() => { expect(problems).toEqual([]); });

const open = (page: Page) => expect(page.locator('.lb-panel')).toHaveAttribute('data-open', 'mygame');

test('two with controllers begin it from its link, play, load the page again, and come back', async ({ browser }) => {
  const { page: tv, press } = await withPads(browser, 2);
  // Right into a new round: nobody has to tap anything on the TV
  await tv.goto('/#play=mygame');
  await expect(tv.locator('.lb-code')).toBeVisible();
  await expect(tv).toHaveURL(/#tv-[A-Z]{4}$/);
  const code = (await tv.locator('.lb-code').textContent())!;
  for (const pad of [0, 1]) { await press('choose', pad); await expect(tv.locator('.lb-seat')).toHaveCount(pad + 1); }
  await open(tv);
  await expect(tv.locator('.lb-panel')).toContainText('Münzen');
  await tv.waitForTimeout(400);
  expect(await wrong(tv)).toEqual([]);
  await shot(tv, 'others-library');
  // Loading again is the same round, not another one
  await tv.reload();
  await expect(tv.locator('.lb-code')).toHaveText(code);
  await open(tv);

  await press('choose');
  await inGame(tv);
  const game = inside(tv);
  await expect(tv.locator('iframe.visit')).toHaveAttribute('title', 'Münzen');
  expect(new URL(tv.frames()[1]!.url()).origin).not.toBe(new URL(tv.url()).origin);
  await expect(game.getByRole('heading', { name: 'Münzen' })).toBeVisible();
  await expect(game.locator('.people img')).toHaveCount(2);
  // It has chosen that itself. It may only do so while its frame has the focus, otherwise the browser complains and `problems` has it.
  await expect(game.locator('button').first()).toBeFocused();
  await expect.poll(() => game.locator('.people img').first().evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0);
  await shot(tv, 'others-menu');
  await press('choose');
  await expect(game.locator('button')).toHaveCount(0);
  await shot(tv, 'others-game');
  await tv.reload();
  await inGame(tv);
  await expect(game.getByRole('heading', { name: 'Münzen' })).toBeVisible();
  // The way back: the game says so, the lobby asks, all of it by controller
  await press('back');
  await expect(tv.getByRole('heading', { name: 'Für alle aufhören?' })).toBeVisible();
  await shot(tv, 'others-stop');
  await press('down');
  await press('choose');
  await expect(tv.locator('iframe')).toHaveCount(0);
  await expect(tv.locator('.lb-code')).toHaveText(code);
  await expect(tv.locator('.lb-seat')).toHaveCount(2);
});

test('on phones: it stands on the shelf with its icon, and its link leads back into the round', async ({ browser }) => {
  const { page: tv } = await withPads(browser, 0);
  await tv.goto('/#play=nothing');
  await tv.getByRole('button', { name: 'Neue Runde' }).click();
  const max = await join(browser, (await tv.locator('.lb-code').textContent())!, 'Max'), icon = max.locator('[data-game=mygame] img');
  // Nobody has a controller, so it is the last of all
  await max.locator('.lb-pages button').tap();
  await expect.poll(() => icon.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0);
  expect(await wrong(max)).toEqual([]);
  await shot(max, 'others-phone');
  // The page of the game was open on the phone of the host
  await max.goto('about:blank');
  await max.goto('/#play=mygame');
  await open(tv);
  await expect(max.getByRole('heading', { name: 'Münzen' })).toBeVisible();
  expect(await wrong(max)).toEqual([]);
  await shot(max, 'others-phone-open');
  // Whoever is in no round sees where one begins
  const other = listen(await (await phoneContext(browser)).newPage());
  await other.goto('/#play=mygame');
  await expect(other.getByText('Welcher Code')).toBeVisible();
});
