/** Start page, round, game: the ways into each of them, and the way back to the one before (docs/platform.md, "The lobby") */
import { expect, type Page } from '@playwright/test';
import { choose, inGame, inside, join, listen, looksRight, newTv, phoneContext, problems, shot, test, withPads, without } from './helpers';

const press = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click();
const heading = (page: Page, name: string) => expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
const atStart = async (page: Page) => { await expect(page.locator('#code')).toBeVisible(); expect(new URL(page.url()).hash).toBe(''); };

for (const [width, height] of [[360, 560], [640, 320]] as const) {
  test(`a phone of ${width} x ${height} finds into a new round, and back from every page`, async ({ browser }) => {
    const page = listen(await (await phoneContext(browser, width, height)).newPage()), size = `ways-${width}`;
    await page.goto('/');
    await looksRight(page, 'start');
    await press(page, 'Neue Runde starten');
    await heading(page, 'Worauf schaut ihr?');
    await looksRight(page, 'where');
    await shot(page, `${size}-where`);
    await press(page, 'Alle auf einen Fernseher oder Laptop');
    await heading(page, 'Öffne auf dem Fernseher oder Laptop');
    await looksRight(page, 'on a TV');
    await shot(page, `${size}-tv`);
    await press(page, 'Zurück');
    await press(page, 'Jeder auf sein Handy');
    await looksRight(page, 'name');
    // The back gesture does the same as the button
    await page.goBack();
    await heading(page, 'Worauf schaut ihr?');
    await page.goBack();
    await atStart(page);
    // This phone lies in the middle and is the picture for all
    await press(page, 'Neue Runde starten');
    await press(page, 'Alle auf dieses Handy');
    await expect(page.locator('.lb-code')).toBeVisible();
    await shot(page, `${size}-picture`);
    const out = (await page.locator('.lb-out').boundingBox())!, code = (await page.locator('.lb-first .qr').boundingBox())!;
    expect(out.height).toBeGreaterThanOrEqual(63.5);
    expect(out.y + out.height).toBeLessThanOrEqual(code.y + 1);
    // Nobody is there yet, so nobody is asked
    await press(page, 'Runde verlassen');
    await atStart(page);
    expect(problems).toEqual([]);
  });
}

test('out of a round: alone without a question, with others with one, and the others go on', async ({ browser }) => {
  const { page: max, code } = await without(browser, 'Max');
  // The code can be read all the time
  await expect(max.locator('.lb-bar')).toContainText(code);
  const ute = await join(browser, code, 'Ute');
  await press(max, 'Runde verlassen');
  await heading(max, 'Runde verlassen?');
  await looksRight(max, 'leave');
  await shot(max, 'ways-leave');
  await press(max, 'Hier bleiben');
  await expect(max.locator('.lb-choose')).toBeVisible();
  // The back gesture asks as well, and a second one takes the question away
  await max.goBack();
  await heading(max, 'Runde verlassen?');
  await max.goBack();
  await expect(max.locator('.lb-choose')).toBeVisible();
  await press(max, 'Runde verlassen');
  await press(max, 'Ja, verlassen');
  await atStart(max);
  // They have not only gone away: loading the page again does not bring them back
  await max.reload();
  await atStart(max);
  await expect(ute.getByRole('heading', { name: 'Was spielen wir, Ute?' })).toBeVisible();
  // Now alone
  await ute.goBack();
  await atStart(ute);
  // Out again and into the same round, on the same page
  const { page: eva, code: next } = await without(browser, 'Eva');
  await max.evaluate((c) => { location.hash = c; }, next);
  await max.locator('#name').fill('Max');
  await press(max, 'Mitspielen');
  await max.locator('.figures .mine').tap();
  await press(max, 'Runde verlassen');
  await press(max, 'Ja, verlassen');
  await atStart(max);
  await max.evaluate((c) => { location.hash = c; }, next);
  await expect(max.locator('#name')).toHaveValue('Max');
  await press(max, 'Zurück');
  await atStart(max);
  // The gesture does nothing on the start page, and the round they have left is not opened again by it
  await max.goBack();
  await max.reload();
  await atStart(max);
  await expect(eva.locator('.lb-choose')).toBeVisible();
  expect(problems).toEqual([]);
});

