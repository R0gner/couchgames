import { expect } from '@playwright/test';
import { asked, change, enter, inGame, join, looksRight, newTv, problems, shot, test } from './helpers';

for (const [width, height] of [[360, 560], [640, 320]] as const) {
  test(`what will be played can be changed before the start, ${width} x ${height}`, async ({ browser }) => {
    const { tv: screen, code } = await newTv(browser), size = `${width}x${height}`, phone = await join(browser, code, 'Max', width, height);
    const [tv, host] = await enter('Schlaumeier', phone, screen, phone);
    const go = host.getByRole('button', { name: 'Los geht' }), choices = host.locator('.ready-choices button');
    await expect(choices).toContainText(['15 Fragen', '60 Sekunden Zeit', 'Alle Arten']);
    await looksRight(host, 'what will be played');
    await shot(host, `${size}-ready`);
    // The large button is the first and the largest thing to tap
    expect((await go.boundingBox())!.height).toBeGreaterThan(90);
    await change(host, 'Fragen', 'Lang', () => looksRight(host, 'how many'));
    await change(host, '60 Sekunden', '90 Sekunden', () => looksRight(host, 'how much time'));

    await choices.filter({ hasText: 'Arten' }).tap();
    const list = host.locator('.several-all'), groups = list.locator('.several-head'), numbers = groups.filter({ hasText: 'Zahlen und Jahre' }), counts = list.locator('.several-open');
    const pressed = (name: string) => list.getByRole('button', { name, exact: true });
    await expect(groups).toHaveCount(6);
    await looksRight(host, 'which kinds');
    await shot(host, `${size}-kinds`);

    // One kind alone goes off, and the group says so. What is folded out can be seen.
    const people = list.getByRole('button', { name: 'Wer oder was ist das?: 3 von 3' });
    await people.tap();
    await expect(pressed('Ganz nah dran')).toBeInViewport({ ratio: 1 });
    await looksRight(host, 'the kinds of one group');
    await pressed('Ganz nah dran').tap();
    await expect(pressed('Wer oder was ist das?')).toHaveAttribute('aria-pressed', 'mixed');
    await expect(list.getByRole('button', { name: 'Wer oder was ist das?: 2 von 3' })).toHaveAttribute('aria-expanded', 'true');
    await shot(host, `${size}-kinds-open`);
    // The whole group: first all of it, then nothing
    await pressed('Wer oder was ist das?').tap();
    await expect(pressed('Ganz nah dran')).toHaveAttribute('aria-pressed', 'true');
    await pressed('Wer oder was ist das?').tap();
    await expect(pressed('Ganz nah dran')).toHaveAttribute('aria-pressed', 'false');
    await list.getByRole('button', { name: 'Wer oder was ist das?: 0 von 3' }).tap();
    await expect(pressed('Ganz nah dran')).toHaveCount(0);

    // Only one kind of all
    for (const name of ['Orte und Länder', 'Alles zum Hören', 'Sprüche und Filme', 'Zeichnen und Zählen']) await pressed(name).tap();
    await numbers.locator('.several-open').tap();
    for (const name of ['Zahlen schätzen', 'Jahr zu einem Foto', 'Jahr aus drei Hinweisen', 'Sortieren']) await pressed(name).tap();
    await expect(counts).toHaveText(['1 von 5', '0 von 4', '0 von 4', '0 von 3', '0 von 3']);
    // The last one stays, whether it is tapped alone or with its group
    await pressed('In welchem Jahr?').tap();
    await expect(host.getByRole('heading')).toHaveText('Etwas muss an bleiben');
    await expect(pressed('In welchem Jahr?')).toHaveAttribute('aria-pressed', 'true');
    await looksRight(host, 'only one kind');
    await shot(host, `${size}-kinds-one`);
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
    await expect(tv.locator('.screen')).toHaveClass(/kind-year/);
    await expect(tv.getByRole('timer')).toBeVisible();
    expect(problems).toEqual([]);
  });
}
