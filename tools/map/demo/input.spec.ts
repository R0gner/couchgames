import { expect, test, type Page } from '@playwright/test';

interface Place { lat: number; lon: number }
const picked = (page: Page) => page.evaluate(() => (window as unknown as { picked: Place | null }).picked);
const still = (page: Page) => expect(page.getByTestId('map-input')).toHaveAttribute('data-moving', 'false');
const pin = async (page: Page) => (await page.getByTestId('map-pin').boundingBox())!;

/** Straight to the canvas, so that a finger can also shake and drag */
const finger = (page: Page, steps: [number, number][]) => page.evaluate(points => {
  const canvas = document.querySelector('canvas')!;
  canvas.setPointerCapture = () => undefined;
  const send = (type: string, [x, y]: [number, number]) =>
    canvas.dispatchEvent(new PointerEvent(type, { pointerId: 7, pointerType: 'touch', clientX: x, clientY: y, bubbles: true }));
  send('pointerdown', points[0]!);
  points.slice(1).forEach(p => send('pointermove', p));
  send('pointerup', points[points.length - 1]!);
}, steps);

for (const size of [{ width: 360, height: 560 }, { width: 640, height: 320 }]) test.describe(`${size.width} x ${size.height}`, () => {
  test.use({ viewport: size });
  test.beforeEach(async ({ page }) => { await page.goto('/'); await still(page); });

  test('the first tap puts the pin and zooms in, the next ones move it', async ({ page }) => {
    await expect(page.getByTestId('map-pin')).toBeHidden();
    await page.touchscreen.tap(size.width / 2, size.height / 2);
    await expect(page.getByTestId('map-pin')).toBeVisible();
    await still(page);
    const first = (await picked(page))!;
    expect(Math.abs(first.lon - 11)).toBeLessThan(1);

    await page.touchscreen.tap(size.width / 2 + 60, size.height / 2 - 40);
    await expect.poll(() => picked(page)).not.toEqual(first);
    const second = (await picked(page))!;
    expect(second.lon).toBeGreaterThan(first.lon);
    expect(second.lon - first.lon).toBeLessThan(12);
    expect(second.lat).toBeGreaterThan(first.lat);
    // The tip of the pin is where the finger was
    await still(page);
    await expect.poll(async () => {
      const box = await pin(page);
      return Math.hypot(box.x + box.width / 2 - size.width / 2 - 60, box.y + box.height - 2 - size.height / 2 + 40);
    }).toBeLessThan(3);
  });

  test('plus and minus are large, and keep the pin', async ({ page }) => {
    const [plus, minus] = [page.getByRole('button').nth(0), page.getByRole('button').nth(1)];
    await expect(page.getByRole('button')).toHaveCount(0);
    await page.touchscreen.tap(size.width / 2, size.height / 2);
    await expect(plus).toBeVisible();
    await still(page);
    for (const button of [plus, minus]) {
      const box = (await button.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(64); expect(box.height).toBeGreaterThanOrEqual(64);
      expect(box.x + box.width).toBeLessThanOrEqual(size.width); expect(box.y + box.height).toBeLessThanOrEqual(size.height);
    }
    const before = await picked(page);
    for (let i = 0; i < 4 && await plus.isEnabled(); i++) { await plus.tap(); await still(page); }
    await expect(plus).toBeDisabled();
    for (let i = 0; i < 9 && await minus.isEnabled(); i++) { await minus.tap(); await still(page); }
    await expect(minus).toBeDisabled();
    expect(await picked(page)).toEqual(before);
    await expect(page.getByTestId('map-pin')).toBeVisible();
  });

  test('a shaking finger taps, a dragging one moves the map and not the pin', async ({ page }) => {
    const x = size.width / 2, y = size.height / 2;
    await finger(page, [[x, y], [x + 6, y + 5], [x - 7, y + 3]]);
    await still(page);
    const before = await picked(page);
    expect(before).not.toBeNull();
    const from = await pin(page);
    await finger(page, [[x, y], [x - 20, y], [x - 60, y], [x - 100, y]]);
    await expect.poll(async () => (await pin(page)).x - from.x).toBeCloseTo(-80, 0);
    expect(await picked(page)).toEqual(before);
  });

  test('two quick taps are one', async ({ page }) => {
    await finger(page, [[100, 150]]);
    await finger(page, [[104, 152]]);
    await page.waitForTimeout(100);
    const early = await picked(page);
    await finger(page, [[104, 152]]);
    await still(page);
    expect(await picked(page)).toEqual(early);
  });
});

for (const size of [{ width: 360, height: 560 }, { width: 640, height: 320 }]) test(`the map of Germany at ${size.width} x ${size.height}`, async ({ page }) => {
  await page.setViewportSize(size);
  await page.goto('/#germany');
  await still(page);
  // Abroad there is nothing to tap
  await finger(page, [[size.width / 2, size.height / 2 + size.width]]);
  expect(await picked(page)).toBeNull();
  await page.touchscreen.tap(size.width / 2, size.height / 2);
  await expect(page.getByTestId('map-pin')).toBeVisible();
  await still(page);
  const place = (await picked(page))!;
  expect(Math.abs(place.lon - 10.45)).toBeLessThan(0.3);
  expect(Math.abs(place.lat - 51.3)).toBeLessThan(0.5);
  // One finger is about 10 km wide now
  await page.touchscreen.tap(size.width / 2 + 20, size.height / 2);
  await expect.poll(async () => (await picked(page))!.lon - place.lon).toBeGreaterThan(0.1);
  expect((await picked(page))!.lon - place.lon).toBeLessThan(0.5);
});

for (const size of [{ width: 360, height: 560 }, { width: 640, height: 320 }]) test(`tapping a country at ${size.width} x ${size.height}`, async ({ page }) => {
  await page.setViewportSize(size);
  await page.goto('/#country');
  await still(page);
  const middle: [number, number] = [size.width / 2, size.height / 2];
  await page.touchscreen.tap(...middle);
  await expect.poll(() => picked(page)).toMatch(/^[A-Z]{2}$/);
  await still(page);
  const first = await picked(page);
  // The next one lights up instead, without another zoom
  await page.touchscreen.tap(middle[0] - 100, middle[1] + 100);
  await expect.poll(() => picked(page)).not.toEqual(first);
  await expect(page.getByTestId('map-input')).toHaveAttribute('data-moving', 'false');
  await expect(page.getByRole('button')).toHaveCount(2);
  await expect(page.getByTestId('map-pin')).toBeHidden();
});
