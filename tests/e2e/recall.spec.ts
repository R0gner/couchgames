import { expect } from '@playwright/test';
import { recalled } from './fullest';
import { atRest, change, enter, inGame, inside, join, looksRight, newTv, problems, shot, studio, test, type View } from './helpers';

type Spot = readonly [x: number, y: number];
/** A line through these places, 0 to 1 across the paper */
async function line(page: View, ...places: Spot[]): Promise<void> {
  const box = (await page.locator('.fm-sheet').boundingBox())!, at = ([x, y]: Spot) => [box.x + box.width * x, box.y + box.height * y] as const;
  await page.mouse.move(...at(places[0]!));
  await page.mouse.down();
  for (const p of places.slice(1)) await page.mouse.move(...at(p), { steps: 3 });
  await page.mouse.up();
}
/** A ring that is not quite closed, as a finger does it */
const ring = (x: number, y: number, r: number, gap = 0.1): Spot[] => Array.from({ length: 25 }, (_, i) => [x + r * Math.cos(((2 * Math.PI - gap) * i) / 24), y + r * Math.sin(((2 * Math.PI - gap) * i) / 24)]);
const tool = (page: View, name: string) => page.getByRole('button', { name, exact: true }).tap();
/** So many points of the paper are not white */
const inked = (page: View) => page.locator('.fm-sheet canvas').first().evaluate((c: HTMLCanvasElement) => { const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i]! + d[i + 1]! + d[i + 2]! < 720) n++; return n; });

