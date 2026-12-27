import { expect, test, type Page } from '@playwright/test';
import { THINGS } from '../../games/painter/questions/things';
import { change, enter, inside, join, newTv, problems, shot, type View } from './helpers';

/** Everything on the phone is there, large enough and not on top of each other. Nothing scrolls. */
async function fits(page: View, what: string, least = 64): Promise<void> {
  const wrong = await page.evaluate((low) => {
    const out: string[] = [], root = document.scrollingElement!;
    if (root.scrollWidth > innerWidth || root.scrollHeight > innerHeight) out.push('scrolls');
    const all = Array.from(document.querySelectorAll<HTMLElement>('.phone h1, .phone p, .phone button, .mw-sheet, .mw-look, .phone .time')).filter((e) => !e.closest('.mw-sheet p')).map((e) => ({ e, r: e.getBoundingClientRect() }));
    for (const { e, r } of all) {
      const name = `${e.tagName}.${e.className} "${(e.textContent ?? '').slice(0, 30)}" ${Math.round(r.width)}x${Math.round(r.height)}`;
      if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) out.push(`cut off: ${name}`);
      if (e.tagName === 'BUTTON' && (r.height < low - 0.5 || r.width < 48)) out.push(`too small: ${name}`);
      if (e.tagName !== 'BUTTON' && e.scrollWidth > e.clientWidth + 1) out.push(`too wide: ${name}`);
    }
    all.forEach((a, i) => all.slice(i + 1).forEach((b) => {
      if (a.e.contains(b.e) || b.e.contains(a.e)) return;
      if (Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 1 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 1) out.push(`overlap: ${a.e.className || a.e.tagName} and ${b.e.className || b.e.tagName}`);
    }));
    return out;
  }, least);
  expect(wrong, what).toEqual([]);
}

/** A line through these places, 0 to 1 across the paper */
async function line(page: View, ...places: [number, number][]): Promise<void> {
  const box = (await page.locator('.mw-sheet').boundingBox())!, at = ([x, y]: [number, number]) => [box.x + box.width * x, box.y + box.height * y] as const;
  await page.mouse.move(...at(places[0]!));
  await page.mouse.down();
  for (const p of places.slice(1)) await page.mouse.move(...at(p), { steps: 6 });
  await page.mouse.up();
}
const color = (page: View, name: string) => page.getByRole('button', { name, exact: true }).tap();
/** How many pixels are not empty */
const inked = (page: View) => page.locator('.mw-sheet canvas').first().evaluate((c: HTMLCanvasElement) => c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data.filter((v, i) => i % 4 === 3 && v > 0).length);

async function flower(page: View): Promise<void> {
  await page.locator('.mw-easel').waitFor();
  await color(page, 'Grün');
  await color(page, 'Dicker Pinsel');
  await line(page, [0.5, 0.55], [0.48, 0.9]);
  await color(page, 'Rot');
  await line(page, [0.5, 0.3], [0.35, 0.2], [0.3, 0.4], [0.5, 0.45], [0.7, 0.4], [0.65, 0.2], [0.5, 0.3]);
  await color(page, 'Gelb');
  await line(page, [0.5, 0.35], [0.51, 0.36]);
}

const LONGEST = THINGS.map((t) => t.text).sort((a, b) => b.length - a.length)[0]!;
/** In the first round this page is told to paint the longest thing there is, whatever chance has picked */
async function longest(page: Page): Promise<void> {
  type Part = { n?: number; thing?: string } | null;
  await page.routeWebSocket(/\/ws\?rounds$/, (ws) => {
    const server = ws.connectToServer();
    server.onMessage((data) => {
      const m = JSON.parse(String(data)) as { screen?: Part; phones?: Record<string, Part> };
      for (const view of [m.screen, ...Object.values(m.phones ?? {})]) if (view?.thing && view.n === 1) view.thing = LONGEST;
      ws.send(JSON.stringify(m));
    });
  });
}

/** The corner with the address, as long as it is in real life, and the code belongs to nothing else */
async function corner(page: Page): Promise<void> {
  const tv = inside(page), late = await page.evaluate(() => {
    document.querySelector('.late span')!.textContent = 'Mitspielen: couchgames.maxkroner.de';
    const { left, right, top, bottom } = document.querySelector('.late')!.getBoundingClientRect();
    return { left, right, top, bottom };
  });
  const wrong = await tv.evaluate((late) => Array.from(document.querySelectorAll('.mw h1, .mw-count, .mw-frame, .mw-totals, .mw-wall figcaption > *')).filter((e) => {
    const r = e.getBoundingClientRect();
    return r.left < 0 || r.right > innerWidth || (r.right > late.left && r.left < late.right && r.top < late.bottom && r.bottom > late.top);
  }).map((e) => e.textContent), late);
  expect(wrong).toEqual([]);
  // The heading beside a picture that is being rated
  const [words, frame] = await Promise.all(['.mw-single h1', '.mw-single .mw-frame'].map(async (s) => ((await tv.locator(s).count()) ? tv.locator(s).boundingBox() : null)));
  if (words && frame) expect(words.x + words.width).toBeLessThanOrEqual(frame.x);
}

