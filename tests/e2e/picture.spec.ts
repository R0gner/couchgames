import { expect, test, type Locator } from '@playwright/test';
import { asked, change, enter, join, newTv, problems, shot, type View } from './helpers';

/** Pretends two fingers pinching out (or in) on the full-screen picture stage. */
async function pinch(stage: Locator, fromSpread: number, toSpread: number, offsetX = 0, offsetY = 0): Promise<void> {
  await stage.evaluate((el, args) => {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2 + args.offsetX;
    const cy = r.top + r.height / 2 + args.offsetY;
    const send = (type: string, pointerId: number, clientX: number, clientY: number) => {
      el.dispatchEvent(new PointerEvent(type, {
        pointerId, isPrimary: pointerId === 11, pointerType: 'touch',
        bubbles: true, cancelable: true, clientX, clientY,
      }));
    };
    const steps = 6;
    send('pointerdown', 11, cx - args.fromSpread / 2, cy);
    send('pointerdown', 12, cx + args.fromSpread / 2, cy);
    for (let i = 1; i <= steps; i++) {
      const spread = args.fromSpread + ((args.toSpread - args.fromSpread) * i) / steps;
      send('pointermove', 11, cx - spread / 2, cy);
      send('pointermove', 12, cx + spread / 2, cy);
    }
    send('pointerup', 12, cx + args.toSpread / 2, cy);
    send('pointerup', 11, cx - args.toSpread / 2, cy);
  }, { fromSpread, toSpread, offsetX, offsetY });
}

/** Draws a quick stroke on Meisterwerk's easel. */
async function scribble(phone: View): Promise<void> {
  await phone.locator('.mw-easel').waitFor();
  const box = (await phone.locator('.mw-sheet').boundingBox())!;
  await phone.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.3);
  await phone.mouse.down();
  await phone.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.7, { steps: 5 });
  await phone.mouse.up();
}

