/** The game in a lobby: who comes in, who leaves, and what the lobby is told. `lobby.check()` says whether the contract was kept, `lobby.surface()` what is cut off, covered, too small or too pale. */
import { expect, test } from '@playwright/test';
import { openLobby, surfaceText } from 'couchgames-sdk/playwright';
import type { Match } from '../src/rules';

const game = 'http://localhost:5187/';

test('without a lobby it says where to find one', async ({ page }) => {
  await page.goto(game);
  await expect(page.getByRole('link', { name: 'Into the lobby' })).toBeVisible();
});

test('a match, from the menu to the result, with a real controller, a phone and the keyboard', async ({ browser }) => {
  const lobby = await openLobby(browser, { game, shared: 'de', people: [{ name: 'Ada', input: 'keyboard' }, { name: 'Ben', input: 'controller', pad: 0 }, { name: 'Cem', input: 'controller' }] });
  try {
    await expect(lobby.game().getByRole('heading', { name: 'Münzen' })).toBeVisible();
    await expect(lobby.game().getByText('Cem')).toBeVisible();
    expect(surfaceText(await lobby.surface())).toBe('');
    // The button that confirms takes the colour and never changes it. Everybody sees whom it waits for.
    const card = (name: string) => lobby.game().locator('.cards > div', { hasText: name }), colorOf = (name: string) => card(name).locator('.color').evaluate((e) => getComputedStyle(e).backgroundColor);
    await expect(card('Ben').getByText('Unterer Knopf: bereit')).toBeVisible();
    const mine = await colorOf('Ben');
    await lobby.press('Ben', 'right');
    await expect.poll(() => colorOf('Ben')).not.toBe(mine);
    const taken = await colorOf('Ben'), size = await card('Ben').boundingBox();
    await lobby.press('Ben', 'a');
    await expect(card('Ben').getByText('Bereit', { exact: true })).toBeVisible();
    await lobby.press('Ben', 'right');
    expect(await colorOf('Ben')).toBe(taken);
    expect(await card('Ben').boundingBox()).toEqual(size);
    await expect(lobby.game().getByText('Wartet auf Ada und Cem')).toBeVisible();
    await lobby.page().keyboard.press('Enter');
    await expect(lobby.game().getByText('Wartet auf Cem')).toBeVisible();
    expect(surfaceText(await lobby.surface())).toBe('');
    // Taken back, and nobody leaves with it
    await lobby.press('Ben', 'x');
    await expect(lobby.game().getByText('Wartet auf Ben und Cem')).toBeVisible();
    await lobby.press('Ben', 'a');
    // A short press of the last one begins nothing. Anybody can hold it then.
    await lobby.press('Cem', 'a');
    await expect(lobby.game().getByText('Alle sind bereit')).toBeVisible();
    await lobby.press('Ben', 'a', 900);
    await expect(lobby.game().getByRole('button')).toHaveCount(0);
    // Ben runs from coin to coin, Cem runs into a corner
    const frame = await lobby.frame(), ben = lobby.idOf('Ben');
    const across = (name: string) => frame.evaluate((id) => (window as unknown as { match(): Match }).match().players.find((q) => q.id === id)!.x, lobby.idOf(name));
    const from = await across('Cem');
    lobby.hold('Cem', { left: [-1, -1] });
    await expect.poll(async () => {
      const to = await frame.evaluate((id) => {
        const m = (window as unknown as { match(): Match | null }).match(), p = m?.players.find((q) => q.id === id);
        return m && p ? [m.coin.x - p.x, m.coin.y - p.y] as const : null;
      }, ben);
      if (to) { const far = Math.max(1, Math.hypot(...to)); lobby.hold('Ben', { left: [to[0] / far, to[1] / far] }); }
      return lobby.results.length;
    }, { timeout: 40_000, intervals: [50] }).toBe(1);
    lobby.hold('Ben');
    // Not in the corner yet if Ben was lucky with the coins
    expect(await across('Cem')).toBeLessThan(from);
    expect(lobby.results[0]).toMatchObject({ winners: [ben], points: { [ben]: 100 } });
    await expect(lobby.game().getByRole('button', { name: 'Noch einmal' })).toBeEnabled();
    expect(surfaceText(await lobby.surface())).toBe('');
    // Everybody has their colour again, and nobody is ready
    await lobby.game().getByRole('button', { name: 'Noch einmal' }).click();
    await expect(lobby.game().getByText('Wartet auf 3')).toBeVisible();
    expect(await colorOf('Ben')).toBe(taken);
    lobby.check();
  } finally { await lobby.close(); }
});

