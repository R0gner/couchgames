/** The real lobby as a library: what somebody does on one device arrives on all others, and it fits everywhere (#27, #32). */
import { expect, test, type Page } from '@playwright/test';
import { choose, join, listen, newTv, phoneContext, problems, shot, wrong } from './helpers';

const fine = async (page: Page, what: string): Promise<void> => { await shot(page, `lobby-${what}`); expect.soft(await wrong(page), what).toEqual([]); };
const heading = (page: Page, name: string) => expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
const wishes = (page: Page, game: string) => page.locator(`[data-game=${game}] .lb-wishes .figure`);

test.beforeEach(() => { problems.length = 0; });
test.afterEach(() => { expect(problems).toEqual([]); });

for (const [width, height] of [[360, 560], [740, 360]] as const) {
  test(`choosing together on a TV and phones with ${width} x ${height}`, async ({ browser }) => {
    const { tv, code } = await newTv(browser);
    await heading(tv, 'Wer spielt mit?');
    await expect(tv.getByText('Mit Controller')).toBeVisible();
    await fine(tv, 'nobody');
    const max = await join(browser, code, 'Maximiliane1', width, height), ute = await join(browser, code, 'Ute', width, height);
    await heading(max, 'Was spielen wir, Maximiliane1?');
    await heading(ute, 'Worauf hast du Lust?');
    await expect(tv.locator('.lb-seat')).toHaveCount(2);
    await expect(tv.locator('.lb-shelf')).toHaveCount(2);
    await expect(tv.locator('.lb-shelf').nth(1)).toContainText('Erst ab 3 Leuten');
    for (const [page, what] of [[tv, 'tv'], [max, `host-${width}`], [ute, `guest-${width}`]] as const) await fine(page, what);

    // A wish sits on the box for everybody, and is taken back with the same tap
    await ute.locator('[data-game=bluff]').tap();
    await heading(ute, 'Maximiliane1 sieht deinen Wunsch');
    await expect(wishes(tv, 'bluff')).toHaveCount(1);
    await expect(wishes(max, 'bluff')).toHaveCount(1);
    await fine(ute, `wish-${width}`);
    // What the host opens is open on the TV, and the other way round
    await max.locator('[data-game=painter]').tap();
    await expect(tv.locator('.lb-panel')).toHaveAttribute('data-open', 'painter');
    await expect(max.getByText('Eine Person fehlt noch')).toBeVisible();
    await fine(tv, 'tv-few');
    await fine(max, `few-${width}`);
    await tv.keyboard.press('ArrowUp');
    await expect(tv.locator('.lb-panel')).not.toHaveAttribute('data-open', 'painter');
    // Going back is the shelf, not the way out of the page
    await max.goBack();
    await heading(max, 'Was spielen wir, Maximiliane1?');

    // The game with a page of its own can be opened, and says so
    await max.locator('[data-game=rotbox]').tap();
    await expect(max.getByText('Hat noch eine eigene Seite: rotbox.maxkroner.de')).toBeVisible();
    await fine(max, `link-${width}`);
    await fine(tv, 'tv-link');
    await expect(tv.locator('.lb-go')).toHaveText('Öffnen');
    await max.getByRole('button', { name: 'Zurück zum Regal' }).tap();

    // Somebody else chooses from now on
    await max.locator('.lb-crew').tap();
    await fine(max, `invite-${width}`);
    await max.getByRole('button', { name: 'Jemand anders soll aussuchen' }).tap();
    await max.locator('.lb-people button').tap();
    await max.getByRole('button', { name: 'Ja, Ute' }).tap();
    await heading(max, 'Worauf hast du Lust?');
    await heading(ute, 'Was spielen wir, Ute?');
    // The first one here is still the first on the sofa
    await expect(tv.locator('.lb-sofa')).toHaveClass(/above/);
    await fine(tv, 'tv-handed-over');
    // And back, at the TV with the mouse
    await tv.locator('.lb-seat').first().click();
    await tv.getByRole('button', { name: 'Ja, Maximiliane1' }).click();
    await heading(max, 'Was spielen wir, Maximiliane1?');

    await choose(max, 'Wer flunkert');
    for (const page of [tv, max, ute]) await page.locator('iframe.visit').waitFor();
    await expect(wishes(tv, 'bluff')).toHaveCount(0);
  });

  test(`about me: figure, name and language on ${width} x ${height}`, async ({ browser }) => {
    const { tv, code } = await newTv(browser), max = await join(browser, code, 'Max', width, height), ute = await join(browser, code, 'Ute', width, height);
    await max.locator('.lb-crew').tap();
    await max.getByRole('button', { name: 'Über mich' }).tap();
    await heading(max, 'Max');
    await fine(max, `myself-${width}`);
    await max.getByRole('button', { name: 'Figur ändern' }).tap();
    await heading(max, 'Wer willst du sein?');
    await max.goBack();
    await heading(max, 'Was spielen wir, Max?');
    // Whoever chooses decides about the language of the TV, everybody else only about their own
    await ute.getByRole('button', { name: /^(Figur, Name, Sprache|Über mich)$/ }).tap();
    await ute.getByRole('button', { name: 'English' }).tap();
    await fine(ute, `myself-en-${width}`);
    await ute.getByRole('button', { name: 'Back' }).tap();
    await heading(ute, 'What would you like?');
    await expect(tv.getByRole('heading', { name: 'Passt zu euch' })).toBeVisible();
    await tv.getByRole('button', { name: 'Einstellungen' }).click();
    await fine(tv, 'settings');
    await tv.getByRole('button', { name: 'English' }).click();
    await expect(tv.getByRole('heading', { name: 'Ready for you' })).toBeVisible();
    await expect(max.getByRole('heading', { name: 'Passt zu euch' })).toBeVisible();
    // Another name, and the seat and the figure stay
    await ute.getByRole('button', { name: /^(Figure, name, language|About me)$/ }).tap();
    await ute.getByRole('button', { name: 'Change name' }).tap();
    await ute.locator('#name').fill('Uta');
    await fine(ute, `name-${width}`);
    await ute.getByRole('button', { name: 'Save' }).tap();
    await heading(ute, 'What would you like?');
    await expect(tv.locator('.lb-seat')).toHaveCount(2);
    await expect(tv.locator('.lb-seat').nth(1)).toContainText('Uta');
  });
}