/** All pictures hang there, nothing is cut off or on top of something else */
async function hung(tv: Page): Promise<void> {
  await corner(tv);
  const wrong = await inside(tv).evaluate(() => {
    document.getAnimations().forEach((a) => { if (a.effect?.getComputedTiming().iterations === 1) a.finish(); });
    const all = Array.from(document.querySelectorAll('.mw-wall .mw-frame, .mw-wall figcaption > *, .mw-totals, .mw-hall h1')).map((e) => ({ e, r: e.getBoundingClientRect() }));
    const out = all.filter(({ r }) => r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth).map(({ e }) => `cut off: ${e.className || e.tagName}`);
    all.forEach((a, i) => all.slice(i + 1).forEach((b) => {
      if (Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 1 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 1) out.push(`overlap: ${a.e.textContent} and ${b.e.textContent}`);
    }));
    return out;
  });
  expect(wrong).toEqual([]);
}

test('Meisterwerk: a TV and three phones play a whole game', async ({ browser }) => {
  const { tv: screen, code } = await newTv(browser), phones = [await join(browser, code, 'Max'), await join(browser, code, 'Papa'), await join(browser, code, 'Ute', 640, 360)] as const;
  for (const page of [screen, ...phones]) await longest(page);
  const [tv, max, papa, ute] = await enter('Meisterwerk', phones[0], screen, ...phones), all = [max, papa, ute];
  await max.getByRole('button', { name: 'Los geht' }).tap();
  await expect(tv.getByRole('heading', { name: 'Meisterwerk' })).toBeVisible();
  await shot(tv, 'painter-1-intro');
  await max.getByRole('button', { name: 'Verstanden' }).tap();

  for (let round = 1; round <= 3; round++) {
    await expect(tv.locator('.mw-count')).toHaveText(`Runde ${round} von 3`);
    const thing = (await tv.getByRole('heading').textContent())!;
    await expect(papa.getByRole('heading')).toHaveText(thing);
    if (round === 1) {
      expect(thing).toBe(LONGEST);
      await corner(screen);
      await fits(papa, 'painting upright', 48);
      await fits(ute, 'painting sideways', 56);
      await flower(papa);
      const before = await inked(papa);
      await line(papa, [0.1, 0.1], [0.9, 0.9]);
      expect(await inked(papa)).toBeGreaterThan(before);
      await papa.getByRole('button', { name: 'Letzten Strich' }).tap();
      await expect.poll(() => inked(papa)).toBe(before);
      // Loading the page again loses nothing, turning neither
      await papa.waitForTimeout(300);
      await papa.reload();
      await papa.locator('.mw-easel').waitFor();
      await expect.poll(() => inked(papa)).toBe(before);
      await papa.setViewportSize({ width: 640, height: 360 });
      await fits(papa, 'turned', 56);
      await papa.setViewportSize({ width: 360, height: 560 });
      await expect.poll(() => inked(papa)).toBe(before);
      await shot(papa, 'painter-2-paint');
      await shot(tv, 'painter-2-tv');
      await papa.getByRole('button', { name: 'Fertig' }).tap();
      await expect(tv.locator('[data-player=Papa]')).toHaveClass(/done/);
      await expect(papa.getByRole('heading')).toHaveText('Dein Bild ist fertig');
      await fits(papa, 'done');
      await papa.getByRole('button', { name: 'Weitermalen' }).tap();
      await expect.poll(() => inked(papa)).toBe(before);
    } else await flower(papa);
    await papa.getByRole('button', { name: 'Fertig' }).tap();
    await flower(ute);
    if (round === 1) await shot(ute, 'painter-2-paint-wide');
    await line(max, [0.2, 0.8], [0.2, 0.4], [0.5, 0.1], [0.8, 0.4], [0.8, 0.8], [0.2, 0.8]);
    await ute.getByRole('button', { name: 'Fertig' }).tap();
    await max.getByRole('button', { name: 'Fertig' }).tap();

    let own = 0;
    for (let nth = 1; nth <= 3; nth++) {
      await expect(tv.locator('.mw-count')).toContainText(`Bild ${nth} von 3`);
      await expect(tv.locator('.mw-frame path').first()).toBeVisible();
      for (const phone of all) {
        await expect(phone.locator('.mw-numbers button')).toHaveCount(10);
        await expect(phone.getByText('Das ist deins')).toHaveCount(0);
      }
      if (round === 1 && nth === 1) {
        await fits(papa, 'rating upright');
        await fits(ute, 'rating sideways');
        await tv.waitForTimeout(700);
        await corner(screen);
        await shot(tv, 'painter-3-rate-tv');
        await shot(papa, 'painter-3-rate');
        await shot(ute, 'painter-3-rate-wide');
      }
      for (const [i, phone] of all.entries()) {
        const number = String(1 + ((3 * i + 4 * nth) % 10));
        await phone.getByRole('button', { name: number, exact: true }).tap();
        await expect(phone.locator('.mw-numbers .chosen')).toHaveText(number);
        own += await phone.getByText('Das ist deins').count();
      }
    }
    // Everybody has seen their own picture once
    expect(own).toBe(3);
    await expect(tv.locator('.mw-wall figure')).toHaveCount(3);
    await expect(papa.getByRole('heading')).toHaveText(/Dein Bild ist/);
    await hung(screen);
    await shot(tv, `painter-4-wall-${round}`);
    await shot(max, `painter-4-result-${round}`);
    await max.getByRole('button', { name: round < 3 ? 'Nächste Runde' : 'Zum Ergebnis' }).tap({ timeout: 2500 }).catch(() => undefined);
  }
  await expect(tv.locator('.mw-rank')).toHaveCount(3);
  await tv.waitForTimeout(4500);
  await shot(tv, 'painter-5-end');
  await fits(max, 'end');
  await max.getByRole('button', { name: 'Einstellungen' }).tap();
  await expect(tv.locator('.couch-seat')).toHaveCount(3);
  expect(problems).toEqual([]);
});

