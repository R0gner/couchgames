import { expect, test } from '@playwright/test';
import { newRound, problems, shot } from './helpers';

test('the TV shows no cursor, no selection and no scrollbar, whatever its size', async ({ browser }) => {
  for (const size of [{ width: 1280, height: 720 }, { width: 1920, height: 950 }]) {
    const { tv } = await newRound(browser, size);
    await tv.waitForTimeout(700);
    await shot(tv, `tv-lobby-${size.width}`);
    await tv.getByText('Wer spielt mit?').dblclick();
    const seen = await tv.evaluate(() => ({
      selected: String(getSelection()), focus: document.activeElement?.tagName, caret: getComputedStyle(document.body).caretColor,
      scrolls: document.scrollingElement!.scrollHeight > innerHeight || document.scrollingElement!.scrollWidth > innerWidth,
    }));
    expect(seen).toEqual({ selected: '', focus: 'BODY', caret: 'rgba(0, 0, 0, 0)', scrolls: false });
    await expect(tv.locator('html')).toHaveClass(/still/, { timeout: 5000 });
    await tv.mouse.move(100, 100);
    await expect(tv.locator('html')).not.toHaveClass(/still/);
  }
  const { tv } = await newRound(browser);
  await tv.goto('/');
  await expect(tv.locator('.game-card')).toHaveCount(3);
  await expect.poll(() => tv.locator('.start-main, .game-card').evaluateAll((all) => all.map((e) => e.getBoundingClientRect()).every((r) => r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight))).toBe(true);
  expect(problems).toEqual([]);
});

test('the TV keeps the screen on, asks again whenever the lock is gone, and says so if it may not', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await context.addInitScript(() => {
    const w = window as unknown as { asked: number; held: EventTarget | null; refuse: boolean };
    w.asked = 0; w.held = null; w.refuse = false;
    Object.defineProperty(navigator, 'wakeLock', { value: { request: () => {
      w.asked++;
      if (w.refuse) return Promise.reject(new DOMException('no', 'NotAllowedError'));
      w.held = Object.assign(new EventTarget(), { release: () => Promise.resolve() });
      return Promise.resolve(w.held);
    } } });
  });
  const tv = await context.newPage();
  const held = () => tv.evaluate(() => !!(window as unknown as { held: unknown }).held);
  /** The browser takes the lock away */
  const lose = (refuse: boolean) => tv.evaluate((no) => {
    const w = window as unknown as { held: EventTarget | null; refuse: boolean }, lock = w.held!;
    w.refuse = no; w.held = null;
    lock.dispatchEvent(new Event('release'));
  }, refuse);
  await tv.goto('/');
  await expect.poll(held).toBe(true);
  await tv.getByRole('button', { name: 'Neue Runde' }).click();
  await expect(tv.locator('.couch')).toBeVisible();
  await tv.waitForTimeout(1100);
  await lose(false);
  await expect.poll(held).toBe(true);
  await expect(tv.locator('.plug')).toHaveCount(0);
  await tv.waitForTimeout(1100);
  await lose(true);
  await expect(tv.getByText('Bitte das Ladekabel anschließen')).toBeVisible();
  await shot(tv, 'tv-plug');
  const [line, couch, invite] = await Promise.all(['.plug', '.couch', '.invite'].map((s) => tv.locator(s).boundingBox()));
  expect(line!.y).toBeGreaterThanOrEqual(invite!.y + invite!.height);
  expect(line!.y + line!.height).toBeLessThanOrEqual(couch!.y + 12);
  // No endless loop of asking
  expect(await tv.evaluate(() => (window as unknown as { asked: number }).asked)).toBeLessThan(6);
  await tv.evaluate(() => { (window as unknown as { refuse: boolean }).refuse = false; document.dispatchEvent(new Event('fullscreenchange')); });
  await expect(tv.locator('.plug')).toHaveCount(0);
  expect(await held()).toBe(true);
});
