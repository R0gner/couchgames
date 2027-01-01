/** Firefox counts controllers anew in every window, so there the lobby reads them for the game (frame/client/relay.ts, #155) */
import { expect, type Browser } from '@playwright/test';
import { inGame, inside, problems, readyToPlay, test, withPads } from './helpers';

test.use({ browserName: 'firefox', channel: '' });
// With the template of the SDK in the library
const publish = async (browser: Browser, version: string): Promise<void> => { const page = await browser.newPage(); expect((await page.request.post(`/restart?version=${version}`, { timeout: 120_000 })).ok()).toBe(true); await page.close(); };
test.beforeAll(({ browser }) => publish(browser, 'e2e-others'));
test.afterAll(({ browser }) => publish(browser, 'e2e'));
test.beforeEach(() => { problems.length = 0; });

test('a controller stays one in the game: its name, its hints, its left button, and whether it is plugged in', async ({ browser }) => {
  const XBOX = '045e-02ea-Microsoft Xbox One S pad', PRO = '057e-2009-Pro Controller';
  const on = await withPads(browser, 2, [XBOX, PRO]), { page: tv, press, plug, begin } = on;
  await tv.addInitScript(() => {
    if (window === window.top) return;
    // The frame has them the other way round
    const all = navigator.getGamepads.bind(navigator);
    navigator.getGamepads = () => all().slice().reverse().map((p, index) => p && { ...p, index });
    addEventListener('message', (e) => {
      const m = e.data as { t?: string; seats?: unknown; person?: string; buttons?: unknown[] }, w = window as unknown as { seats: unknown; sizes: Record<string, number> };
      if (m.seats) w.seats = m.seats;
      if (m.t === 'pad') (w.sizes ??= {})[m.person!] = m.buttons!.length;
    });
  });
  await tv.goto('/#play=mygame');
  for (const pad of [0, 1]) {
    await press('choose', pad);
    await expect(tv.locator('.lb-seat')).toHaveCount(pad + 1);
    await press('choose', pad);
    await expect(tv.locator('.lb-seat.choosing')).toHaveCount(0);
  }
  await expect(tv.locator('.lb-panel')).toHaveAttribute('data-open', 'mygame');
  await begin();
  await inGame(tv);
  const game = inside(tv), frame = tv.frames()[1]!;
  const seats = () => frame.evaluate(() => (window as unknown as { seats: { person: string; pad: unknown; padId: string }[] }).seats);
  expect((await seats()).map((s) => [s.pad, s.padId])).toEqual([[null, XBOX], [null, PRO]]);
  await press('choose');
  // The words for a controller, not those for a phone, and its left button takes it back
  await game.locator('button').first().waitFor();
  await expect(game.locator('.cards')).toContainText(/(Unterer|Linker) Knopf/);
  await expect(game.locator('.cards')).not.toContainText('OK');
  await expect(game.locator('.cards .ready')).toHaveCount(1);
  await press('back');
  await expect(game.locator('.cards .ready')).toHaveCount(0);
  await readyToPlay(on, 0, 1);

  const [ada] = await seats(), sizes = () => frame.evaluate((id) => (window as unknown as { sizes: Record<string, number> }).sizes[id], ada!.person);
  expect(await sizes()).toBe(17);
  await plug(0, false);
  await expect.poll(sizes).toBe(0);
  // Its name is still known, so nobody takes it for a phone meanwhile
  expect((await seats())[0]).toMatchObject({ pad: null, padId: XBOX });
  await plug(0, true);
  await press('up');
  await expect.poll(sizes).toBe(17);
  expect(problems).toEqual([]);
});
