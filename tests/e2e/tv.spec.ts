import { expect, test } from '@playwright/test';
import { newTv, problems, shot, withPads } from './helpers';

test('the TV shows no cursor, no selection and no scrollbar, whatever its size', async ({ browser }) => {
  for (const size of [{ width: 1280, height: 720 }, { width: 1920, height: 950 }]) {
    const { tv } = await newTv(browser, size);
    await tv.waitForTimeout(700);
    await shot(tv, `tv-lobby-${size.width}`);
    await tv.locator('.lb-code').dblclick();
    const seen = await tv.evaluate(() => ({
      selected: String(getSelection()), focus: document.activeElement?.tagName, caret: getComputedStyle(document.body).caretColor,
      scrolls: document.scrollingElement!.scrollHeight > innerHeight || document.scrollingElement!.scrollWidth > innerWidth,
    }));
    expect(seen).toEqual({ selected: '', focus: 'BODY', caret: 'rgba(0, 0, 0, 0)', scrolls: false });
    await expect(tv.locator('html')).toHaveClass(/still/, { timeout: 5000 });
    await tv.mouse.move(100, 100);
    await expect(tv.locator('html')).not.toHaveClass(/still/);
  }
  const { tv } = await newTv(browser);
  await tv.goto('/');
  await expect(tv.locator('.game-card')).toHaveCount(4);
  expect(problems).toEqual([]);
});

test('the start page shows every game of the shelf, a press begins a round with it in front, and there is room for twelve', async ({ browser }) => {
  const { page: tv, press } = await withPads(browser, 1), cards = tv.locator('.game-card');
  for (const name of ['Rotbox', 'Meisterwerk']) {
    await tv.goto('/');
    await expect(cards.filter({ hasText: name })).toBeVisible();
    const names = await cards.locator('b').allTextContents();
    await cards.filter({ hasText: name }).click();
    await expect(tv.locator('.lb-code')).toBeVisible();
    // Still our page, and the game is open
    await expect(tv).toHaveURL(/#tv-[A-Z]{4}$/);
    await press('choose');
    await expect(tv.locator('.lb-seat')).toHaveCount(1);
    await expect(tv.locator('.lb-panel h1')).toHaveText(name);
    expect((await tv.locator('.lb-box > b').allTextContents()).sort()).toEqual(names.sort());
    await tv.goto('about:blank');
  }
  for (const size of [{ width: 1280, height: 720 }, { width: 1920, height: 950 }, { width: 900, height: 600 }, { width: 700, height: 420 }]) {
    await tv.setViewportSize(size);
    await tv.goto('/');
    for (const count of [4, 5, 6, 9, 12]) {
      await cards.first().evaluate((first, n) => {
        const all = first.parentElement!;
        while (all.children.length < n) all.append(all.children[all.children.length % 4]!.cloneNode(true));
        all.classList.toggle('rows', n > 4);
        all.classList.toggle('many', n > 6);
      }, count);
      expect(await tv.evaluate(() => {
        const out: string[] = [], parts = Array.from(document.querySelectorAll('.start-main > *, .corner-link, .photo-note, .extras, .game-card')).map((e) => ({ e, r: e.getBoundingClientRect() }));
        if (document.scrollingElement!.scrollHeight > innerHeight || document.scrollingElement!.scrollWidth > innerWidth) out.push('scrolls');
        for (const { e, r } of parts) if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) out.push(`cut off: ${e.textContent}`);
        parts.forEach((a, i) => parts.slice(i + 1).forEach((b) => { if (Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 1 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 1) out.push(`overlap: ${a.e.textContent} and ${b.e.textContent}`); }));
        document.querySelectorAll('.game-card b').forEach((e) => { if (e.scrollWidth > e.clientWidth + 1) out.push(`too wide: ${e.textContent}`); });
        return out;
      }), `${size.width}x${size.height}, ${count} games`).toEqual([]);
      if (size.width === 1280) await shot(tv, `start-${count}`);
    }
  }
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
  await expect(tv.locator('.lb')).toBeVisible();
  await tv.waitForTimeout(1100);
  await lose(false);
  await expect.poll(held).toBe(true);
  const told = tv.getByText('Bitte das Ladekabel anschließen');
  await expect(told).toHaveCount(0);
  await tv.waitForTimeout(1100);
  await lose(true);
  await expect(told).toBeVisible();
  // No endless loop of asking
  expect(await tv.evaluate(() => (window as unknown as { asked: number }).asked)).toBeLessThan(6);
  await tv.evaluate(() => { (window as unknown as { refuse: boolean }).refuse = false; document.dispatchEvent(new Event('fullscreenchange')); });
  await expect(told).toHaveCount(0);
  expect(await held()).toBe(true);
});
