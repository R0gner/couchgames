/** What begins for everybody is held on a controller and on a keyboard, so that nobody begins it by pressing twice (#134) */
import { expect, type Page } from '@playwright/test';
import { beginByKey, inGame, inside, looksRight, newTv, problems, shot, test, withPads, without, type View } from './helpers';

/** How far the bar of the large button is, 0 to 1 */
const filled = (page: Page | View, button: string): Promise<number> => page.locator(`${button} .hold-bar`).evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).a);
const LONG_ENOUGH = 1200;

test.beforeEach(() => { problems.length = 0; });
test.afterEach(() => { expect(problems).toEqual([]); });

test('a controller on the shelves: two quick presses begin nothing, holding does', async ({ browser }) => {
  const { page: tv, press, begin } = await withPads(browser, 1);
  // The game itself is at another address, and is not what is looked at here
  await tv.route('https://rotbox.maxkroner.de/**', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Rotbox</title>' }));
  await tv.goto('/');
  await tv.getByRole('button', { name: 'Neue Runde' }).click();
  await tv.locator('.lb-code').waitFor();
  // The seat, then the figure with a press that goes on: it is an old one
  await press('choose');
  await expect(tv.locator('.lb-seat.choosing')).toHaveCount(1);
  await begin(0, LONG_ENOUGH);
  await expect(tv.locator('.lb-seat.choosing')).toHaveCount(0);
  await press('choose');
  await press('choose');
  await tv.waitForTimeout(LONG_ENOUGH);
  await expect(tv.locator('iframe.visit')).toHaveCount(0);
  await expect(tv.locator('.lb-go .hold-key')).toHaveText('halten');
  expect(await filled(tv, '.lb-go')).toBe(0);
  await looksRight(tv);
  await shot(tv, 'hold-pad');
  // The bar follows, and from the button next to it it does not go on
  const held = begin(0, LONG_ENOUGH);
  await expect.poll(() => filled(tv, '.lb-go'), { intervals: [20] }).toBeGreaterThan(0.1);
  await press('right');
  await held;
  await expect(tv.locator('iframe.visit')).toHaveCount(0);
  expect(await filled(tv, '.lb-go')).toBe(0);
  await press('left');
  await begin();
  await expect(tv.locator('iframe.visit')).toHaveCount(1);
});

test('the keyboard: on the shelves, and in the menu of a quiz', async ({ browser }) => {
  const { tv: pc } = await newTv(browser);
  for (let i = 0; i < 2; i++) { await pc.keyboard.press('Enter'); await expect(pc.locator('.lb-seat.choosing')).toHaveCount(1 - i); }
  await pc.locator('.lb-box', { hasText: 'Wer flunkert' }).click();
  await expect(pc.locator('.lb-panel')).toHaveAttribute('data-open', 'bluff');
  for (let i = 0; i < 2; i++) await pc.keyboard.press('Enter');
  await pc.waitForTimeout(LONG_ENOUGH);
  await expect(pc.locator('iframe.visit')).toHaveCount(0);
  await expect(pc.locator('.lb-go .hold-key')).toHaveText('Enterhalten');
  await looksRight(pc);
  await shot(pc, 'hold-keys');
  await beginByKey(pc);
  await inGame(pc);
  const game = inside(pc), go = game.getByRole('button', { name: 'Los geht' }), rules = game.getByRole('button', { name: 'Verstanden' });
  for (const [button, key, next] of [[go, 'Enter', rules], [rules, 'Space', game.locator('.bluff-write input')]] as const) {
    await pc.keyboard.press('Tab');
    await button.focus();
    await expect(button.locator('.hold-key')).toBeVisible();
    await looksRight(game);
    await shot(pc, `hold-quiz-${key}`);
    for (let i = 0; i < 2; i++) await pc.keyboard.press(key);
    await pc.waitForTimeout(LONG_ENOUGH);
    await expect(button).toBeVisible();
    await pc.keyboard.down(key);
    await expect(next).toBeVisible();
    // Still down, that begins nothing on the next page
    await pc.keyboard.down(key);
    await pc.keyboard.up(key);
  }
});

test('one tap is enough, but not right after the page has come', async ({ browser }) => {
  const { page } = await without(browser, 'Ute');
  // Two taps in a row, sooner than anybody could wait for it here
  await page.evaluate(() => new MutationObserver((_, all) => {
    const go = document.querySelector<HTMLElement>('.lb-open .holds');
    if (!go) return;
    all.disconnect();
    setTimeout(() => go.click(), 50);
  }).observe(document.body, { childList: true, subtree: true }));
  await page.locator('.lb-tile', { hasText: 'Wer flunkert' }).tap();
  await page.waitForTimeout(LONG_ENOUGH);
  await expect(page.locator('iframe.visit')).toHaveCount(0);
  await expect(page.locator('.lb-open .hold-key')).toBeHidden();
  await page.locator('.lb-open .holds').tap();
  await inGame(page);
});