test('back twice while the page is too busy to notice the first time: they are still in the round', async ({ browser }) => {
  const { page: max, code } = await without(browser, 'Max');
  await join(browser, code, 'Ute');
  const browserItself = await max.context().newCDPSession(max);
  // As the gesture of a phone does it: one further down from where the browser is, whatever the page knows
  const back = async (): Promise<void> => { const { currentIndex, entries } = await browserItself.send('Page.getNavigationHistory'); await browserItself.send('Page.navigateToHistoryEntry', { entryId: entries[currentIndex - 1]!.id }); };
  for (let i = 0; i < 3; i++) {
    // Every time the page wants to go up again it has something else to do first
    await max.evaluate(() => { const go = History.prototype.go; history.go = (n) => { setTimeout(() => go.call(history, n), 400); }; history.forward = () => history.go(1); });
    await back();
    await back();
    await expect.poll(() => max.evaluate(() => (history.state as { couch: number }).couch)).toBe(2);
    expect(max.url()).toContain(code);
    await expect(max.locator('.lb-choose').or(max.getByRole('heading', { name: 'Runde verlassen?' }))).toBeVisible();
    if (await max.getByRole('button', { name: 'Hier bleiben' }).isVisible()) await press(max, 'Hier bleiben');
  }
  await expect(max.locator('.lb-choose')).toBeVisible();
  expect(problems).toEqual([]);
});

test('from the menu of a game straight to all games, and from a big screen to the start page', async ({ browser }) => {
  const { tv, code } = await newTv(browser), max = await join(browser, code, 'Max'), ute = await join(browser, code, 'Ute');
  await choose(max, 'Schlaumeier');
  await inGame(tv, max, ute);
  await expect(inside(max).getByRole('button', { name: 'Los geht' })).toBeVisible();
  await inside(max).getByRole('button', { name: 'Andere Spiele' }).tap();
  // Nothing has begun: no question, and not the page of the game they have just left
  for (const page of [tv, max, ute]) await expect(page.locator('iframe')).toHaveCount(0);
  await heading(max, 'Was spielen wir, Max?');
  expect(await max.locator('.lb-tile').count()).toBeGreaterThan(3);

  await tv.getByRole('button', { name: 'Einstellungen' }).click();
  await press(tv, 'Runde verlassen');
  await heading(tv, 'Runde verlassen?');
  await looksRight(tv, 'leave, TV');
  await shot(tv, 'ways-leave-tv');
  await press(tv, 'Hier bleiben');
  await expect(tv.locator('.lb-seat')).toHaveCount(2);
  await tv.goBack();
  await press(tv, 'Ja, verlassen');
  await expect(tv.getByRole('button', { name: 'Neue Runde' })).toBeVisible();
  // The phones stay together
  await expect(max.locator('.lb-choose')).toBeVisible();
  await expect(ute.locator('.lb-choose')).toBeVisible();
  // And the same screen can come back
  await tv.evaluate((c) => { location.hash = `tv-${c}`; }, code);
  await expect(tv.locator('.lb-seat')).toHaveCount(2);
  expect(problems).toEqual([]);
});

test('taken out of the round: only the button leads back, and the code of another round leads there', async ({ browser }) => {
  const { page: max, code } = await without(browser, 'Max'), ute = await join(browser, code, 'Ute'), { page: eva, code: next } = await without(browser, 'Eva');
  const takeOut = async () => {
    await max.locator('.lb-there').tap();
    await max.locator('.lb-card', { hasText: 'Ute' }).tap();
    await press(max, 'Entfernen');
    await press(max, 'Ja, entfernen');
    await expect(ute.getByRole('button', { name: 'Wieder mitspielen' })).toBeVisible();
    await press(max, 'Zurück');
  };
  await takeOut();
  await press(ute, 'Wieder mitspielen');
  await expect(ute.locator('.lb-choose')).toBeVisible();
  await takeOut();
  // A phone does that by itself after it has slept
  await ute.reload();
  await atStart(ute);
  // From one round into another, in the same tab
  await max.evaluate((c) => { location.hash = c; }, next);
  await expect(max.locator('#name')).toHaveValue('Max');
  await press(max, 'Mitspielen');
  await max.locator('.figures .mine').tap();
  await expect(max.locator('.lb-bar')).toContainText(next);
  await expect(eva.locator('.lb-there .figure')).toHaveCount(2);
  expect(problems).toEqual([]);
});

