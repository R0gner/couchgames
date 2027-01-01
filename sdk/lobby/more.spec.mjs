/** The rest of the test lobby, in the template with a mode `own` added: sdk/try.mjs copies this into it. */
import { expect, test } from '@playwright/test';
import { openLobby, startLobby, surfaceText } from 'couchgames-sdk/playwright';
const game = 'http://localhost:5187/';
test('everybody on their own device: seats, sleep, the way out, and what is noticed', async ({ browser }) => {
  const l = await openLobby(browser, { game, mode: 'own', language: 'de', shared: 'en', people: [{ name: 'Ada', input: 'controller', pad: 1 }, { name: 'Ben', input: 'keyboard', with: 'Ada' }, { name: 'Cem', input: 'touch' }] });
  try {
    expect(await (await l.frame('Cem')).evaluate(() => navigator.language)).toBe('de');
    await expect(l.game('Ben').getByText('Cem')).toBeVisible();
    await l.sleep('Cem');
    await expect(l.game('Ada').locator('.away')).toHaveCount(1);
    expect(await l.join({ name: 'Dora', input: 'touch' })).toBe(true);
    await l.wake('Cem');
    await expect(l.game('Cem').getByText('Dora')).toBeVisible();
    // Ready, and then held: whoever leads need not wait for the others
    await l.press('Ada', 'a');
    await expect(l.game('Ada').locator('.ready')).toHaveCount(1);
    await l.press('Ada', 'a', 900);
    await expect(l.game('Ada').getByRole('button')).toHaveCount(0);
    expect(await l.tooSmall('Cem')).toEqual([]);
    expect((await l.tooSmall('Cem', [{ width: 360, height: 560 }], 200)).join()).toContain('px high, not 200');
    // The same on whatever is there, and one thing that is not fine
    expect(surfaceText(await l.surface('Cem'))).toBe('');
    expect(surfaceText(await l.surface('Cem', { sizes: [{ width: 360, height: 560 }], target: 200 }))).toContain('small-target: button "Begin without waiting"');
    await l.reload('Cem');
    // A phone taps the way out; the host is asked
    await l.game('Cem').getByRole('button', { name: 'Other games' }).tap();
    await expect(l.page('Cem').getByText('Cem is in the lobby')).toBeVisible();
    expect(l.playing).toEqual(['Ada', 'Ben', 'Dora']);
    await l.page('Cem').getByRole('button', { name: 'Into the game' }).tap();
    await expect(l.game('Cem').getByRole('heading')).toBeVisible();
    l.check();
    await (await l.frame('Cem')).evaluate(() => { void fetch('https://example.com/x').catch(() => 0); setTimeout(() => { throw new Error('oops'); }); });
    await expect.poll(() => l.problems).toEqual(expect.arrayContaining(['Cem: asks another server: https://example.com', 'Cem: error in the page: oops']));
    await l.change('Cem', { input: 'keyboard' });
    l.end();
    await l.begin();
    expect(l.playing).toHaveLength(4);
  } finally { await l.close(); }
});
test('a page without a description is refused in words', async ({ browser }) => {
  await expect(openLobby(browser, { game: `${game}nothing/` })).rejects.toThrow('no couchgame.json at');
});

/** What somebody does who writes a game and looks at it */
test('the desk: people come, a controller is clicked, the game says something wrong', async ({ page }) => {
  const lobby = await startLobby({ game, mode: 'couch' });
  try {
    const inGame = page.frameLocator('#devices iframe').frameLocator('#game iframe');
    await page.goto(lobby.url);
    await page.getByRole('button', { name: 'Start the game' }).click();
    await page.getByRole('button', { name: 'Somebody comes in' }).click();
    await expect(inGame.getByText('Cem')).toBeVisible();
    // Ben leads: ready, and then held, also when the game takes the focus meanwhile
    await page.getByRole('button', { name: 'Make host' }).first().click();
    await page.getByRole('button', { name: 'Ben: A', exact: true }).click({ delay: 100 });
    await expect(inGame.locator('.ready')).toHaveCount(1);
    // Let go for longer than a picture, or it is no new press
    await page.waitForTimeout(150);
    await page.mouse.down();
    await expect(inGame.getByRole('button')).toHaveCount(0);
    await page.mouse.up();
    await expect(page.getByText('No problems so far')).toBeVisible();
    await page.frames().find((f) => f.url() === game).evaluate(() => parent.postMessage({ couchgames: 1, t: 'result', match: 'a', together: false, rounds: 1, points: { p1: 500 }, winners: [] }, '*'));
    await expect(page.getByText('points have to be between 0 and 100')).toBeVisible();
    await page.getByLabel('Mode').selectOption('own');
    await page.getByRole('button', { name: 'Start the game' }).click();
    await expect(page.locator('#devices iframe')).toHaveCount(3);
  } finally { await lobby.close(); }
});
