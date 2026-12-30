/** "Meisterwerk" on one page (#33): everything there is to see with the longest task and eight people, and a whole game without any TV */
import { expect, type Page } from '@playwright/test';
import { snowman, thing as longest } from './fullest';
import { atRest, bots, inGame, inside, listen, problems, shot, studio, without, looksRight, test, type View } from './helpers';

/** Letters and buttons are for the check, how large a picture has to be is not */
const fits = async (page: View, what: string): Promise<void> => {
  await looksRight(page, what);
  expect.soft(await page.evaluate(() => {
    const out: string[] = [];
    // So small a picture may get in the worst case, and all of it can be seen
    for (const [selector, least] of [['.mw-sheet', 235], ['.mw-seen', 95], ['.mw-hanging figure > div', 71.5]] as const) document.querySelectorAll(selector).forEach((e) => {
      const { left, top, right, bottom, height } = e.getBoundingClientRect();
      if (height < least) out.push(`small: ${selector} ${height}`);
      if (left < -0.5 || top < -0.5 || right > innerWidth + 0.5 || bottom > innerHeight + 0.5) out.push(`outside: ${selector}`);
    });
    return out;
  }), what).toEqual([]);
};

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
    for (const thing of [longest(english), english ? 'A snowman' : 'Ein Schneemann']) {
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
        // A phone that was asleep or loads again gets the wall with its points at once
        show({ ...hung, step: 1, done: [], waiting: [], n: 12 + amount }, { ...hung, step: 1, next: true, n: 12 + amount });
        await expect(me.locator('.mw-hanging figure')).toHaveCount(amount);
        await look(`${n}-5-back-${amount}`);
        show({ ...hung, done: [], waiting: [], n: worst ? 2 + amount : 1 }, { ...hung, wall: [], n: worst ? 2 + amount : 1 });
        await look(`${n}-5-wall-${amount}`);
        // Nothing may move when the points come
        const places = (): Promise<number[][]> => me.locator('.mw-hanging figure').evaluateAll((all) => all.map((e) => [(e as HTMLElement).offsetLeft, (e as HTMLElement).offsetTop])), hangs = await places();
        show({ ...hung, step: 1, done: [], waiting: [], n: worst ? 2 + amount : 1 }, { ...hung, step: 1, next: true, n: worst ? 2 + amount : 1 });
        if (amount === 8 || amount === 4) await look(`${n}-6-points-${amount}`);
        await expect(me.locator('.mw-hanging figure')).toHaveCount(amount);
        expect.soft(await places(), `${amount}`).toEqual(hangs);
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
