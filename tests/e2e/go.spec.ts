/** Start, next, play again: one press is enough, but only a new one, and none that was meant for what was there before (#134, #146) */
import { expect } from '@playwright/test';
import { answer, enter, hammer, inGame, inside, join, looksRight, newTv, problems, shot, start, test, withPads, without } from './helpers';

const A_WHILE = 1200;

test.beforeEach(() => { problems.length = 0; });
test.afterEach(() => { expect(problems).toEqual([]); });

test('a controller on the shelves: what is pressed while sitting down begins nothing, one press after that does', async ({ browser }) => {
  const { page: tv, press, begin } = await withPads(browser, 1);
  // The game itself is at another address, and is not what is looked at here
  await tv.route('https://rotbox.maxkroner.de/**', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Rotbox</title>' }));
  await tv.goto('/');
  await tv.getByRole('button', { name: 'Neue Runde' }).click();
  await tv.locator('.lb-code').waitFor();
  await press('choose');
  await expect(tv.locator('.lb-seat.choosing')).toHaveCount(1);
  // The figure with a press that goes on: it is an old one
  await begin(0, A_WHILE);
  await expect(tv.locator('.lb-seat.choosing')).toHaveCount(0);
  await expect(tv.locator('iframe.visit')).toHaveCount(0);
  // Its button stands there, and nothing says that it is held
  await expect(tv.locator('.lb-go .lb-with svg, .lb-go .lb-with .lb-sign').first()).toBeVisible();
  await expect(tv.locator('.lb-go')).not.toContainText('halten');
  await looksRight(tv);
  await shot(tv, 'go-pad');
  await tv.locator('.lb-go:not([aria-disabled])').waitFor();
  await press('choose');
  await expect(tv.locator('iframe.visit')).toHaveCount(1);
});

test('somebody new who hammers chooses a figure and begins nothing', async ({ browser }) => {
  const { tv } = await newTv(browser);
  // Inside of the page: on a busy machine the moment would be over before the next key arrives
  await tv.evaluate(async () => {
    const press = (): void => { for (const type of ['keydown', 'keyup']) document.body.dispatchEvent(new KeyboardEvent(type, { code: 'Enter', key: 'Enter', bubbles: true, cancelable: true })); }, picture = () => new Promise(requestAnimationFrame);
    press();
    while (!document.querySelector('.lb-seat.choosing')) await picture();
    await picture(); await picture();
    press();
    while (document.querySelector('.lb-seat.choosing')) await picture();
    for (let i = 0; i < 4; i++) { press(); await picture(); }
  });
  await tv.waitForTimeout(A_WHILE);
  await expect(tv.locator('iframe.visit')).toHaveCount(0);
});

test('the keyboard: on the shelves, and in the menu of a quiz', async ({ browser }) => {
  const { tv: pc } = await newTv(browser);
  for (let i = 0; i < 2; i++) { await pc.keyboard.press('Enter'); await expect(pc.locator('.lb-seat.choosing')).toHaveCount(1 - i); }
  await pc.locator('.lb-box', { hasText: 'Wer flunkert' }).click();
  await expect(pc.locator('.lb-panel')).toHaveAttribute('data-open', 'bluff');
  await expect(pc.locator('.lb-go .lb-with')).toHaveText('Enter');
  await looksRight(pc);
  await shot(pc, 'go-keys');
  await pc.locator('.lb-go:not([aria-disabled])').waitFor();
  await pc.keyboard.press('Enter');
  await inGame(pc);
  const game = inside(pc), go = game.getByRole('button', { name: 'Los geht' }), rules = game.getByRole('button', { name: 'Verstanden' });
  for (const [button, key, next] of [[go, 'Enter', rules], [rules, 'Space', game.locator('.bluff-write input')]] as const) {
    await pc.keyboard.press('Tab');
    await button.focus();
    await expect(button).toBeEnabled();
    await expect(button).not.toContainText('halten');
    await looksRight(game);
    await shot(pc, `go-quiz-${key}`);
    await pc.keyboard.down(key);
    // Space counts when it comes up, that is how buttons are in a browser
    if (key === 'Space') await pc.keyboard.up(key);
    await expect(next).toBeVisible();
    if (key === 'Space') continue;
    // Still down, that begins nothing on the next page
    await rules.focus();
    await pc.waitForTimeout(A_WHILE);
    for (let i = 0; i < 4; i++) await pc.keyboard.down(key);
    await pc.waitForTimeout(300);
    await expect(rules).toBeVisible();
    await pc.keyboard.up(key);
  }
});

test('one tap is enough, but not right after the page has come', async ({ browser }) => {
  const { page } = await without(browser, 'Ute');
  // Two taps in a row, sooner than anybody could wait for it here
  await page.evaluate(() => new MutationObserver((_, all) => {
    const go = document.querySelector<HTMLElement>('.lb-open .button.main');
    if (!go) return;
    all.disconnect();
    setTimeout(() => go.click(), 50);
  }).observe(document.body, { childList: true, subtree: true }));
  await page.locator('.lb-tile', { hasText: 'Wer flunkert' }).tap();
  await page.waitForTimeout(A_WHILE);
  await expect(page.locator('iframe.visit')).toHaveCount(0);
  await page.locator('.lb-open .button.main').tap();
  await inGame(page);
});

test('whoever hammers when a question is over does not skip its result, and one tap is enough then', async ({ browser }) => {
  const { tv, code } = await newTv(browser), page = await join(browser, code, 'Papa');
  const [screen, phone] = await enter('Schlaumeier', page, tv, page);
  await start(phone);
  await phone.getByRole('button', { name: 'Verstanden' }).tap();
  const hammered = hammer(phone, 'Nächste Frage');
  await answer(phone);
  await hammered;
  await expect(screen.locator('.count')).toHaveText('Frage 1 von 10');
  await phone.getByRole('button', { name: 'Nächste Frage' }).tap();
  await expect(screen.locator('.count')).toHaveText('Frage 2 von 10');
});
