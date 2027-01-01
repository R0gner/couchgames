import { expect, test } from '@playwright/test';
import { KINDS, answer, asked, enter, join, newTv, problems, shot, start } from './helpers';

test('a TV and three phones play a whole game', async ({ browser }) => {
  test.slow();
  const { tv: screen, code } = await newTv(browser), phones = [await join(browser, code, 'Max'), await join(browser, code, 'Papa'), await join(browser, code, 'Ute')] as const;
  await expect(screen.locator('.lb-seat')).toHaveCount(3);
  const [tv, max, papa, ute] = await enter('Schlaumeier', phones[0], screen, ...phones);
  await expect(tv.locator('.couch-seat')).toHaveCount(3);
  await tv.waitForTimeout(800);
  await shot(tv, 'tv-2-menu');
  await shot(max, 'phone-1-host');
  await shot(papa, 'phone-1-waiting');
  await expect(papa.getByText('Max sucht aus')).toBeVisible();
  await expect(papa.getByRole('button', { name: 'Los geht' })).toHaveCount(0);
  await start(max, 'Lang');
  await expect(tv.getByRole('heading', { name: 'Schlaumeier' })).toBeVisible();
  await shot(papa, 'phone-2-intro');
  await max.getByRole('button', { name: 'Verstanden' }).tap();

  // Pictures need the animations to be over, one round of every kind is enough
  const seen = new Set<string>();
  let changed = false;
  for (let n = 1; n <= 20; n++) {
    await expect(tv.locator('.count')).toHaveText(`Frage ${n} von 20`);
    const kind = (await tv.locator('.screen').getAttribute('class'))!.match(/kind-(\w+)/)![1]!;
    const pictures = !!process.env.SHOTS && !seen.has(kind);
    seen.add(kind);
    if (kind === 'amount' && pictures) await tv.waitForTimeout(700);
    if (kind === 'amount') await shot(tv, `tv-3-count-${n}`);
    await asked(papa);
    if (pictures) await tv.waitForTimeout(700);
    await shot(tv, `tv-3-ask-${n}-${kind}`);
    await shot(papa, `phone-3-ask-${n}-${kind}`);
    await answer(papa, '300');
    await expect(tv.locator('[data-player=Papa]')).toHaveClass(/done/);
    // It can be changed until everybody is done
    if (kind === 'number' && !changed) {
      changed = true;
      await shot(papa, 'phone-4-sent');
      await papa.getByRole('button', { name: 'Ändern' }).tap();
      await papa.getByRole('button', { name: 'Letzte Ziffer' }).tap();
      await papa.locator('.send').tap();
      await expect(papa.locator('.big-value')).toContainText('30 ');
    }
    await answer(max, '1200');
    await answer(ute, '520');
    await expect(tv.locator('.showing.step-0')).toBeVisible();
    if (pictures) await tv.waitForTimeout(700);
    await shot(tv, `tv-4-guesses-${n}-${kind}`);
    await expect(tv.locator('.showing.step-1')).toBeVisible();
    if (pictures) await tv.waitForTimeout(700);
    await shot(tv, `tv-5-answer-${n}-${kind}`);
    await expect(tv.locator('.showing.step-2')).toBeVisible();
    await expect(max.getByRole('heading')).toHaveText(/\d+ Punkte?/);
    if (pictures) { await tv.waitForTimeout(2700); await shot(tv, `tv-6-points-${n}-${kind}`); await shot(max, `phone-5-result-${n}-${kind}`); }
    const go = max.getByRole('button', { name: n < 20 ? 'Nächste Frage' : 'Zum Ergebnis' });
    // With the clock of the tests it may already have gone on by itself
    await go.tap({ timeout: 2500 }).catch(() => undefined);
  }
  // The longest game has some of everything that is switched on
  expect(Array.from(seen).sort()).toEqual(KINDS);
  await expect(tv.locator('.rank')).toHaveCount(3);
  if (process.env.SHOTS) await tv.waitForTimeout(4500);
  await shot(tv, 'tv-7-end');
  await shot(max, 'phone-6-end-host');
  await shot(papa, 'phone-6-end');
  await max.getByRole('button', { name: 'Einstellungen' }).tap();
  await expect(tv.locator('.couch-seat')).toHaveCount(3);
  await start(max);
  await expect(papa.getByText('Schau jetzt auf den Fernseher')).toBeVisible();
  expect(problems).toEqual([]);
});
