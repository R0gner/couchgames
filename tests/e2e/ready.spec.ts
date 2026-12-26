import { expect, test } from '@playwright/test';
import { asked, change, join, measure, newRound, problems, shot } from './helpers';

for (const [width, height] of [[360, 560], [640, 320]] as const) {
  test(`what will be played can be changed before the start, ${width} x ${height}`, async ({ browser }) => {
    const { tv, code } = await newRound(browser), size = `${width}x${height}`;
    const host = await join(browser, code, 'Max', width, height);
    const go = host.getByRole('button', { name: 'Los geht' }), choices = host.locator('.ready-choices button');
    await host.getByRole('button', { name: 'Schätz mal' }).tap();
    await expect(choices).toContainText(['15 Fragen', 'Ohne Zeitlimit', 'Alle Arten']);
    await measure(host, 'what will be played');
    await shot(host, `${size}-ready`);
    // The large button is the first and the largest thing to tap
    expect((await go.boundingBox())!.height).toBeGreaterThan(90);
    await host.getByRole('button', { name: 'Zurück' }).tap();
    await host.getByRole('button', { name: 'Schätz mal' }).tap();
    await change(host, 'Fragen', 'Lang', () => measure(host, 'how many'));
    await change(host, 'Zeitlimit', '90 Sekunden', () => measure(host, 'how much time'));

    await choices.filter({ hasText: 'Arten' }).tap();
    const kinds = host.locator('.several-all button[aria-pressed]');
    await expect(kinds).toHaveCount(10);
    await measure(host, 'which kinds');
    await shot(host, `${size}-kinds`);
    for (const kind of await kinds.all()) if ((await kind.textContent()) !== 'Zahlen') await kind.tap();
    await expect(host.locator('.several-all .on')).toHaveCount(1);
    // The last one stays
    await host.getByRole('button', { name: 'Zahlen' }).tap();
    await expect(host.getByRole('heading')).toHaveText('Etwas muss an bleiben');
    await expect(host.locator('.several-all .on')).toHaveCount(1);
    await measure(host, 'only one kind');
    await host.getByRole('button', { name: 'Fertig' }).tap();
    await expect(choices).toContainText(['20 Fragen', '90 Sekunden Zeit', 'Nur eine Art']);
    // The phone remembers it
    await host.reload();
    await host.getByRole('button', { name: 'Schätz mal' }).tap();
    await expect(choices).toContainText(['20 Fragen', '90 Sekunden Zeit', 'Nur eine Art']);
    await measure(host, 'what will be played, changed');
    await go.tap();
    await host.getByRole('button', { name: 'Verstanden' }).tap();
    await asked(host);
    await expect(tv.locator('.count')).toHaveText('Frage 1 von 20');
    await expect(tv.locator('.screen')).toHaveClass(/kind-number/);
    await expect(tv.getByRole('timer')).toBeVisible();
    expect(problems).toEqual([]);
  });
}
