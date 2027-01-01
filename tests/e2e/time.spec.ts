import { expect } from '@playwright/test';
import { answer, asked, enter, join, looksRight, newTv, problems, shot, start, test } from './helpers';

for (const [width, height] of [[360, 560], [640, 320]] as const) {
  test(`with a time limit what is typed counts when it is over, ${width} x ${height}`, async ({ browser }) => {
    test.slow();
    const { tv: screen, code } = await newTv(browser), size = `${width}x${height}`;
    const phones = [await join(browser, code, 'Max', width, height), await join(browser, code, 'Papa', width, height)] as const;
    const [tv, host, guest] = await enter('Schlaumeier', phones[0], screen, ...phones);
    await start(host, 'Kurz', undefined, '90 Sekunden');
    await host.getByRole('button', { name: 'Verstanden' }).tap();
    // The first question is a number, a year or a place, so the time runs at once
    await asked(host);
    await expect(tv.getByRole('timer')).toHaveText(/^Noch \d+ Sekunden$/);
    await looksRight(host, 'a question with the time');
    await answer(host, '300', false);
    // Loaded again in the middle: what was typed is still there, and so is the time
    await host.waitForTimeout(400);
    await host.reload();
    await asked(host);
    await expect(host.locator('.send')).toBeEnabled();
    await expect(host.getByRole('timer')).toBeVisible();
    await expect(tv.locator('.time.hurry')).toBeVisible({ timeout: 30_000 });
    await expect(guest.locator('.time.hurry')).toBeVisible();
    await looksRight(guest, 'the last seconds');
    await shot(tv, `${size}-time-tv`);
    await shot(guest, `${size}-time-phone`);
    await expect(tv.locator('.showing')).toBeVisible();
    await expect(tv.getByRole('timer')).toHaveCount(0);
    await expect(host.getByRole('heading')).toHaveText(/^\d+ Punkte?$/);
    await expect(guest.getByRole('heading')).toHaveText('Die Zeit war zu kurz');
    await looksRight(guest, 'nothing was typed');
    await shot(guest, `${size}-time-none`);
    // And a question that nobody answers does not stop the evening
    await expect(tv.locator('.count')).toHaveText('Frage 2 von 10');
    await expect(tv.locator('.showing.step-2')).toBeVisible({ timeout: 60_000 });
    await expect(tv.locator('.count')).toHaveText('Frage 3 von 10');
    expect(problems).toEqual([]);
  });
}
