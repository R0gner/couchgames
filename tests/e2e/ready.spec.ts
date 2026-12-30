import { expect } from '@playwright/test';
import { asked, change, enter, inGame, join, looksRight, newTv, problems, shot, test } from './helpers';

for (const [width, height] of [[360, 560], [640, 320]] as const) {
  test(`what will be played can be changed before the start, ${width} x ${height}`, async ({ browser }) => {
    const { tv: screen, code } = await newTv(browser), size = `${width}x${height}`, phone = await join(browser, code, 'Max', width, height);
    const [tv, host] = await enter('Schlaumeier', phone, screen, phone);
    const go = host.getByRole('button', { name: 'Los geht' }), choices = host.locator('.ready-choices button');
    await expect(choices).toContainText(['15 Fragen', 'Ohne Zeitlimit', 'Alle Arten']);
    await looksRight(host, 'what will be played');
    await shot(host, `${size}-ready`);
    // The large button is the first and the largest thing to tap
    expect((await go.boundingBox())!.height).toBeGreaterThan(90);
    await change(host, 'Fragen', 'Lang', () => looksRight(host, 'how many'));
    await change(host, 'Zeitlimit', '90 Sekunden', () => looksRight(host, 'how much time'));

    await choices.filter({ hasText: 'Arten' }).tap();
    const kinds = host.locator('.several-all button[aria-pressed]');
    await expect(kinds).toHaveCount(6);
    await looksRight(host, 'which kinds');
    await shot(host, `${size}-kinds`);
    for (const kind of await kinds.all()) if ((await kind.textContent()) !== 'Zahlen und Jahre') await kind.tap();
    await expect(host.locator('.several-all .on')).toHaveCount(1);
    // The last one stays
    await host.getByRole('button', { name: 'Zahlen und Jahre' }).tap();
    await expect(host.getByRole('heading')).toHaveText('Etwas muss an bleiben');
    await expect(host.locator('.several-all .on')).toHaveCount(1);
    await looksRight(host, 'only one kind');
    await host.getByRole('button', { name: 'Fertig' }).tap();
    await expect(choices).toContainText(['20 Fragen', '90 Sekunden Zeit', 'Nur eine Art']);
    // The phone remembers it
    await host.reload();
    await inGame(phone);
    await expect(choices).toContainText(['20 Fragen', '90 Sekunden Zeit', 'Nur eine Art']);
    await looksRight(host, 'what will be played, changed');
    await go.tap();
    await host.getByRole('button', { name: 'Verstanden' }).tap();
    await asked(host);
    await expect(tv.locator('.count')).toHaveText('Frage 1 von 20');
    await expect(tv.locator('.screen')).toHaveClass(/kind-(number|year)/);
    await expect(tv.getByRole('timer')).toBeVisible();
    expect(problems).toEqual([]);
  });
}