test('Aus dem Kopf: a TV and two phones play a whole game', async ({ browser }) => {
  test.slow();
  const { tv: screen, code } = await newTv(browser), phones = [await join(browser, code, 'Max'), await join(browser, code, 'Ute', 640, 360)] as const;
  const [tv, max, ute] = await enter('Aus dem Kopf', phones[0], screen, ...phones);
  await change(max, 'Runden', /^Kurz/);
  // Whatever is switched off does not come: there are only logos then
  await max.locator('.ready-choices button', { hasText: 'Alle Arten' }).tap();
  await looksRight(max, 'which kinds');
  await shot(max, 'recall-tv-0-kinds');
  for (const name of ['Verkehrsschilder', 'Flaggen', 'Andere Zeichen']) await max.getByRole('button', { name }).tap();
  await max.getByRole('button', { name: /^(Fertig|Weiter|So ist es gut)/ }).tap();
  await expect(max.locator('.ready-choices button', { hasText: 'Nur eine Art' })).toBeVisible();
  await looksRight(max, 'what will be played');
  await max.getByRole('button', { name: 'Los geht' }).tap();
  await expect(tv.getByRole('heading', { name: 'Aus dem Kopf' })).toBeVisible();
  await looksRight(max, 'intro');
  await shot(max, 'recall-tv-0-intro-phone');
  await max.getByRole('button', { name: 'Verstanden' }).tap();

  for (let round = 1; round <= 3; round++) {
    await expect(tv.locator('.fm-count')).toHaveText(`Runde ${round} von 3`);
    const what = (await tv.getByRole('heading').textContent())!;
    await expect(max.getByRole('heading')).toHaveText(what);
    await max.getByRole('button', { name: 'Weiß ich nicht' }).waitFor();
    if (round === 1) {
      await looksRight(tv, 'drawing, TV');
      await looksRight(max, 'nothing drawn yet');
      await tool(max, 'Dicker Stift');
      await line(max, ...ring(0.5, 0.5, 0.3));
      const outline = await inked(max);
      await tool(max, 'Fläche füllen');
      await line(max, [0.5, 0.5]);
      const full = await inked(max);
      // Inside of the ring, although it is not closed: a disc of this size, up to a tenth
      expect(full).toBeGreaterThan(outline);
      expect(Math.abs(full / (Math.PI * 325 ** 2) - 1)).toBeLessThan(0.1);
      await shot(max, 'recall-tv-1-poured');
      // The same paint at the same place again is nothing that has to be taken back
      await line(max, [0.5, 0.5]);
      await tool(max, 'Letzten Schritt zurücknehmen');
      await expect.poll(() => inked(max)).toBe(outline);
      await line(max, [0.5, 0.5]);
      await tool(max, 'Weiß');
      await tool(max, 'Dicker Stift');
      await line(max, [0.3, 0.5], [0.7, 0.5]);
      const rubbed = await inked(max);
      expect(rubbed).toBeLessThan(full);
      // Loading the page again loses nothing, turning neither
      await max.waitForTimeout(300);
      await max.reload();
      await max.locator('.fm-easel').waitFor();
      await expect.poll(() => inked(max)).toBe(rubbed);
      await max.setViewportSize({ width: 640, height: 360 });
      await looksRight(max, 'turned');
      await max.setViewportSize({ width: 360, height: 560 });
      await expect.poll(() => inked(max)).toBe(rubbed);
      await looksRight(max, 'drawing upright');
      await max.getByRole('button', { name: 'Fertig' }).tap();
      await expect(tv.locator('[data-player=Max]')).toHaveClass(/done/);
      await expect(max.getByRole('heading')).toHaveText('Deine Zeichnung ist fertig');
      await looksRight(max, 'done');
      await shot(max, 'recall-tv-2-done');
      await shot(tv, 'recall-tv-2-tv');
      // Never what somebody draws
      expect(await tv.locator('canvas').count()).toBe(0);
      await max.getByRole('button', { name: 'Weiterzeichnen' }).tap();
      await expect.poll(() => inked(max)).toBe(rubbed);
    } else await line(max, ...ring(0.5, 0.5, 0.3));
    await max.getByRole('button', { name: 'Fertig' }).tap();
    if (round === 2) {
      await ute.getByRole('button', { name: 'Weiß ich nicht' }).tap();
      await expect(ute.getByRole('heading')).toHaveText('Macht nichts!');
      await looksRight(ute, 'does not know');
      await shot(ute, 'recall-tv-2-passed-wide');
    } else {
      await line(ute, ...ring(0.4, 0.4, 0.2), [0.9, 0.9]);
      await looksRight(ute, 'drawing sideways');
      await shot(ute, 'recall-tv-1-draw-wide');
      await ute.getByRole('button', { name: 'Fertig' }).tap();
    }
    const drawings = round === 2 ? 1 : 2;
    await expect(tv.locator('.step-0 .fm-wall figure')).toHaveCount(drawings, { timeout: 10_000 });
    // No points and no original while people laugh
    expect(await tv.locator('.fm-wall strong, .fm-real').count()).toBe(0);
    await expect(max.getByRole('heading')).toHaveText('Schau jetzt auf den Fernseher');
    await expect(tv.locator('.step-1 .fm-original .fm-real')).toBeVisible({ timeout: 10_000 });
    await expect(tv.locator('.step-3 .fm-wall strong')).toHaveCount(drawings, { timeout: 15_000 });
    await shot(tv, `recall-tv-3-solution-${round}`);
    await expect(max.getByRole('heading')).toHaveText(/^\d+ Punkte?$/);
    // What is on the phone is what counts up on the TV
    expect(await tv.locator('[data-player=Max] strong').textContent()).toBe(/\d+/.exec((await max.getByRole('heading').textContent())!)![0]);
    if (round === 2) await expect(ute.getByRole('heading')).toHaveText('Diesmal ohne dich');
    for (const [name, phone] of [['upright', max], ['sideways', ute]] as const) { await looksRight(phone, `solution ${name}`); await shot(phone, `recall-tv-4-result-${round}-${name}`); }
    await looksRight(tv, 'solution, TV');
    await max.getByRole('button', { name: round < 3 ? 'Nächste Runde' : 'Zum Ergebnis' }).tap();
  }
  await expect(tv.locator('.fm-rank')).toHaveCount(2);
  await tv.waitForTimeout(2000);
  await shot(tv, 'recall-tv-5-end');
  await shot(max, 'recall-tv-5-end-phone');
  await looksRight(tv, 'end, TV');
  await looksRight(max, 'end');
  await max.getByRole('button', { name: 'Einstellungen' }).tap();
  await expect(tv.locator('.couch-seat')).toHaveCount(2);
  expect(problems).toEqual([]);
});

