/** Writing with a keyboard on the start page of a TV or laptop: whatever is clicked to write in keeps the keys */
import { expect, type Page } from '@playwright/test';
import { newTv, test } from './helpers';

const has = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');

test('a click on the code or the name does not take the keys away', async ({ page, browser }) => {
  const { code } = await newTv(browser);
  await page.goto('/');
  await page.getByRole('button', { name: 'Mitspielen' }).click();
  for (const [field, words, value] of [['code', 'wxyz', 'WXYZ'], ['name', 'Anna Lena', 'Anna Lena']] as const) {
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
    await input.fill(field === 'code' ? code : 'Anna');
    await page.keyboard.press('Enter');
    if (field === 'code') { await page.getByRole('button', { name: 'Nein, ich bin woanders' }).click(); await page.getByRole('button', { name: 'Nur mit diesem Computer' }).click(); }
  }
});
