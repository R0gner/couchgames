/** A phone beside the TV in "Schätz mal", at its fullest: the longest texts, every kind of question, in both languages and both directions */
import { expect } from '@playwright/test';
import { cases, gone } from './fullest';
import { inGame, inside, join, listen, looksRight, newTv, phoneContext, problems, shot, studio, test } from './helpers';

test('four things are put in order: pushed with a finger, or tapped one after the other', async ({ browser }) => {
  const page = listen(await (await phoneContext(browser, 384, 760)).newPage());
  await page.goto('/#test');
  await page.getByRole('button', { name: /^Reihenfolge/ }).tap();
  const cards = page.locator('.order-list button'), names = async () => (await cards.evaluateAll((all) => all.slice().sort((a, b) => Number((a as HTMLElement).dataset.place) - Number((b as HTMLElement).dataset.place)).map((e) => e.textContent!)));
  const [a, b, c, d] = await names() as [string, string, string, string], card = (name: string) => page.locator('.order-list button', { hasText: name });
  // From the first place to the third one, with the mouse as a finger
  const from = (await card(a).boundingBox())!, to = (await card(c).boundingBox())!, x = from.x + 60;
  await page.mouse.move(x, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(x, to.y + to.height / 2, { steps: 8 });
  await shot(page, 'order-pushed');
  await page.mouse.up();
  expect(await names()).toEqual([b, c, a, d]);
  await card(b).tap();
  await expect(card(b)).toHaveClass(/chosen/);
  await card(d).tap();
  expect(await names()).toEqual([d, c, a, b]);
  // The same one twice changes nothing
  await card(c).tap();
  await card(c).tap();
  await expect(page.locator('.order-list .chosen')).toHaveCount(0);
  expect(await names()).toEqual([d, c, a, b]);
  await page.locator('.send').tap();
  await page.locator('.trial-phone').getByRole('button', { name: 'Ändern' }).tap();
  expect(await names()).toEqual([d, c, a, b]);
  await page.locator('.send').tap();
  await expect(page.locator('.order-table.solved .order-cell.right')).toHaveCount(4, { timeout: 20_000 });
  await expect(page.locator('.trial-phone').getByRole('heading')).toHaveText(/Punkte?$/, { timeout: 20_000 });
  expect(problems).toEqual([]);
});

test('more of a picture is asked twice, and shows more', async ({ browser }) => {
  const page = listen(await (await phoneContext(browser, 384, 760)).newPage());
  await page.goto('/#test');
  await page.getByRole('button', { name: /^Ganz nah dran/ }).tap();
  const picture = () => page.locator('.ask-picture img').getAttribute('src'), more = page.getByRole('button', { name: 'Mehr vom Bild zeigen' }), first = await picture();
  await more.tap();
  await page.getByRole('button', { name: 'Nein', exact: true }).tap();
  expect(await picture()).toBe(first);
  await more.tap();
  await expect(page.getByText('höchstens 70 Punkte')).toBeVisible();
  await page.getByRole('button', { name: 'Ja, zeigen' }).tap();
  await expect.poll(picture).not.toBe(first);
  await more.tap();
  await expect(page.getByText('höchstens 40 Punkte')).toBeVisible();
  await page.getByRole('button', { name: 'Ja, zeigen' }).tap();
  await expect(more).toHaveCount(0);
  await shot(page, 'close-most');
  // The TV still shows what everybody has begun with
  expect(await page.locator('.trial-tv .close img').getAttribute('src')).toBe(first);
  await page.locator('.choices button').first().tap();
  await expect(page.locator('.tiles .right')).toBeVisible({ timeout: 20_000 });
  expect(await page.locator('.trial-tv .close img').getAttribute('src')).not.toBe(first);
  expect(problems).toEqual([]);
});

const GO = /^(Los geht|Let’s go)/;
for (const [width, height, name, english] of [[360, 560, 'upright', false], [640, 320, 'lying', false], [360, 560, 'English', true]] as const) {
  test(`every kind of question on a phone beside the TV, ${name}`, async ({ browser }) => {
    test.setTimeout(150_000);
    const { tv, code } = await newTv(browser), page = await join(browser, code, 'Maximiliane1'), film = await studio(page);
    if (english) await page.evaluate(() => { localStorage.setItem('couch.language', JSON.stringify('en')); });
    await page.reload();
    await page.locator('.lb-tile[data-game=guess]').tap();
    await page.getByRole('button', { name: GO }).tap();
    await inGame(tv, page);
    const me = inside(page);
    await me.getByRole('button', { name: GO }).tap();
    await me.getByRole('button', { name: /^(Verstanden|Got it)/ }).waitFor();
    const [you] = film.take(), others = ['b', 'c'];
    await page.setViewportSize({ width, height });
    const look = async (what: string): Promise<void> => { await page.waitForTimeout(150); await shot(page, `phone-${name}-${what}`); await looksRight(me, what); };
    let n = 1;
    for (const c of cases(english)) {
      const q = { unit: '', ...c.q, ...(c.first ? { visible: true } : {}) }, hidden = c.first ? { ...gone(c.q), unit: '' } : q;
      const view = { phase: 'ask', step: 0, n: n++, of: 20, question: hidden, mine: null as unknown, draft: null, limit: true, left: 45 as number | null, editing: false, waiting: [you, ...others], change: false, hear: !!c.q.sound, hint: c.name === 'close' ? 70 : null, skip: false, next: false, result: null as object | null, total: 1000, rank: 1 };
      if (c.first) { film.show({}, { ...view, left: null, question: q }); await look(`${c.name}-0-look`); }
      film.show({}, view);
      await look(`${c.name}-1-ask`);
      if (c.name === 'close') { await me.locator('.ask-sure').tap(); await look('close-1-sure'); }
      film.show({}, { ...view, mine: c.values[0], change: true, waiting: others });
      await look(`${c.name}-2-sent`);
      film.show({}, { ...view, phase: 'show', step: 2, left: null, question: q, mine: c.values[0], waiting: [], next: true, result: { points: 70, ...(c.off ? { off: 1234 } : {}), answer: { ...c.answer, fact: c.answer.fact ?? '' } } });
      await look(`${c.name}-3-result`);
    }
    expect(problems).toEqual([]);
  });
}