test('Meisterwerk: a time limit takes what is there, and a second finger ruins nothing', async ({ browser }) => {
  const { tv: screen, code } = await newTv(browser), phones = [await join(browser, code, 'Max'), await join(browser, code, 'Papa'), await join(browser, code, 'Ute')] as const;
  const [tv, max, papa] = await enter('Meisterwerk', phones[0], screen, ...phones);
  await change(max, 'Zeit', /^1 Minute$/);
  await max.getByRole('button', { name: 'Los geht' }).tap();
  await max.getByRole('button', { name: 'Verstanden' }).tap();
  await papa.locator('.mw-easel').waitFor();
  await expect(tv.locator('.time')).toBeVisible();
  await fits(papa, 'painting with a clock', 48);
  await papa.waitForTimeout(200);
  /** Fingers as the browser tells them, in units of the paper */
  await papa.locator('.mw-live').evaluate((canvas) => {
    const box = canvas.getBoundingClientRect();
    const say = (type: string, pointerId: number, x: number, y: number) => canvas.dispatchEvent(new PointerEvent(type, { pointerId, isPrimary: pointerId === 7, pointerType: 'touch', bubbles: true, cancelable: true, clientX: box.left + (x * box.width) / 1000, clientY: box.top + (y * box.height) / 1000 }));
    say('pointerdown', 7, 100, 100);
    for (let x = 100; x <= 500; x += 20) say('pointermove', 7, x, 100);
    say('pointerdown', 8, 900, 900);
    for (let x = 900; x >= 500; x -= 20) say('pointermove', 8, x, 900);
    say('pointerup', 8, 500, 900);
    for (let x = 500; x <= 900; x += 20) say('pointermove', 7, x, 100);
    // Nobody lifts the finger, and nobody taps "Fertig"
  });
  await expect(tv.locator('.mw-count')).toContainText('Bild 1 von 1', { timeout: 20_000 });
  const path = (await tv.locator('.mw-frame path').getAttribute('d'))!;
  await expect(tv.locator('.mw-frame path')).toHaveCount(1);
  expect(path).toBe('M100 100L900 100');
  expect(problems).toEqual([]);
});

test('Meisterwerk: eight people and their pictures fit on the TV', async ({ browser }) => {
  const { tv: screen, code } = await newTv(browser), phones: Page[] = [];
  for (const name of ['Maximilian W', 'Papa', 'Ute', 'Wilhelmine M', 'Ben', 'Anna', 'Opa Heinrich', 'Tom']) phones.push(await join(browser, code, name));
  const [tv, ...all] = await enter('Meisterwerk', phones[0]!, screen, ...phones), host = all[0]!;
  await fits(host, 'what will be played');
  await host.setViewportSize({ width: 640, height: 360 });
  await fits(host, 'what will be played, sideways');
  await shot(host, 'painter-6-ready-wide');
  await host.setViewportSize({ width: 360, height: 560 });
  await host.getByRole('button', { name: 'Los geht' }).tap();
  await host.getByRole('button', { name: 'Verstanden' }).tap();
  for (const [i, phone] of all.entries()) {
    await phone.locator('.mw-easel').waitFor();
    await color(phone, ['Schwarz', 'Braun', 'Rot', 'Orange', 'Gelb', 'Grün', 'Blau', 'Rosa'][i]!);
    await line(phone, [0.1, 0.1 + i / 10], [0.5, 0.9 - i / 10], [0.9, 0.1 + i / 10]);
    if (i === 7) await shot(tv, 'painter-6-eight-paint');
    await phone.getByRole('button', { name: 'Fertig' }).tap();
  }
  for (let nth = 1; nth <= 8; nth++) {
    await expect(tv.locator('.mw-count')).toContainText(`Bild ${nth} von 8`);
    for (const [i, phone] of all.entries()) await phone.getByRole('button', { name: String(1 + ((3 * i + 4 * nth) % 10)), exact: true }).tap();
  }
  await expect(tv.locator('.mw-wall figure')).toHaveCount(8);
  await hung(screen);
  await shot(tv, 'painter-6-eight-wall');
  expect(problems).toEqual([]);
});
