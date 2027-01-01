import { expect } from '@playwright/test';
import { answer, asked, enter, inGame, inside, join, looksRight, newTv, phoneContext, problems, shot, start, test } from './helpers';

for (const [width, height] of [[360, 560], [640, 320]] as const) {
  test(`every screen of the phone fits on ${width} x ${height}`, async ({ browser }) => {
    test.slow();
    const size = `${width}x${height}`;
    const { tv: screen, code } = await newTv(browser);
    const blank = await (await phoneContext(browser, width, height)).newPage();
    await blank.goto('/');
    // What an earlier version has remembered is deleted
    await blank.evaluate(() => localStorage.setItem('couch.born', '1950'));
    await blank.reload();
    await looksRight(blank, 'code');
    expect(await blank.evaluate(() => localStorage.getItem('couch.born'))).toBeNull();
    await shot(blank, `${size}-1-code`);
    await blank.locator('#code').fill('zzzz');
    await blank.getByRole('button', { name: 'Mitspielen' }).tap();
    // Told at once, before anybody types a name
    await expect(blank.getByText('Diese Runde gibt es nicht')).toBeVisible();
    await looksRight(blank, 'wrong code');
    await blank.locator('#code').fill(code.toLowerCase());
    await blank.getByRole('button', { name: 'Mitspielen' }).tap();
    // Typed, so nobody knows whether it is done on the couch
    const near = blank.getByRole('button', { name: 'Ja, ich sehe ihn' });
    await near.waitFor();
    await looksRight(blank, 'near or away');
    await near.tap();
    await blank.locator('#name').fill('Erna');
    await looksRight(blank, 'name');
    await shot(blank, `${size}-2-name`);
    await blank.close();

    // The longest names there can be
    const phones = [await join(browser, code, 'Maximiliane1', width, height, async (page) => { await looksRight(page, 'figures'); await shot(page, `${size}-2-figures`); }), await join(browser, code, 'Wolfgangus12', width, height)] as const;
    const [tv, host, guest] = await enter('Schlaumeier', phones[0], screen, ...phones);
    await looksRight(guest, 'waiting in the menu');
    await start(host, 'Lang', async (page, what) => { await looksRight(page, what); await shot(page, `${size}-2-${what}`); });
    await host.getByRole('button', { name: 'Verstanden' }).waitFor();
    await looksRight(host, 'intro');
    await host.getByRole('button', { name: 'Verstanden' }).tap();
    const seen = new Set<string>();
    for (let n = 1; n <= 20; n++) {
      await expect(tv.locator('.count')).toHaveText(`Frage ${n} von 20`);
      const kind = (await tv.locator('.screen').getAttribute('class'))!.match(/kind-(\w+)/)![1]!;
      const known = seen.has(kind);
      if (!known) await looksRight(guest, `${kind}: before`);
      await asked(host);
      if (!known) await looksRight(host, `${kind}: asking`);
      if (!known) await shot(host, `${size}-3-ask-${kind}`);
      await answer(host, '888888');
      if (!known) await looksRight(host, `${kind}: sent`);
      if (n === 1) {
        // The other phone is gone: the host may go on without it, asked twice
        await phones[1].goto('about:blank');
        await host.getByRole('button', { name: 'Ohne Wolfgangus12 weiter' }).tap();
        await looksRight(host, 'go on without somebody');
        await shot(host, `${size}-4-skip`);
        await host.getByRole('button', { name: 'Nein, warten' }).tap();
        // And it is back in the same seat by itself
        await phones[1].goto(`/#${code}`);
        await inGame(phones[1]);
        await asked(guest);
        await expect(tv.locator('.row-seat')).toHaveCount(2);
      }
      await answer(guest, '1');
      if (!known) {
        await expect(tv.locator('.showing.step-0')).toBeVisible();
        await looksRight(host, `${kind}: look at the TV`);
        await expect(host.getByRole('heading')).toHaveText(/\d+ Punkte?/);
        await looksRight(host, `${kind}: result of the host`);
        await looksRight(guest, `${kind}: result`);
        await shot(host, `${size}-5-result-${kind}`);
      }
      seen.add(kind);
      await host.getByRole('button', { name: n < 20 ? 'Nächste Frage' : 'Zum Ergebnis' }).tap({ timeout: 2500 }).catch(() => undefined);
    }
    await host.getByRole('button', { name: 'Nochmal' }).waitFor();
    await looksRight(host, 'end of the host');
    await looksRight(guest, 'end');
    await shot(host, `${size}-6-end`);
    expect(problems).toEqual([]);
  });
}

test('one person alone can play, and a phone whose round is gone is told so', async ({ browser }) => {
  const { tv, code } = await newTv(browser), page = await join(browser, code, 'Papa');
  const [screen, phone] = await enter('Schlaumeier', page, tv, page);
  await start(phone);
  await phone.getByRole('button', { name: 'Verstanden' }).tap();
  await answer(phone);
  await expect(screen.locator('.showing.step-0')).toBeVisible();
  // The TV comes back by itself after loading again
  await tv.reload();
  await inGame(tv);
  await expect(inside(tv).locator('.guess')).toBeVisible();
  // As if the server had forgotten everything
  await page.evaluate(() => {
    const seat = JSON.parse(localStorage.getItem('couch.seat')!);
    localStorage.setItem('couch.seat', JSON.stringify({ ...seat, code: 'ZZZZ', token: 'gone' }));
    history.replaceState(null, '', '#ZZZZ');
  });
  await page.reload();
  await expect(page.getByText('zu Ende gegangen')).toBeVisible();
  await looksRight(page, 'the round is gone');
  await page.getByRole('button', { name: 'Neu anfangen' }).tap();
  await expect(page.getByText('Welchen Code')).toBeVisible();
});
