import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 1280, height: 720 } });
const plates = (page: Page) => page.getByTestId('map-plate');
const done = (page: Page) => expect(page.getByTestId('map-reveal')).toHaveAttribute('data-busy', 'false', { timeout: 11_000 });

test('follows the steps of the server, which tells the answer late', async ({ page }) => {
  await page.goto('/#tv-2-guesses');
  await done(page);
  await expect(plates(page)).toHaveText(['Opa', 'Max']);
  await page.evaluate(() => (window as unknown as { setStep(s: string): void }).setStep('answer'));
  await expect(plates(page)).toHaveText(['Niagarafälle, Kanada', 'Opa', 'Max']);
  await done(page);
  await page.evaluate(() => (window as unknown as { setStep(s: string): void }).setStep('distances'));
  await expect(plates(page).nth(1)).toHaveText(/^Opa6\.\d+ km$/);
  await done(page);
});

test('plays by itself without steps', async ({ page }) => {
  await page.goto('/#tv-2');
  await expect(plates(page)).toHaveCount(0);
  await expect(plates(page)).toHaveCount(1, { timeout: 5000 });
  await done(page);
  await expect(plates(page)).toHaveCount(3);
  await expect(plates(page).nth(2)).toHaveText(/km$/);
});

test('shows everything at once to a screen that comes later, in every size', async ({ page }) => {
  await page.goto('/#tv-8-distances');
  await expect(plates(page)).toHaveCount(9, { timeout: 1500 });
  for (const size of [{ width: 1920, height: 1080 }, { width: 3840, height: 2160 }]) {
    await page.setViewportSize(size);
    // The page notices the new size a moment later
    await expect.poll(() => plates(page).first().evaluate(e => e.getBoundingClientRect().height)).toBeGreaterThan(size.height * 0.05);
    await done(page);
    for (const box of await plates(page).evaluateAll(all => all.map(e => e.getBoundingClientRect().toJSON()))) {
      expect(box.left).toBeGreaterThanOrEqual(0); expect(box.right).toBeLessThanOrEqual(size.width);
      expect(box.bottom).toBeLessThanOrEqual(size.height); expect(box.height).toBeGreaterThan(size.height * 0.05);
    }
  }
});

test('shows countries, with neighbours and somebody who did not guess', async ({ page }) => {
  await page.goto('/#land-PE-BR,PE,JP,-distances');
  await done(page);
  await expect(plates(page)).toHaveText(['Peru', 'Opa: BrasilienNachbarland', 'Max: PeruRichtig', /^Felix: Japan13\.\d+ km$/]);
  await expect(page.getByText('Ohne Tipp: Anna-Katharina')).toBeVisible();
});

test('cuts off no country when the map is only a part of the TV', async ({ page }) => {
  await page.goto('/#land-PE-RU,RU,RU,GB-distances');
  await page.addStyleTag({ content: '#app { width: 700px; height: 560px !important; }' });
  await expect.poll(() => page.getByTestId('map-reveal').evaluate(e => e.clientWidth)).toBe(700);
  await done(page);
  await expect(plates(page)).toHaveCount(5);
  const cut = await plates(page).locator('span').evaluateAll(all => all.filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent));
  expect(cut).toEqual([]);
  for (const box of await plates(page).evaluateAll(all => all.map(e => e.getBoundingClientRect().toJSON()))) {
    expect(box.left).toBeGreaterThanOrEqual(0); expect(box.right).toBeLessThanOrEqual(700);
  }
});