test('everything on the TV by keyboard alone: look, hand over, the settings, start', async ({ browser }) => {
  const { tv, code } = await newTv(browser), max = await join(browser, code, 'Max');
  await join(browser, code, 'Ute');
  const on = (what: string) => expect(tv.locator(what)).toHaveClass(/\bon\b/);
  await on('[data-game=guess]');
  await tv.keyboard.press('ArrowRight');
  await on('[data-game=bluff]');
  await max.locator('[data-game=bluff]').tap();
  for (const key of ['ArrowRight', 'ArrowRight']) await tv.keyboard.press(key);
  await on('.lb-go');
  await tv.keyboard.press('ArrowUp');
  await on('.lb-more');
  await tv.keyboard.press('Enter');
  await expect(tv.getByRole('dialog')).toContainText('Ganzer Bildschirm');
  await tv.keyboard.press('ArrowUp');
  await expect(tv.locator('.lb-list .no')).toHaveClass(/\bon\b/);
  await tv.keyboard.press('Enter');
  await expect(tv.getByRole('dialog')).toHaveCount(0);
  await tv.keyboard.press('ArrowLeft');
  await tv.keyboard.press('ArrowLeft');
  await on('[data-game=bluff]');
  await tv.keyboard.press('Enter');
  await expect(tv.locator('iframe.visit')).toBeVisible();
  await expect(max.locator('iframe.visit')).toBeVisible();
});

test('a TV whose screen may go dark says so, and nothing is in its way', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await context.addInitScript(() => { Object.defineProperty(navigator, 'wakeLock', { value: { request: () => Promise.reject(new DOMException('no', 'NotAllowedError')) } }); });
  const tv = listen(await context.newPage()), told = tv.getByText('Bitte das Ladekabel anschließen');
  await tv.goto('/');
  await tv.getByRole('button', { name: 'Neue Runde' }).click();
  await expect(told).toBeVisible();
  await fine(tv, 'plug-nobody');
  await join(browser, (await tv.locator('.lb-code').textContent())!, 'Max');
  await expect(tv.locator('.lb-seat')).toHaveCount(1);
  await expect(told).toBeVisible();
  await fine(tv, 'plug');
  await tv.getByRole('button', { name: 'Einstellungen' }).click();
  await tv.getByRole('button', { name: 'English' }).click();
  await expect(tv.getByText('Ready for you')).toBeVisible();
  await fine(tv, 'plug-en');
});

test('without a TV everything is on the phones, and it comes back by itself', async ({ browser }) => {
  const { tv, code } = await newTv(browser), max = await join(browser, code, 'Max');
  await max.locator('.lb-crew').tap();
  await max.getByRole('button', { name: 'Über mich' }).tap();
  // Only somebody with a TV in the room can be away from it
  const near = max.getByRole('button', { name: 'Ich bin woanders' });
  await expect(near).toBeVisible();
  await tv.close();
  await expect(near).toHaveCount(0, { timeout: 15_000 });
  await max.getByRole('button', { name: 'Zurück' }).tap();
  await expect(max.getByRole('heading', { name: 'Passt zu euch' })).toBeVisible();
  await expect(max.getByRole('heading', { name: /Bildschirm/ })).toHaveCount(0);
  await fine(max, 'no-tv');
  await max.locator('.lb-crew').tap();
  await max.getByRole('button', { name: 'Über mich' }).tap();
  const page = listen(await (await browser.newContext()).newPage());
  await page.goto(`/#tv-${code}`);
  await expect(near).toBeVisible();
});

test('two take the same figure: the second one is told', async ({ browser }) => {
  const { code } = await newTv(browser), pages: Page[] = [];
  for (const name of ['Max', 'Ute']) {
    const page = listen(await (await phoneContext(browser)).newPage());
    await page.goto(`/#${code}`);
    await page.locator('#name').fill(name);
    await page.getByRole('button', { name: 'Mitspielen' }).tap();
    await heading(page, 'Wer willst du sein?');
    pages.push(page);
  }
  const [max, ute] = pages as [Page, Page];
  // One of them has not heard yet that it is gone
  const keep = () => { (window as unknown as { owl: HTMLElement }).owl = document.querySelector<HTMLElement>('[aria-label=Eule]')!; }, tap = () => (window as unknown as { owl: HTMLElement }).owl.click();
  for (const page of pages) await page.evaluate(keep);
  await Promise.all(pages.map((page) => page.evaluate(tap)));
  // Whoever was quicker: exactly one of them, as soon as the server has answered
  await expect.poll(async () => (await Promise.all(pages.map((p) => p.getByText('Diese Figur war gerade schon weg').count()))).reduce((a, b) => a + b, 0)).toBe(1);
  const told = (await max.getByText('Diese Figur war gerade schon weg').count()) ? max : ute;
  await fine(told, 'taken');
  await told.getByRole('button', { name: 'Weiter' }).tap();
  await expect(told.locator('.lb-choose')).toBeVisible();
});