test('whoever hammers when somebody wins does not skip the result, and one press is enough then', async ({ browser }) => {
  const lobby = await openLobby(browser, { game, people: [{ name: 'Ada', input: 'keyboard' }, { name: 'Ben', input: 'controller', pad: 0 }] });
  try {
    await expect(lobby.game().getByText('Waiting for Ada and Ben')).toBeVisible();
    await lobby.page().waitForTimeout(600);
    await lobby.game().getByRole('button', { name: 'Begin without waiting' }).click();
    await expect(lobby.game().getByRole('button')).toHaveCount(0);
    // Inside of the page: on a busy machine the time would be over before the next command arrives
    const seen = await (await lobby.frame()).evaluate(async () => {
      const again = () => Array.from(document.querySelectorAll('button')).find((b) => b.textContent === 'Again'), picture = () => new Promise(requestAnimationFrame);
      const pad = (on: boolean): void => { postMessage({ couchgamesTestPads: { 0: { axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, i) => Number(on && i === 0)) } } }, '*'); };
      const match = (window as unknown as { match(): Match }).match(), ada = match.players[0]!, pale: number[] = [];
      Object.assign(ada, { coins: 4, x: match.coin.x, y: match.coin.y });
      let from = 0;
      for (let n = 0; !from || performance.now() - from < 600; n++) {
        pad(n % 4 < 2);
        const b = again();
        if (!b && from) break;
        if (b) { from ||= performance.now(); pale.push(Number(getComputedStyle(b).opacity)); b.click(); }
        await picture();
      }
      pad(false);
      const b = again();
      return { there: !!b, palest: Math.max(...pale), width: b?.offsetWidth, height: b?.offsetHeight };
    });
    expect(seen.there).toBe(true);
    expect(seen.palest).toBeLessThan(0.7);
    const again = lobby.game().getByRole('button', { name: 'Again' });
    await expect(again).toBeEnabled();
    expect(await again.evaluate((b) => [getComputedStyle(b).opacity, (b as HTMLElement).offsetWidth, (b as HTMLElement).offsetHeight])).toEqual(['1', seen.width, seen.height]);
    await lobby.press('Ben', 'a');
    await expect(lobby.game().getByText('Waiting for Ada and Ben')).toBeVisible();
    lobby.check();
  } finally { await lobby.close(); }
});

test('people come late, fall asleep and leave, and the page is loaded again', async ({ browser }) => {
  const lobby = await openLobby(browser, { game, people: [{ name: 'Ada', input: 'keyboard' }, { name: 'Ben', input: 'controller' }] });
  try {
    // Ada leads, so she need not wait for Ben
    await expect(lobby.game().getByText('Waiting for Ada and Ben')).toBeVisible();
    await lobby.page().waitForTimeout(600);
    await lobby.game().getByRole('button', { name: 'Begin without waiting' }).click();
    expect(await lobby.join({ name: 'Dora', input: 'controller' })).toBe(true);
    await lobby.sleep('Ben');
    await lobby.wake('Ben');
    await lobby.reload();
    await expect(lobby.game().getByText('Dora')).toBeVisible();
    lobby.leave('Dora');
    lobby.leave('Ben');
    await expect(lobby.game().getByText('Two people are needed.')).toBeVisible();
    // Back to the lobby, which asks
    await lobby.game().getByRole('button', { name: 'Other games' }).click();
    await lobby.page().getByRole('button', { name: 'Yes, stop' }).click();
    await expect(lobby.page().getByText('In the lobby')).toBeVisible();
    expect(lobby.playing).toEqual([]);
    lobby.check();
  } finally { await lobby.close(); }
});
