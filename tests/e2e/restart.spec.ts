import { expect } from '@playwright/test';
import { answer, asked, enter, join, looksRight, newTv, problems, shot, start, test, type View } from './helpers';

/** Does not survive loading the page again */
const mark = (page: View) => page.evaluate(() => { (window as unknown as { old: boolean }).old = true; });
const marked = (page: View) => page.evaluate(() => !!(window as unknown as { old?: boolean }).old);

// The other tests need the usual version
test.afterEach(async ({ request }) => { await request.post('/restart?version=e2e', { timeout: 120_000 }); });

test('a restart of the server in the middle of a game: everybody goes on in their seat', async ({ browser }) => {
  test.slow();
  const { tv: screen, code } = await newTv(browser), phones = [await join(browser, code, 'Max'), await join(browser, code, 'Ute', 640, 320)] as const;
  const restart = async (how = '') => expect((await screen.request.post(`/restart?${how}`, { timeout: 120_000 })).ok()).toBe(true);
  const [tv, max, ute] = await enter('Schlaumeier', phones[0], screen, ...phones), all = [tv, max, ute];
  await start(max);
  await max.getByRole('button', { name: 'Verstanden' }).tap();
  await answer(max, '300');
  const question = await tv.locator('h1').first().textContent();
  for (const page of all) await mark(page);

  // The same version: nobody has to load anything
  await Promise.all([restart(), expect(max.locator('.offline')).toBeVisible()]);
  for (const page of all) { await expect(page.locator('.offline')).toHaveCount(0); expect(await marked(page)).toBe(true); }
  await expect(tv.locator('h1').first()).toHaveText(question!);
  await expect(tv.locator('[data-player=Max]')).toHaveClass(/done/);
  await expect(max.getByRole('heading', { name: 'Abgeschickt' })).toBeVisible();
  await answer(ute, '1200');
  await expect(tv.locator('.showing.step-2')).toBeVisible();
  await max.getByRole('button', { name: 'Nächste Frage' }).tap({ timeout: 2500 }).catch(() => undefined);
  await expect(tv.locator('.count')).toHaveText('Frage 2 von 10');
  await answer(max, '300');

  // A new version: every page loads itself again, and only once
  await restart('version=e2e-2');
  for (const page of all) await expect.poll(() => marked(page).catch(() => true), { timeout: 20_000 }).toBe(false);
  await expect(tv.locator('.count')).toHaveText('Frage 2 von 10');
  await expect(tv.locator('[data-player=Max]')).toHaveClass(/done/);
  await expect(max.getByRole('heading', { name: 'Abgeschickt' })).toBeVisible();
  await asked(ute);
  await answer(ute, '1200');
  await expect(tv.locator('.showing')).toBeVisible();

  // Other rules: the same people are in the menu again
  await restart('rules');
  const told = 'Das Spiel ist gerade neu geworden';
  for (const page of all) await expect(page.getByText(told)).toBeVisible();
  await expect(tv.locator('.couch-seat')).toHaveCount(2);
  await expect(screen.locator('.late')).toContainText(code);
  const line = (await tv.locator('.lobby-next').boundingBox())!, couch = (await tv.locator('.couch-seats').boundingBox())!;
  expect(line.y).toBeGreaterThanOrEqual(couch.y + couch.height - 1);
  expect(line.y + line.height).toBeLessThanOrEqual(720);
  await looksRight(max, 'choosing again');
  await looksRight(ute, 'waiting for the one who chooses again');
  await shot(tv, 'restart-tv');
  await shot(max, 'restart-host');
  await shot(ute, 'restart-guest');
  await start(max);
  await expect(ute.getByText('Schau jetzt auf den Fernseher')).toBeVisible();
  await expect(tv.getByText(told)).toHaveCount(0);
  expect(problems).toEqual([]);
});
