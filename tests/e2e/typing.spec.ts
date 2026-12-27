/** Writing with a keyboard on the start page of a TV or laptop: whatever is clicked to write in keeps the keys */
import { expect, test, type Page } from '@playwright/test';

const has = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');

test('a click on the code or the name does not take the keys away', async ({ page }) => {
  await page.goto('/');
  await page.locator('.start-main .button.quiet').click();
  for (const [field, words, value] of [['far', 'wxyz', 'WXYZ'], ['name', 'Anna Lena', 'Anna Lena']] as const) {
    const input = page.locator(`#${field}`);
    await expect(input).toBeFocused();
    await input.click();
    await page.waitForTimeout(100);
    expect.soft(await has(page)).toBe(field);
    await page.keyboard.type(words, { delay: 60 });
    expect.soft(await input.inputValue()).toBe(value);
    // The words above it belong to it
    await page.locator(`label[for=${field}]`).click();
    expect.soft(await has(page)).toBe(field);
    await page.mouse.move(20, 300);
    await page.waitForTimeout(3300);
    expect.soft(await has(page)).toBe(field);
    await input.fill(field === 'far' ? 'WXYZ' : 'Anna');
    await page.keyboard.press('Enter');
    if (field === 'far') await page.locator('.far-with .button').first().click();
  }
});