test('Aus dem Kopf: a time limit takes what is there, sent or not', async ({ browser }) => {
  const { tv: screen, code } = await newTv(browser), phones = [await join(browser, code, 'Max'), await join(browser, code, 'Ute')] as const;
  const [tv, max, ute] = await enter('Aus dem Kopf', phones[0], screen, ...phones);
  await change(max, 'Zeit', /^1 Minute$/);
  await max.getByRole('button', { name: 'Los geht' }).tap();
  await max.getByRole('button', { name: 'Verstanden' }).tap();
  await ute.locator('.fm-easel').waitFor();
  await expect(tv.locator('.time')).toBeVisible();
  await looksRight(ute, 'drawing with a clock');
  const box = (await ute.locator('.fm-sheet').boundingBox())!;
  await ute.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.5);
  await ute.mouse.down();
  await ute.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.5, { steps: 10 });
  // Nobody lifts the finger, and nobody taps "Fertig"
  await expect(tv.locator('.fm-wall figure')).toHaveCount(1, { timeout: 75_000 });
  await expect(tv.locator('.fm-wall [data-player=Ute]')).toBeVisible();
  expect(problems).toEqual([]);
});

const GO = /^(Los geht|Let’s go)/;
for (const [width, height, name, english] of [[360, 560, 'upright', false], [640, 320, 'lying', false], [412, 850, 'tall', false], [360, 560, 'English', true]] as const) {
  test(`every page of a phone beside the TV at its fullest, ${name}`, async ({ browser }) => {
    const { tv, code } = await newTv(browser), page = await join(browser, code, 'Maximiliane1'), film = await studio(page);
    if (english) await page.evaluate(() => { localStorage.setItem('couch.language', JSON.stringify('en')); });
    await page.reload();
    await page.locator('.lb-tile[data-game=recall]').tap();
    await page.getByRole('button', { name: GO }).tap();
    await inGame(tv, page);
    const me = inside(page);
    await me.getByRole('button', { name: GO }).tap();
    await me.getByRole('button', { name: /^(Verstanden|Got it)/ }).waitFor();
    film.take();
    await page.setViewportSize({ width, height });
    await atRest(me);
    const look = async (what: string): Promise<void> => { await page.waitForTimeout(130); await shot(page, `recall-beside-${name}-${what}`); await looksRight(me, what); };
    await look('0-intro');
    let n = 1;
    for (const { name: sign, text, paints, paper, solution, drawn } of recalled(english)) {
      const view = { phase: 'draw', step: 0, n: n++, of: 20, text, paints, paper, left: 45 as number | null, solution: null as object | null, mine: drawn[5]!.ops as unknown, got: 0, done: false, passed: false, waiting: [], skip: false, next: false, result: null as object | null, total: 480, rank: 1 };
      film.show({}, view);
      await look(`${sign}-1-draw`);
      film.show({}, { ...view, done: true });
      await look(`${sign}-2-sent`);
      const shown = { ...view, phase: 'show', step: 3, left: null, solution, next: true };
      for (const [i, d] of drawn.slice(0, 2).entries()) { film.show({}, { ...shown, n: n++, result: { ...d, best: !i } }); await look(`${sign}-3-result-${i}`); }
      film.show({}, { ...shown, n: n++, result: null });
      await look(`${sign}-3-nothing`);
    }
    expect(problems).toEqual([]);
  });
}