for (const [width, height] of [[360, 640], [384, 722], [915, 412]] as const) {
  test(`Schätz mal: full-screen picture, pinch zoom, back gesture and timer at ${width} x ${height}`, async ({ browser }) => {
    const size = `${width}x${height}`;
    const { tv: screen, code } = await newTv(browser);
    const phonePage = await join(browser, code, 'Max', width, height);
    const [, host] = await enter('Schätz mal', phonePage, screen, phonePage);

    // Choose a timed age question so every round has a photo and a visible clock
    await change(host, 'Zeitlimit', '90 Sekunden');
    await host.locator('.ready-choices button', { hasText: 'Arten' }).tap();
    const kinds = host.locator('.several-all button[aria-pressed]');
    for (const kind of await kinds.all()) {
      if ((await kind.textContent()) !== 'Wie alt?') await kind.tap();
    }
    await host.getByRole('button', { name: 'Fertig' }).tap();
    await host.getByRole('button', { name: 'Los geht' }).tap();
    await host.getByRole('button', { name: 'Verstanden' }).tap();
    await asked(host);

    // Type an answer before opening the photo
    for (const d of '64') await host.locator('.keypad').getByRole('button', { name: d, exact: true }).tap();
    await expect(host.locator('.ask output')).toContainText('64');

    const open = host.locator('.look-button');
    await open.tap();
    const dialog = host.getByRole('dialog');
    const close = dialog.getByRole('button', { name: 'Schließen' });
    const stage = dialog.locator('.pic-stage');
    const photo = dialog.locator('img');

    await expect(dialog).toBeVisible();
    await expect(photo).toBeVisible();
    await expect.poll(() => photo.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(300);

    // Full viewport, X >= 48px, timer visible and clear of X, focus inside dialog
    const stageBox = (await stage.boundingBox())!;
    expect(stageBox.x).toBe(0);
    expect(stageBox.y).toBe(0);
    expect(stageBox.width).toBe(width);
    expect(stageBox.height).toBe(height);

    const closeBox = (await close.boundingBox())!;
    expect(closeBox.width).toBeGreaterThanOrEqual(48);
    expect(closeBox.height).toBeGreaterThanOrEqual(48);

    const timer = dialog.getByRole('timer');
    await expect(timer).toBeVisible();
    const timerBox = (await timer.boundingBox())!;
    expect(timerBox.x + timerBox.width).toBeLessThan(closeBox.x);

    await expect(close).toBeFocused();
    await shot(phonePage, `${size}-pic-guess-open`);

    // Pinch with two pretended fingers zooms in
    const widthOf = async () => (await photo.boundingBox())!.width;
    const before = await widthOf();
    await pinch(stage, 60, 180, 20, 0);
    await expect.poll(widthOf).toBeGreaterThan(before * 1.8);
    await shot(phonePage, `${size}-pic-guess-zoomed`);

    // Keyboard minus zooms out, plus zooms in
    const zoomed = await widthOf();
    await phonePage.keyboard.press('-');
    await expect.poll(widthOf).toBeLessThan(zoomed * 0.9);
    const smaller = await widthOf();
    await phonePage.keyboard.press('+');
    await expect.poll(widthOf).toBeGreaterThan(smaller * 1.1);

    // Back gesture closes ONLY the picture, never leaves the game, and keeps what was typed
    await phonePage.evaluate(() => history.back());
    await expect(dialog).toHaveCount(0);
    await expect(phonePage.locator('.asking')).toHaveCount(0);
    await expect(host.locator('.ask output')).toContainText('64');
    await expect(open).toBeFocused();

    // Open again, verify Escape closes it and cleans up the history entry
    await open.tap();
    await expect(dialog).toBeVisible();
    await phonePage.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(host.locator('.ask output')).toContainText('64');

    // Open again and verify auto-close when time runs out
    await open.tap();
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveCount(0, { timeout: 25_000 });
    await expect(host.getByRole('heading')).toHaveText(/Punkte?$|Zeit/, { timeout: 15_000 });
    expect(problems).toEqual([]);
  });
}

test('Meisterwerk: corner sign while rating, full-screen zoom, and gallery afterwards across phone sizes', async ({ browser }) => {
  const { tv: screen, code } = await newTv(browser);
  const p1 = await join(browser, code, 'Max', 360, 640);
  const p2 = await join(browser, code, 'Papa', 384, 722);
  const p3 = await join(browser, code, 'Ute', 915, 412);
  const [, max, papa, ute] = await enter('Meisterwerk', p1, screen, p1, p2, p3);
  const all = [
    { page: p1, view: max, size: '360x640' },
    { page: p2, view: papa, size: '384x722' },
    { page: p3, view: ute, size: '915x412' },
  ] as const;

  await max.getByRole('button', { name: 'Los geht' }).tap();
  await max.getByRole('button', { name: 'Verstanden' }).tap();

  for (const { view } of all) {
    await scribble(view);
    await view.getByRole('button', { name: 'Fertig' }).tap();
  }

  // Rating phase: corner sign visible on every viewport, tapping opens full screen with pinch zoom
  for (const { page, view, size } of all) {
    await expect(view.locator('.mw-numbers button')).toHaveCount(10);
    await expect(view.locator('.mw-look .pic-sign')).toBeVisible();
    const scroll = await view.evaluate(() => ({
      w: document.scrollingElement!.scrollWidth <= innerWidth,
      h: document.scrollingElement!.scrollHeight <= innerHeight,
    }));
    expect(scroll, `rating ${size}`).toEqual({ w: true, h: true });
    await shot(page, `${size}-pic-painter-rate`);
  }

  // Tap a rating, open full picture, pinch zoom, back closes only picture and keeps rating
  await max.getByRole('button', { name: '7', exact: true }).tap();
  await expect(max.locator('.mw-numbers .chosen')).toHaveText('7');
  await max.locator('.mw-look button').tap();
  const dialog = max.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const stage = dialog.locator('.pic-stage');
  const paper = dialog.locator('.mw-paper');
  const before = (await paper.boundingBox())!.width;
  await pinch(stage, 60, 180);
  await expect.poll(async () => (await paper.boundingBox())!.width).toBeGreaterThan(before * 1.8);
  await shot(p1, '360x640-pic-painter-full');
  await p1.evaluate(() => history.back());
  await expect(dialog).toHaveCount(0);
  await expect(p1.locator('.asking')).toHaveCount(0);
  await expect(max.locator('.mw-numbers .chosen')).toHaveText('7');

  // Rate all 3 pictures to reach the gallery afterwards
  for (let nth = 1; nth <= 3; nth++) {
    for (const { view } of all) {
      await view.getByRole('button', { name: String(4 + nth), exact: true }).tap();
    }
    if (nth < 3) await expect(max.locator('.mw-numbers .chosen')).toHaveCount(0, { timeout: 10_000 });
  }

  // Afterwards: open the gallery on every viewport and inspect one painting in full screen
  for (const { page, view, size } of all) {
    await expect(view.getByRole('button', { name: 'Bilder' })).toBeVisible({ timeout: 15_000 });
    await view.getByRole('button', { name: 'Bilder' }).tap();
    const gallery = view.getByRole('dialog', { name: 'Bilder' });
    await expect(gallery).toBeVisible();
    await expect(gallery.locator('.mw-gallery-card')).toHaveCount(3);
    await expect(gallery.locator('.pic-sign').first()).toBeVisible();
    const scroll = await view.evaluate(() => ({
      w: document.scrollingElement!.scrollWidth <= innerWidth,
      h: document.scrollingElement!.scrollHeight <= innerHeight,
    }));
    expect(scroll, `gallery ${size}`).toEqual({ w: true, h: true });
    await shot(page, `${size}-pic-painter-gallery`);
  }

  // Open a painting from the gallery: first back closes full picture, second back closes gallery
  const gallery = max.getByRole('dialog', { name: 'Bilder' });
  await gallery.locator('.mw-gallery-card button').first().tap();
  const full = max.locator('.pic-dialog');
  await expect(full).toBeVisible();
  const fullBefore = (await full.locator('.mw-paper').boundingBox())!.width;
  await pinch(full.locator('.pic-stage'), 60, 180);
  await expect.poll(async () => (await full.locator('.mw-paper').boundingBox())!.width).toBeGreaterThan(fullBefore * 1.8);
  await p1.evaluate(() => history.back());
  await expect(full).toHaveCount(0);
  await expect(gallery).toBeVisible();
  await p1.evaluate(() => history.back());
  await expect(gallery).toHaveCount(0);
  await expect(p1.locator('.asking')).toHaveCount(0);
  expect(problems).toEqual([]);
});
