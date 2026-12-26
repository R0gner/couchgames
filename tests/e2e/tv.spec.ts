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
  await expect(tv.locator('.game-card')).toHaveCount(2);
  await expect.poll(() => tv.locator('.start-main, .game-card').evaluateAll((all) => all.map((e) => e.getBoundingClientRect()).every((r) => r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight))).toBe(true);
  expect(problems).toEqual([]);
});
