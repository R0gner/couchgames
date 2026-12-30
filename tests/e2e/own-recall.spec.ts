/** "Aus dem Kopf" on one page (#33): everything there is to see with the longest texts and eight people, and a whole game without any TV */
import { expect, type Page } from '@playwright/test';
import { recalled } from './fullest';
import { atRest, bots, change, inGame, inside, listen, problems, shot, studio, without, looksRight, test, type View } from './helpers';

/** Letters and buttons are for the check, how large a drawing has to be is not */
const fits = async (page: View, what: string): Promise<void> => {
  await looksRight(page, what);
  expect.soft(await page.evaluate(() => {
    const out: string[] = [];
    // The longer side: so small it may get in the worst case, and all of it can be seen
    for (const [selector, least] of [['.fm-sheet', 230], ['.fm-cards .fm-card', 68], ['.fm-compared > div > .fm-card', 128]] as const) document.querySelectorAll(selector).forEach((e) => {
      const { left, top, right, bottom, width, height } = e.getBoundingClientRect();
      if (getComputedStyle(e).visibility === 'hidden') return;
      if (Math.max(width, height) < least) out.push(`small: ${selector} ${width} x ${height}`);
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
    await page.locator('.lb-tile[data-game=recall]').tap();
    await page.getByRole('button', { name: go }).tap();
    await inGame(page);
    const me = inside(page), look = async (what: string): Promise<void> => { await page.waitForTimeout(130); await shot(page, `recall-${name}-${what}`); await fits(me, what); };
    await look('0-ready');
    await me.getByRole('button', { name: go }).tap();
    await me.locator('.own-rules').waitFor();
    await look('0-rules');
    const people = film.take();
    await atRest(me);
    let n = 1;
    for (const { name: sign, text, paints, paper, solution, drawn } of recalled(english)) {
      // The worst there may be, and at last a usual evening of four
      const usual = sign === 'high' || sign === 'wide', crowd = usual ? people.slice(0, 4) : people, rest = crowd.slice(1), total = Object.fromEntries(crowd.map((id, i) => [id, 480 - i * 7]));
      const both = { phase: 'draw', step: 0, n, of: 20, text, paints, paper, left: usual ? null : 8, solution: null as object | null };
      const picture = { ...both, done: rest.slice(0, 2), waiting: [crowd[0]!, ...rest.slice(2)], ready: false, drawn: [] as object[], total };
      const view = { ...both, mine: drawn[0]!.ops as unknown, got: 0, done: false, passed: false, waiting: [], skip: false, next: false, result: null, total: 480, rank: 1 };
      const show = (p: object, v: object = {}): void => film.show({ ...picture, ...p }, { ...view, ...p, ...v }, crowd);
      const next = (): { n: number } => { both.n = picture.n = view.n = ++n; return { n }; };
      show({}, { mine: [] });
      await look(`${sign}-1-empty`);
      show(next());
      await look(`${sign}-1-draw`);
      const sent = { done: crowd.slice(0, 1), waiting: rest };
      show(sent, { done: true, skip: !usual });
      await look(`${sign}-2-sent`);
      if (sign === 'rings') { await me.getByRole('button', { name: english ? /^Go on without/ : /^Ohne/ }).tap(); await look(`${sign}-2-sure`); }
      show({ ...sent, ...next() }, { done: true, passed: true });
      await look(`${sign}-2-passed`);
      for (const amount of usual ? [4, 2, 1] : [8, 5, 3, 0]) {
        const shown = { phase: 'show', left: null, done: [], waiting: [], ...next() }, hung = drawn.slice(0, amount).map((d, i) => ({ ...d, id: crowd[i]! })), hidden = hung.map((d) => ({ ...d, points: null, lay: null }));
        const places = (): Promise<number[][]> => me.locator('.fm-cards figure').evaluateAll((all) => all.map((e) => [(e as HTMLElement).offsetLeft, (e as HTMLElement).offsetTop]));
        if (amount) { show({ ...shown, drawn: hidden }); await expect(me.locator('.fm-cards figure')).toHaveCount(amount); await look(`${sign}-3-${amount}-drawings`); }
        show({ ...shown, step: 1, solution, drawn: hidden });
        await look(`${sign}-4-${amount}-original`);
        const hangs = await places();
        show({ ...shown, step: 2, solution, drawn: hung });
        show({ ...shown, step: 3, solution, drawn: hung }, { next: true });
        await expect(me.locator('.fm-next')).toBeEnabled();
        await look(`${sign}-5-${amount}-points`);
        // Nothing may move when the points come
        if (amount > 1) expect.soft(await places(), `${sign} ${amount}`).toEqual(hangs);
        if (amount === 8 || amount === 4) {
          await me.locator('.fm-cards button.fm-card').nth(1).click();
          await me.locator('.fm-large').waitFor();
          await look(`${sign}-6-large`);
          await me.locator('.fm-large header button').click();
          await expect(me.locator('.fm-large')).toHaveCount(0);
        }
      }
      next();
    }
    const end = { phase: 'end', step: 0, n: 3, of: 3, text: '', paints: [], paper: null, left: null, solution: null };
    film.show({ ...end, done: [], waiting: [], ready: false, drawn: [], total: Object.fromEntries(people.map((id, i) => [id, 640 - i * 50])) }, { ...end, mine: null, got: 0, done: false, passed: false, waiting: [], skip: false, next: false, result: null, total: 640, rank: 1 });
    await look('7-end');
    others.forEach((b) => b.close());
    expect(problems).toEqual([]);
  });
}

/** A round thing in the middle of the paper, with whatever this device has */
async function draw(device: Page, page: View): Promise<void> {
  await page.locator('.fm-sheet').waitFor();
  const box = (await page.locator('.fm-sheet').boundingBox())!, at = (i: number) => [box.x + box.width * (0.5 + 0.3 * Math.cos(i / 2)), box.y + box.height * (0.5 + 0.3 * Math.sin(i / 2))] as const;
  await device.mouse.move(...at(0));
  await device.mouse.down();
  for (let i = 1; i <= 13; i++) await device.mouse.move(...at(i), { steps: 2 });
  await device.mouse.up();
}

test('one phone alone plays a whole game', async ({ browser }) => {
  const { page } = await without(browser, 'Ute');
  await page.locator('.lb-tile[data-game=recall]').tap();
  await page.getByRole('button', { name: 'Los geht' }).tap();
  await inGame(page);
  const me = inside(page);
  await atRest(me);
  await change(me, 'Runden', /^Kurz/);
  await me.getByRole('button', { name: 'Los geht' }).tap();
  await me.getByRole('button', { name: 'Verstanden' }).tap();
  for (let round = 1; round <= 3; round++) {
    await me.locator('.fm-easel').waitFor();
    await fits(me, `${round}, empty`);
    if (round === 2) {
      // Nobody has to invent something
      await me.getByRole('button', { name: 'Weiß ich nicht' }).tap();
      await expect(me.getByRole('heading', { name: 'Macht nichts!' })).toBeVisible();
      await expect(me.locator('.fm-alone .fm-real, .fm-hanging .fm-real').first()).toBeVisible({ timeout: 15_000 });
    } else {
      await draw(page, me);
      await me.getByRole('button', { name: 'Fertig' }).tap();
      await expect(me.getByText('So hast du es gezeichnet')).toBeVisible({ timeout: 15_000 });
      await shot(page, `recall-alone-${round}-drawing`);
      await expect(me.locator('.fm-alone .fm-real')).toBeVisible({ timeout: 15_000 });
      await shot(page, `recall-alone-${round}-original`);
    }
    await expect(me.locator('.fm-next')).toBeEnabled({ timeout: 20_000 });
    await shot(page, `recall-alone-${round}-points`);
    await fits(me, `${round}, solution`);
    await me.locator('.fm-next').tap();
  }
  await expect(me.getByRole('heading', { name: 'Geschafft!' })).toBeVisible();
  await shot(page, 'recall-alone-end');
  expect(problems).toEqual([]);
});

test('a phone and a laptop, without any TV', async ({ browser }) => {
  const { page, code } = await without(browser, 'Ute'), pc = listen(await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage());
  await pc.goto(`/#${code}.away`);
  await pc.getByRole('button', { name: 'Nur mit diesem Computer' }).click();
  await pc.locator('#name').fill('Cem');
  await pc.keyboard.press('Enter');
  await expect(page.locator('.lb-crew svg.figure, .lb-crew .figure')).toHaveCount(2);
  await page.locator('.lb-tile[data-game=recall]').tap();
  await page.getByRole('button', { name: 'Los geht' }).tap();
  await inGame(page, pc);
  const ute = inside(page), cem = inside(pc);
  for (const p of [ute, cem]) await atRest(p);
  await ute.getByRole('button', { name: 'Los geht' }).tap();
  await ute.getByRole('button', { name: 'Verstanden' }).tap();
  await draw(page, ute);
  await draw(pc, cem);
  await fits(cem, 'drawing with a mouse');
  await ute.getByRole('button', { name: 'Fertig' }).tap();
  await expect(ute.getByText('Wir warten noch auf Cem')).toBeVisible();
  await ute.getByRole('button', { name: 'Weiterzeichnen' }).tap();
  await expect(ute.getByRole('button', { name: 'Fertig' })).toBeEnabled();
  for (const p of [ute, cem]) await p.getByRole('button', { name: 'Fertig' }).click();
  for (const p of [ute, cem]) await expect(p.locator('.fm-cards figure:not(.original)')).toHaveCount(2, { timeout: 15_000 });
  await expect(ute.locator('.fm-next')).toBeEnabled({ timeout: 25_000 });
  await expect(cem.getByText('Gleich geht es weiter')).toBeVisible();
  for (const [i, p] of [ute, cem].entries()) { await shot([page, pc][i]!, `recall-real-${i}`); await fits(p, `solution ${i}`); }
  await cem.locator('.fm-cards button').first().click();
  await expect(cem.locator('.fm-large')).toBeVisible();
  await pc.keyboard.press('Escape');
  await expect(cem.locator('.fm-large')).toHaveCount(0);
  await ute.locator('.fm-next').tap();
  await expect(cem.locator('.fm-easel')).toBeVisible();
  expect(problems).toEqual([]);
});