test('with a controller alone: from the start page to the page for the code, and back', async ({ browser }) => {
  const { page: tv, press: pad } = await withPads(browser, 1), code = tv.locator('#code');
  await tv.goto('/');
  await expect(tv.getByRole('button', { name: 'Neue Runde' })).toBeFocused();
  await pad('other');
  await pad('down');
  await expect(tv.getByRole('button', { name: 'Mitspielen' })).toBeFocused();
  await pad('choose');
  await expect(code).toBeFocused();
  await pad('down');
  await expect(tv.getByRole('button', { name: 'Neue Runde starten' })).toBeFocused();
  await pad('choose');
  await heading(tv, 'Worauf schaut ihr?');
  await pad('back');
  await expect(code).toBeVisible();
  await pad('back');
  await expect(tv.getByRole('button', { name: 'Neue Runde' })).toBeVisible();
  // With the keyboard, also while something is typed
  await press(tv, 'Mitspielen');
  await tv.keyboard.type('ab');
  await expect(code).toHaveValue('AB');
  await tv.keyboard.press('Escape');
  await expect(code).toHaveCount(0);
  await expect(tv.getByRole('button', { name: 'Neue Runde' })).toBeVisible();
  expect(problems).toEqual([]);
});

test('a phone without a line to the game does not know whether the others play, so it asks', async ({ browser }) => {
  const { page: max, code } = await without(browser, 'Max'), lines: { close(): Promise<void> }[] = [];
  let cut = false;
  await max.context().routeWebSocket(/\?rounds$/, (ws) => { if (cut) { void ws.close(); return; } ws.connectToServer(); lines.push(ws); });
  const ute = await join(browser, code, 'Ute');
  await choose(max, 'Schlaumeier');
  await inGame(max, ute);
  await expect(inside(max).getByRole('button', { name: 'Los geht' })).toBeVisible();
  cut = true;
  await Promise.all(lines.map((l) => l.close()));
  await expect(inside(max).getByText('die Verbindung kommt gleich wieder')).toBeVisible();
  await max.goBack();
  await heading(max, 'Wer hört auf?');
  await press(max, 'Weiterspielen');
  cut = false;
  await expect(inside(max).getByText('die Verbindung kommt gleich wieder')).toHaveCount(0, { timeout: 15_000 });
  await max.goBack();
  for (const page of [max, ute]) await expect(page.locator('iframe')).toHaveCount(0);
});

test('and it asks from the first moment on in which the line is gone', async ({ browser }) => {
  const { page: max, code } = await without(browser, 'Max'), lines: { close(): Promise<void> }[] = [];
  let cut = false;
  await max.context().routeWebSocket(/\?rounds$/, (ws) => { if (cut) { void ws.close(); return; } ws.connectToServer(); lines.push(ws); });
  const ute = await join(browser, code, 'Ute');
  await choose(max, 'Schlaumeier');
  await inGame(max, ute);
  await expect(inside(max).getByRole('button', { name: 'Los geht' })).toBeVisible();
  // Faster than any finger: they go back as soon as it stands there and the lobby has heard what the game had said until then
  await inside(max).evaluate(() => {
    parent.addEventListener('message', (e) => { if (e.data === 'shown') parent.history.back(); });
    new MutationObserver((_, o) => { if (document.querySelector('.offline')) { o.disconnect(); parent.postMessage('shown', '*'); } }).observe(document.body, { childList: true, subtree: true });
  });
  cut = true;
  await Promise.all(lines.map((l) => l.close()));
  await heading(max, 'Wer hört auf?');
});
