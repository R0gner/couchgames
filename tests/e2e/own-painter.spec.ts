/** "Meisterwerk" on one page (#33): everything there is to see with the longest task and eight people, and a whole game without any TV */
import { expect, test, type Page } from '@playwright/test';
import { words as EN } from '../../games/painter/questions/en/things';
import { THINGS as DE } from '../../games/painter/questions/things';
import { atRest, bots, inGame, inside, listen, problems, shot, studio, without, wrong, type View } from './helpers';

const fits = async (page: View, what: string): Promise<void> => {
  // Below a small picture a long name is shortened, the colour says the rest. Lying, four tools stand beside each other so that the paper stays large. The colours are lower where the paper would become smaller than a hand.
  expect.soft((await wrong(page)).filter((w) => !/rounds-bar|shortened: B\. "Anneliese|small target: BUTTON\.?\S* ".*" (4[89]|5\d|6[0-3]|7\d)x(50|54|6\d)/.test(w)), what).toEqual([]);
  expect.soft(await page.evaluate(() => {
    const out: string[] = [], box = (e: Element) => e.getBoundingClientRect(), name = (e: Element) => `${e.className || e.tagName} "${(e.textContent ?? '').slice(0, 30)}"`;
    const parts = Array.from(document.querySelectorAll('.own-page > *, .mw-easel > *, .mw-sheet, .mw-below, .mw-beside, .mw-hanging figure')).filter((e) => box(e).height > 0);
    parts.forEach((a, i) => parts.slice(i + 1).forEach((b) => {
      const [p, q] = [box(a), box(b)];
      if (!a.contains(b) && !b.contains(a) && Math.min(p.right, q.right) - Math.max(p.left, q.left) > 1 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 1) out.push(`${name(a)} over ${name(b)}`);
    }));
    document.querySelectorAll('.own-page header, .own-page > main, .own-page > footer, .mw-easel').forEach((e) => { if (e.scrollHeight > e.clientHeight + 2) out.push(`cut off below: ${name(e)}`); });
    document.querySelectorAll('.own-page *').forEach((e) => { const r = box(e); if (r.height && !e.closest('svg') && (r.bottom > innerHeight + 0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.left < -0.5)) out.push(`outside: ${name(e)}`); });
    // So small a picture may get in the worst case
    document.querySelectorAll('.mw-sheet').forEach((e) => { if (box(e).height < 235) out.push(`small paper: ${box(e).height}`); });
    document.querySelectorAll('.mw-seen').forEach((e) => { if (box(e).height < 95) out.push(`small picture: ${box(e).height}`); });
    document.querySelectorAll('.mw-hanging figure > div').forEach((e) => { if (box(e).height < 71.5) out.push(`small on the wall: ${box(e).height}`); });
    return out;
  }), what).toEqual([]);
};

const longest = (things: readonly string[]): string => things.slice().sort((a, b) => b.length - a.length)[0]!;
const snowman = [{ c: 6, b: 0, p: [500, 100, 620, 200, 500, 320, 380, 200, 500, 100] }, { c: 6, b: 0, p: [500, 330, 760, 600, 500, 900, 240, 600, 500, 330] }, { c: 2, b: 1, p: [380, 330, 620, 330, 680, 480] }, { c: 0, b: 1, p: [460, 180] }, { c: 0, b: 1, p: [540, 180] }];
const SIZES = [[360, 560, 'upright', false], [640, 320, 'lying', false], [1280, 720, 'laptop', false], [412, 850, 'tall', false], [844, 390, 'wide', false], [360, 560, 'English', true]] as const;
for (const [width, height, name, english] of SIZES) {
  test(`every page at its fullest, eight people, ${name}`, async ({ browser, baseURL }) => {
    test.setTimeout(100_000);
    const { page, code } = await without(browser, 'Maximiliane1', ...(name === 'laptop' ? [360, 560] as const : [width, height] as const)), film = await studio(page);
    const others = bots(7, code, baseURL!), go = /^(Los geht|Let’s go)/;
    await expect(page.locator('.lb-crew svg.figure, .lb-crew .figure')).toHaveCount(8);
    if (name === 'laptop') await page.setViewportSize({ width, height });
    if (english) { await page.evaluate(() => { localStorage.setItem('couch.language', JSON.stringify('en')); }); await page.reload(); }
    await page.locator('.lb-tile', { hasText: english ? 'Masterpiece' : 'Meisterwerk' }).tap();
    await page.getByRole('button', { name: go }).tap();
    await inGame(page);
    const me = inside(page), look = async (what: string): Promise<void> => { await page.waitForTimeout(130); await shot(page, `painter-${name}-${what}`); await fits(me, what); };
    await me.getByRole('button', { name: go }).tap();
    await me.locator('.own-rules').waitFor();
    await look('0-rules');
    const people = film.take();
    await atRest(me);
    let n = 1;
    for (const thing of [longest(english ? Object.values(EN).map(String) : DE.map((t) => t.text)), english ? 'A snowman' : 'Ein Schneemann']) {
      // The worst there may be first, then what it usually is
      const worst = n === 1, crowd = worst ? people : people.slice(0, 4), rest = crowd.slice(1), some = rest.slice(0, 2), total = Object.fromEntries(crowd.map((id, i) => [id, 240 - i * 7]));
      const both = { step: 0, n: worst ? 2 : 1, of: 3, thing, left: worst ? 8 : null, picture: null as unknown, nth: 0, pictures: 0 };
      const picture = { ...both, phase: 'paint', done: some, waiting: crowd.filter((id) => !some.includes(id)), ready: false, wall: [] as object[], total };
      const view = { ...both, phase: 'paint', mine: snowman as unknown, got: 0, done: false, waiting: [], rated: null as number | null, own: false, skip: false, next: false, result: null, wall: [], total: 240, rank: 1 };
      const show = (p: object, v: object): void => film.show({ ...picture, ...p }, { ...view, ...v }, crowd);
      show({}, {});
      await look(`${n}-1-paint`);
      show({ done: crowd.slice(0, 1), waiting: rest }, { done: true, skip: worst });
      await look(`${n}-2-sent`);
      const sure = me.getByRole('button', { name: english ? /^Go on without/ : /^Ohne/ });
      if (worst) { await sure.tap(); await look(`${n}-2-sure`); }
      const rating = { phase: 'rate', picture: snowman, nth: 2, pictures: crowd.length };
      show({ ...rating }, { ...rating });
      await look(`${n}-3-rate`);
      show({ ...rating, done: crowd.slice(0, 1), waiting: rest }, { ...rating, rated: 7, own: worst, skip: worst });
      await look(`${n}-4-rated`);
      if (worst) { await sure.tap(); await look(`${n}-4-sure`); }
      for (const amount of worst ? [8, 7, 5, 3] : [4, 2, 1]) {
        const hung = { phase: 'show', left: null, wall: crowd.slice(0, amount).map((id, i) => ({ id, picture: snowman, points: 100 - i * 9, average: 9.7 - i })) };
        show({ ...hung, done: [], waiting: [], n: worst ? 2 + amount : 1 }, { ...hung, wall: [], n: worst ? 2 + amount : 1 });
        await look(`${n}-5-wall-${amount}`);
        show({ ...hung, step: 1, done: [], waiting: [], n: worst ? 2 + amount : 1 }, { ...hung, step: 1, next: true, n: worst ? 2 + amount : 1 });
        if (amount === 8 || amount === 4) await look(`${n}-6-points-${amount}`);
        await expect(me.locator('.mw-hanging figure')).toHaveCount(amount);
      }
      n++;
    }
    film.show({ phase: 'end', step: 0, n: 3, of: 3, thing: '', left: null, picture: null, nth: 0, pictures: 0, done: [], waiting: [], ready: false, wall: [], total: Object.fromEntries(people.map((id, i) => [id, 640 - i * 50])) }, { phase: 'end', step: 0, n: 3, of: 3, thing: '', left: null, picture: null, nth: 0, pictures: 0, mine: null, got: 0, done: false, waiting: [], rated: null, own: false, skip: false, next: false, result: null, wall: [], total: 640, rank: 1 });
    await look('7-end');
    others.forEach((b) => b.close());
    expect(problems).toEqual([]);
  });
}

/** A line from one corner of the paper to the other, with whatever this device has */
async function paint(device: Page, page: View): Promise<void> {
  await page.locator('.mw-sheet').waitFor();
  const box = (await page.locator('.mw-sheet').boundingBox())!;
  await device.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.2);
  await device.mouse.down();
  await device.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.7, { steps: 6 });
  await device.mouse.up();
}

