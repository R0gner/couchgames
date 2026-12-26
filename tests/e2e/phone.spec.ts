import { expect, test } from '@playwright/test';
import { answer, asked, join, measure, newRound, phoneContext, problems, shot, start } from './helpers';

for (const [width, height] of [[360, 560], [640, 320]] as const) {
  test(`every screen of the phone fits on ${width} x ${height}`, async ({ browser }) => {
    const size = `${width}x${height}`;
    const { tv, code } = await newRound(browser);
    const blank = await (await phoneContext(browser, width, height)).newPage();
    await blank.goto('/');
    await measure(blank, 'code');
    await shot(blank, `${size}-1-code`);
    await blank.locator('#code').fill('zzzz');
    await blank.getByRole('button', { name: 'Weiter' }).tap();
    await blank.locator('#name').fill('Erna');
    await measure(blank, 'name');
    await shot(blank, `${size}-2-name`);
    await blank.getByRole('button', { name: 'Weiter' }).tap();
    await measure(blank, 'year of birth');
    const digit = (d: string) => blank.locator('.keypad').getByRole('button', { name: d, exact: true }).tap();
    for (const d of '1066') await digit(d);
    await expect(blank.getByRole('alert')).toBeVisible();
    await expect(blank.getByRole('button', { name: 'Mitspielen' })).toBeDisabled();
    await measure(blank, 'a year that cannot be');
    for (let i = 0; i < 3; i++) await blank.getByRole('button', { name: 'Letzte Ziffer' }).tap();
    for (const d of '950') await digit(d);
    await shot(blank, `${size}-2-born`);
    await blank.getByRole('button', { name: 'Mitspielen' }).tap();
    await expect(blank.getByText('Diese Runde gibt es nicht')).toBeVisible();
    await measure(blank, 'wrong code');
    // It has said its year already, and is not asked again
    await blank.locator('#code').fill('zzzz');
    await blank.getByRole('button', { name: 'Weiter' }).tap();
    await blank.getByRole('button', { name: 'Mitspielen' }).tap();
    await expect(blank.getByText('Diese Runde gibt es nicht')).toBeVisible();

    // The longest names there can be
    const host = await join(browser, code, 'Maximiliane1', width, height, async (page) => { await measure(page, 'figures'); await shot(page, `${size}-2-figures`); }), guest = await join(browser, code, 'Wolfgangus12', width, height);
    await measure(host, 'lobby of the host');
    await measure(guest, 'lobby');
    await start(host, 'Lang', async (page, what) => { await measure(page, what); await shot(page, `${size}-2-${what}`); });
    await host.getByRole('button', { name: 'Verstanden' }).waitFor();
    await measure(host, 'intro');
    await host.getByRole('button', { name: 'Verstanden' }).tap();
    const seen = new Set<string>();
    for (let n = 1; n <= 20; n++) {
      await expect(tv.locator('.count')).toHaveText(`Frage ${n} von 20`);
      const kind = (await tv.locator('.screen').getAttribute('class'))!.match(/kind-(\w+)/)![1]!;
      const known = seen.has(kind);
      if (!known) await measure(guest, `${kind}: before`);
      await asked(host);
      if (!known) await measure(host, `${kind}: asking`);
      if (!known) await shot(host, `${size}-3-ask-${kind}`);
      await answer(host, '888888');
      if (!known) await measure(host, `${kind}: sent`);
      if (n === 1) {
        // The other phone is gone: the host may go on without it, asked twice
        await guest.goto('about:blank');
        await host.getByRole('button', { name: 'Ohne Wolfgangus12 weiter' }).tap();
        await measure(host, 'go on without somebody');
        await shot(host, `${size}-4-skip`);
        await host.getByRole('button', { name: 'Nein, warten' }).tap();
        // And it is back in the same seat by itself
        await guest.goto(`/#${code}`);
        await asked(guest);
        await expect(tv.locator('.row-seat')).toHaveCount(2);
      }
      await answer(guest, '1');
      if (!known) {
        await expect(tv.locator('.showing.step-0')).toBeVisible();
        await measure(host, `${kind}: look at the TV`);
        await expect(host.getByRole('heading')).toHaveText(/\d+ Punkte?/);
        await measure(host, `${kind}: result of the host`);
        await measure(guest, `${kind}: result`);
        await shot(host, `${size}-5-result-${kind}`);
      }
      seen.add(kind);
      await host.getByRole('button', { name: n < 20 ? 'Nächste Frage' : 'Zum Ergebnis' }).tap({ timeout: 2500 }).catch(() => undefined);
    }
    await host.getByRole('button', { name: 'Nochmal' }).waitFor();
    await measure(host, 'end of the host');
    await measure(guest, 'end');
    await shot(host, `${size}-6-end`);
    expect(problems).toEqual([]);
  });
}

test('one person alone can play, and a phone whose round is gone is told so', async ({ browser }) => {
  const { tv, code } = await newRound(browser);
  const phone = await join(browser, code, 'Papa');
  await start(phone);
  await phone.getByRole('button', { name: 'Verstanden' }).tap();
  await answer(phone);
  await expect(tv.locator('.showing.step-0')).toBeVisible();
  // As if the server had forgotten everything
  await phone.evaluate(() => {
    const seat = JSON.parse(localStorage.getItem('couch.seat')!);
    localStorage.setItem('couch.seat', JSON.stringify({ ...seat, token: 'gone' }));
  });
  await phone.reload();
  await expect(phone.getByText('zu Ende gegangen')).toBeVisible();
  await measure(phone, 'the round is gone');
  await phone.getByRole('button', { name: 'Neu anfangen' }).tap();
  await expect(phone.getByText('Welcher Code')).toBeVisible();
  // The TV comes back by itself after loading again
  await tv.reload();
  await expect(tv.locator('.guess')).toBeVisible();
});
