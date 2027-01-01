import { expect } from '@playwright/test';
import { listen, looksRight, phoneContext, problems, shot, test } from './helpers';

for (const [width, height] of [[360, 560], [640, 360]] as const) {
  test(`the picture of a question on the whole phone, ${width} x ${height}`, async ({ browser }) => {
    test.slow();
    const page = listen(await (await phoneContext(browser, width, height)).newPage()), size = `${width}x${height}`;
    // The page to try a kind, with the phone part as large as a real phone
    const play = async (kind: string) => {
      await page.goto('about:blank');
      await page.goto('/#test');
      await page.getByRole('button', { name: kind, exact: true }).tap();
      await page.addStyleTag({ content: '.trial-phone { position: fixed !important; left: 0 !important; top: 0 !important; width: 100% !important; height: 100% !important; z-index: 9; }' });
    };
    const open = page.locator('.trial-phone .look-button'), look = page.getByRole('dialog'), back = look.getByRole('button', { name: 'Schließen' }), send = page.locator('.trial-phone .send');

    await play('Alter');
    for (const d of '64') await page.locator('.keypad').getByRole('button', { name: d, exact: true }).tap();
    await looksRight(page, 'age: asking');
    await open.tap();
    const photo = look.locator('img');
    await expect(photo).toBeVisible();
    await expect.poll(() => photo.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(300);
    // As large as it gets: from edge to edge in one direction
    const box = (await look.locator('.pic-stage').boundingBox())!;
    expect(box.x).toBe(0);
    expect(box.y).toBe(0);
    expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(48);
    await shot(page, `${size}-look-age`);
    // A double tap makes it larger, the next one shows all of it again
    const wide = async () => (await photo.boundingBox())!.width, before = await wide();
    const stage = look.locator('.pic-stage');
    await stage.tap();
    await stage.tap();
    await expect.poll(wide).toBeGreaterThan(before * 1.9);
    await stage.tap();
    await stage.tap();
    await expect.poll(wide).toBeCloseTo(before, 0);
    await back.tap();
    await expect(look).toHaveCount(0);
    await expect(page.locator('.ask output')).toContainText('64');
    await send.tap();
    // Also while waiting for the others
    await page.locator('.trial-phone').getByRole('button', { name: 'Bild', exact: true }).tap();
    await expect(photo).toBeVisible();
    // It closes by itself when it goes on, and can be opened together with the answer
    await expect(look).toHaveCount(0, { timeout: 15_000 });
    await expect(page.locator('.trial-phone').getByRole('heading')).toHaveText(/Punkte?$/, { timeout: 20_000 });
    await looksRight(page, 'age: result');
    await page.locator('.trial-phone').getByRole('button', { name: 'Bild', exact: true }).tap();
    await expect(photo).toBeVisible();

    // A flag stays, an outline is gone when the map comes
    do await play('Land'); while (!await page.locator('.trial-tv .country-picture img').count());
    const map = page.locator('.trial-phone .map-input');
    await expect(map).toBeVisible();
    await page.waitForTimeout(400);
    // Greenland, large enough to be hit everywhere
    await map.tap({ position: { x: 150, y: 90 } });
    await expect(map.locator('[data-moving=true]').or(page.locator('.map-input[data-moving=true]'))).toHaveCount(0);
    const words = await send.textContent(), part = await map.locator('canvas').evaluate((c: HTMLCanvasElement) => c.toDataURL());
    await open.tap();
    await expect(look.locator('.country-picture')).toBeVisible();
    await shot(page, `${size}-look-country`);
    await back.tap();
    await looksRight(page, 'country: asking');
    // The same part of the map, and the same country
    expect(await send.textContent()).toBe(words);
    expect(await map.locator('canvas').evaluate((c: HTMLCanvasElement) => c.toDataURL()) === part).toBe(true);

    // What is there for some seconds only is there for as long on the phone
    for (const [kind, what, next] of [['Zählen', '.amount', '.keypad'], ['Zeichnen', '.draw-picture path', '.draw-paper'], ['Land', '.country-picture path', '.map-input']] as const) {
      do await play(kind); while (kind === 'Land' && !await page.locator('.trial-tv .country-picture path').count());
      const here = page.locator('.trial-phone').getByRole('button', { name: 'Bild hier ansehen' });
      await expect(here).toBeVisible();
      await looksRight(page, `${kind}: look at the TV`);
      await here.tap();
      await expect(look.locator(what).first()).toBeVisible();
      await shot(page, `${size}-look-${what.slice(1, 5)}`);
      await expect(page.locator(`.trial-phone ${next}`)).toBeVisible({ timeout: 15_000 });
      await expect(look).toHaveCount(0);
      await expect(open).toHaveCount(0);
    }
    expect(problems).toEqual([]);
  });
}