test('a whole game: two phones and a laptop, without any TV', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page, code } = await without(browser, 'Ute'), devices = [page];
  for (const name of ['Cem', 'Ben']) {
    const pc = listen(await (await browser.newContext({ viewport: name === 'Cem' ? { width: 1280, height: 720 } : { width: 1024, height: 640 } })).newPage());
    await pc.goto(`/#${code}.away`);
    await pc.getByRole('button', { name: 'Nur mit diesem Computer' }).click();
    await pc.locator('#name').fill(name);
    await pc.keyboard.press('Enter');
    devices.push(pc);
  }
  await expect(page.locator('.lb-crew svg.figure, .lb-crew .figure')).toHaveCount(3);
  await page.locator('.lb-tile', { hasText: 'Meisterwerk' }).tap();
  await page.getByRole('button', { name: 'Los geht' }).tap();
  await inGame(...devices);
  const [ute, cem, ben] = devices.map((d) => inside(d)) as [View, View, View], all = [ute, cem, ben];
  for (const p of all) await atRest(p);
  await ute.getByRole('button', { name: 'Los geht' }).tap();
  await ute.getByRole('button', { name: 'Verstanden' }).tap();
  for (let round = 1; round <= 3; round++) {
    for (const [i, p] of all.entries()) { await paint(devices[i]!, p); await fits(p, `${round}, painting ${i}`); }
    if (round === 1) {
      // What was painted is still there after loading the page again, and whoever goes on painting is waited for
      await ute.getByRole('button', { name: 'Fertig' }).tap();
      await expect(ute.getByText('Dein Bild ist fertig')).toBeVisible();
      await expect(ute.getByText('Wir warten noch auf Cem und Ben')).toBeVisible();
      await ute.getByRole('button', { name: 'Weitermalen' }).tap();
      await expect(ute.getByRole('button', { name: 'Fertig' })).toBeEnabled();
    }
    for (const p of all) await p.getByRole('button', { name: 'Fertig' }).click();
    for (let nth = 1; nth <= 3; nth++) {
      for (const p of all) await expect(p.getByText(`Bild ${nth} von 3`)).toBeVisible({ timeout: 15_000 });
      await ute.locator('.mw-numbers').getByRole('button', { name: '7', exact: true }).tap();
      // On a computer the digits do the same
      await devices[1]!.keyboard.press('0');
      await expect(cem.locator('.mw-numbers .chosen')).toHaveText('10');
      await ben.locator('.mw-numbers button').nth(nth).click();
      await fits(cem, `${round}, rating ${nth}`);
    }
    for (const p of all) await expect(p.locator('.mw-hanging figure')).toHaveCount(3, { timeout: 15_000 });
    await expect(ute.locator('.mw-next')).toBeEnabled({ timeout: 15_000 });
    await expect(cem.getByText('Gleich geht es weiter')).toBeVisible();
    for (const [i, p] of all.entries()) { await shot(devices[i]!, `painter-real-${round}-${i}`); await fits(p, `${round}, wall ${i}`); }
    if (round === 1) {
      await ute.locator('.mw-hanging .pic-thumb').first().tap();
      await expect(ute.locator('.pic-dialog')).toBeVisible();
      await ute.locator('.pic-close').tap();
    }
    await ute.locator('.mw-next').tap();
  }
  for (const p of all) await expect(p.locator('.own-place')).toHaveCount(3);
  expect(problems).toEqual([]);
});
