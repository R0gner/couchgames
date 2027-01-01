/** People and devices (#27): several at one screen with controllers and the keyboard, and their phones next to it. */
import { expect, type APIRequestContext, type Page } from '@playwright/test';
import { choose, inGame, inside, join, listen, newTv, phoneContext, problems, shot, withPads, looksRight, test, theirs, type WithPads, fromAfar } from './helpers';

const fine = async (page: Page, what: string): Promise<void> => { await shot(page, `devices-${what}`); await looksRight(page, what); };
const seats = (page: Page) => page.locator('.lb-seat'), choosing = (page: Page) => page.locator('.lb-seat.choosing');
const newTvWithPads = async (...of: Parameters<typeof withPads>): Promise<WithPads & { code: string }> => {
  const all = await withPads(...of);
  await all.page.goto('/');
  await all.page.getByRole('button', { name: 'Neue Runde' }).click();
  return { ...all, code: (await all.page.locator('.lb-code').textContent())! };
};
const until = async (on: () => Promise<boolean>, press: () => Promise<void>): Promise<void> => { for (let i = 0; i < 40 && !await on(); i++) await press(); expect(await on()).toBe(true); };
const has = (page: Page, what: string, name: string) => async (): Promise<boolean> => (await page.locator(`${what}.on`).allTextContents()).some((t) => t.includes(name));

test.beforeEach(() => { problems.length = 0; });
test.afterEach(() => { expect(problems).toEqual([]); });

test('with controllers: a seat, a figure, a name, a phone, and then the game fits', async ({ browser }) => {
  const { page: tv, press, begin, code } = await newTvWithPads(browser, 2);
  await expect(tv.getByText('Mit Controller oder Tastatur')).toBeVisible();
  await fine(tv, 'nobody');
  // Any button is enough, also one that does nothing else
  await press('other', 0);
  await expect(choosing(tv)).toHaveCount(1);
  await press('choose', 1);
  await expect(choosing(tv)).toHaveCount(2);
  await fine(tv, 'choosing');
  // Both at the same time, everybody for themselves
  const names = async () => tv.locator('.lb-name > span').allTextContents(), before = await names();
  await press('right', 0);
  await expect.poll(async () => (await names())[0]).not.toBe(before[0]);
  expect((await names())[1]).toBe(before[1]);
  await press('left', 1);
  await expect.poll(async () => (await names())[1]).not.toBe(before[1]);
  await press('choose', 0);
  await press('choose', 1);
  await expect(choosing(tv)).toHaveCount(0);
  await expect(tv.locator('.lb-shelf').filter({ hasText: 'fehlt noch ein Handy' })).toHaveCount(1);
  await fine(tv, 'two');

  // The second one gives themselves a name, letter by letter
  await press('back', 1);
  await expect(tv.getByRole('dialog')).toBeVisible();
  await fine(tv, 'me');
  // The first one cannot do anything there
  await press('down', 0);
  await until(has(tv, '.lb-list .lb-go', 'Name ändern'), () => press('down', 1));
  await press('choose', 1);
  await expect(tv.getByText('Wie heißt du?')).toBeVisible();
  for (let i = 0; i < 4; i++) await press('right', 1);
  await press('choose', 1);
  await press('choose', 1);
  await fine(tv, 'name');
  await expect(tv.locator('.lb-typed output')).toHaveText('Ee');
  await press('back', 1);
  await press('wish', 1);
  await expect(tv.getByRole('dialog')).toHaveCount(0);
  await expect(seats(tv).nth(1)).toContainText('E');

  // The host adds a phone: scanned, they find themselves there
  await until(async () => (await tv.locator('.lb-seat.on').count()) > 0, () => press('down', 0));
  await press('left', 0);
  await press('choose', 0);
  await until(has(tv, '.lb-list .lb-go', 'Handy dazunehmen'), () => press('down', 0));
  await press('choose', 0);
  await expect(tv.getByRole('dialog').locator('.qr')).toBeVisible();
  await fine(tv, 'phone');
  const phone = listen(await (await phoneContext(browser)).newPage());
  await phone.goto(`/#${code}`);
  await expect(phone.getByRole('heading', { name: 'Bist du schon dabei?' })).toBeVisible();
  await expect(phone.locator('.lb-people button')).toHaveCount(2);
  await fine(phone, 'which');
  await phone.locator('[data-person=p1]').tap();
  await phone.locator('#name').fill('Ada');
  await phone.getByRole('button', { name: 'Mitspielen' }).tap();
  await expect(phone.getByRole('heading', { name: 'Was spielen wir, Ada?' })).toBeVisible();
  // It is there, so there is nothing to scan any more
  await expect(tv.getByRole('dialog')).toHaveCount(0);
  await expect(seats(tv)).toHaveCount(2);
  await expect(seats(tv).first()).toContainText('Ada');
  // Who has said their name already is not asked for it
  const second = listen(await (await phoneContext(browser, 740, 360)).newPage());
  await second.goto(`/#${code}`);
  await fine(second, 'which-lying');
  await second.locator('[data-person=p2]').tap();
  await expect(second.getByRole('heading', { name: 'Worauf hast du Lust?' })).toBeVisible();
  await expect(tv.locator('.lb-shelf').filter({ hasText: 'Passt zu euch' }).locator('[data-game=bluff]')).toHaveCount(1);
  await fine(tv, 'with-phones');
  await press('back', 0);
  await until(has(tv, '.lb-box', 'Wer flunkert'), () => press('right', 0));
  await begin();
  for (const page of [tv, phone, second]) await expect(page.locator('iframe.visit')).toBeVisible();
});

test('from the start page to a game with a controller alone, and somebody else sits down at the keyboard', async ({ browser }) => {
  const { page: tv, press } = await withPads(browser, 2), on = (name: string | RegExp) => expect(tv.getByRole('button', { name })).toBeFocused();
  await tv.goto('/');
  await on('Neue Runde');
  // The browser only shows a controller once something is pressed
  await press('other');
  await press('up');
  await expect(tv.locator('.game-card:focus')).toHaveCount(1);
  await press('left');
  await on('Neue Runde');
  await press('right');
  await expect(tv.locator('.game-card:focus')).toHaveCount(1);
  await until(async () => (await tv.locator('.game-card:focus').textContent())!.includes('Rotbox'), () => press('down'));
  await shot(tv, 'devices-start');
  await press('choose');
  await expect(tv.locator('.lb-code')).toBeVisible();
  for (let i = 0; i < 2 && !await seats(tv).count(); i++) { await press('choose'); await tv.waitForTimeout(400); }
  await expect(seats(tv)).toHaveCount(1);
  await expect(tv.locator('.lb-panel')).toHaveAttribute('data-open', 'rotbox');
  if (await choosing(tv).count()) await press('choose');
  await expect(choosing(tv)).toHaveCount(0);
  // The arrows help the host, only the key that is written there gives a seat
  await tv.keyboard.press('ArrowRight');
  await expect(seats(tv)).toHaveCount(1);
  await expect(tv.locator('.lb-keys')).toContainText('Leertaste');
  await fine(tv, 'keys');
  await tv.keyboard.press('Space');
  await expect(seats(tv)).toHaveCount(2);
  await expect(choosing(tv)).toHaveCount(1);
  await expect(tv.locator('.lb-keys')).toHaveCount(0);
  await tv.keyboard.press('Space');
  await expect(choosing(tv)).toHaveCount(0);
  // The second controller as before, and now the space bar is theirs
  await press('choose', 1);
  await expect(seats(tv)).toHaveCount(3);
  await tv.keyboard.press('Space');
  await expect(seats(tv)).toHaveCount(3);
});

test('without a choice the first game that they can play is open, and it stays there once somebody has chosen', async ({ browser }) => {
  const { page: tv, press, code } = await newTvWithPads(browser, 1), open = (game: string) => expect(tv.locator('.lb-panel')).toHaveAttribute('data-open', game);
  await press('other');
  await expect(seats(tv)).toHaveCount(1);
  await press('choose');
  // The others need a phone
  await open('rotbox');
  const come = async (name: string) => { const p = listen(await (await phoneContext(browser)).newPage()); await p.goto(`/#${code}`); await p.getByRole('button', { name: 'Ich bin neu' }).tap(); await p.locator('#name').fill(name); await p.getByRole('button', { name: 'Mitspielen' }).tap(); };
  await come('Ute');
  await expect(seats(tv)).toHaveCount(2);
  await open('rotbox');
  await tv.locator('.lb-box[data-game=painter]').click();
  await open('painter');
  await come('Papa');
  await expect(seats(tv)).toHaveCount(3);
  await open('painter');
});

test('pulled out, a reload, and back with another number: it is the same seat', async ({ browser }) => {
  const { page: tv, press, plug } = await newTvWithPads(browser, 3);
  for (const pad of [0, 1]) for (let i = 0; i < 2; i++) await press('choose', pad);
  await expect(seats(tv)).toHaveCount(2);
  const names = await tv.locator('.lb-name > span').allTextContents();
  await tv.reload();
  // All three are of the same kind, so nobody can know which of them belongs to whom
  await theirs({ page: tv, press }, 0, 1);
  await expect(seats(tv)).toHaveCount(2);
  await expect(tv.locator('.lb-name > span')).toHaveText(names);
  await plug(0, false);
  await press('choose', 2);
  await expect.poll(() => tv.locator('.lb-seat').count()).toBe(2);
  // The host is the host again, with the other one
  await press('down', 2);
  await expect(tv.locator('.lb .on')).toHaveCount(1);
  await expect(choosing(tv)).toHaveCount(0);
});

test('pressing twice quickly is a seat and a figure, and never starts a game', async ({ browser }) => {
  const { tv } = await newTv(browser);
  // The second press comes right after the seat is on the screen, sooner than anybody could wait for it here
  await tv.evaluate(() => new MutationObserver((_, all) => {
    if (!document.querySelector('.lb-seat')) return;
    all.disconnect();
    setTimeout(() => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter' })));
  }).observe(document.body, { childList: true, subtree: true }));
  await tv.keyboard.press('Enter');
  await expect(seats(tv)).toHaveCount(1);
  await expect(choosing(tv)).toHaveCount(0);
  await tv.waitForTimeout(500);
  await expect(seats(tv)).toHaveCount(1);
});

test('the keyboard helps the host, until somebody plays with it', async ({ browser }) => {
  const { tv, code } = await newTv(browser);
  await tv.keyboard.press('KeyM');
  await expect(choosing(tv)).toHaveCount(1);
  await fine(tv, 'keyboard');
  await tv.keyboard.press('Enter');
  await expect(choosing(tv)).toHaveCount(0);
  // By mouse and by typing
  await seats(tv).first().click();
  await tv.getByRole('button', { name: 'Name ändern' }).click();
  await tv.keyboard.type('Wanda');
  await tv.keyboard.press('Enter');
  await expect(seats(tv).first()).toContainText('Wanda');
  await seats(tv).first().click();
  const figure = () => seats(tv).first().locator('svg').first().innerHTML(), was = await figure();
  await tv.getByRole('button', { name: 'Andere Figur' }).click();
  await expect.poll(figure).not.toBe(was);
  await tv.getByRole('button', { name: 'Platz frei machen' }).click();
  await expect(tv.getByText('Wer spielt mit?')).toBeVisible();

  // Now a phone is the host: the keys choose games for it, and it can be taken from the settings
  const max = await join(browser, code, 'Max');
  await tv.keyboard.press('ArrowRight');
  await expect(seats(tv)).toHaveCount(1);
  await tv.getByRole('button', { name: 'Einstellungen' }).click();
  await tv.getByRole('button', { name: 'Mit der Tastatur mitspielen' }).click();
  await expect(seats(tv)).toHaveCount(2);
  await tv.keyboard.press('Enter');
  await fine(tv, 'keyboard-guest');
  await tv.keyboard.press('KeyW');
  await expect(tv.locator('.lb-box .lb-wishes .figure')).toHaveCount(1);

  // Max notices that both are the same person
  await max.locator('.lb-ask').tap();
  await max.getByRole('button', { name: 'Über mich' }).tap();
  await fine(max, 'myself');
  await max.getByRole('button', { name: 'Ich habe auch einen Controller' }).tap();
  await fine(max, 'same');
  await max.locator('.lb-people button').tap();
  await expect(seats(tv)).toHaveCount(1);
  await tv.keyboard.press('ArrowRight');
  await expect(choosing(tv)).toHaveCount(0);
});

for (const [width, height] of [[360, 560], [740, 360]] as const) {
  test(`the host on the phone takes somebody out of the round on ${width} x ${height}`, async ({ browser }) => {
    const { page: tv, press, plug, code } = await newTvWithPads(browser, 1), max = await join(browser, code, 'Max', width, height);
    await press('choose');
    await press('choose');
    await expect(seats(tv)).toHaveCount(2);
    const other = async (what: string) => { await max.locator('.lb-there').tap(); await max.locator('.lb-card').nth(1).tap(); await fine(max, `${what}-${width}`); };
    const remove = async () => { await max.getByRole('button', { name: 'Entfernen' }).tap(); await max.getByRole('button', { name: 'Ja, entfernen' }).tap(); };
    await other('person');
    await expect(max.getByRole('button', { name: / soll aussuchen$/ })).toBeVisible();
    // A wrong tap costs nothing
    await max.getByRole('button', { name: 'Entfernen' }).tap();
    await fine(max, `remove-${width}`);
    await max.getByRole('button', { name: 'Nein' }).tap();
    await expect(seats(tv)).toHaveCount(2);
    await remove();
    await max.getByRole('button', { name: 'Zurück' }).tap();
    await expect(seats(tv)).toHaveCount(1);
    await press('choose');
    await press('choose');
    await expect(seats(tv)).toHaveCount(2);
    await plug(0, false);
    await max.waitForTimeout(6500);
    await other('away');
    await expect(max.getByRole('heading', { name: /ist gerade weg$/ })).toBeVisible();
    await remove();
    await expect(seats(tv)).toHaveCount(1);
  });
}

test('somebody far away sits at their own screen, and a phone that scans its code is there as well', async ({ browser }) => {
  const { tv, code } = await newTv(browser), max = await join(browser, code, 'Max'), far = listen(await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage());
  await fromAfar(far, code);
  await far.getByRole('button', { name: 'Mit meinem Handy dazu' }).click();
  await expect(seats(far)).toHaveCount(1);
  await far.keyboard.press('Enter');
  await expect(tv.locator('.lb-room')).toHaveCount(2);
  await fine(far, 'far-choosing');
  await far.keyboard.press('Enter');
  await fine(tv, 'far-tv');
  await fine(far, 'far');
  // Nobody there chooses for the others, and no start button is shown
  await expect(far.locator('.lb-go')).toHaveCount(0);
  await expect(far.locator('.lb-who')).toContainText('Max sucht aus');
  const open = await tv.locator('.lb-panel').getAttribute('data-open');
  await far.keyboard.press('ArrowRight');
  await expect(tv.locator('.lb-panel')).toHaveAttribute('data-open', open!);
  // Somebody who types the code and says they see the TV is NOT offered the person on the far laptop
  const near = listen(await (await phoneContext(browser)).newPage());
  await near.goto('/');
  await near.locator('#code').fill(code);
  await near.getByRole('button', { name: 'Mitspielen' }).tap();
  await expect(near.getByRole('heading', { name: 'Siehst du den Bildschirm der anderen?' })).toBeVisible();
  await near.getByRole('button', { name: 'Ja, ich sehe ihn' }).tap();
  await expect(near.getByRole('heading', { name: 'Bist du schon dabei?' })).toHaveCount(0);
  await expect(near.locator('#name')).toBeVisible();
  await near.close();
  // With a computer of their own they need no phone, everything is on one page there
  await expect(max.getByRole('heading', { name: /fehlt noch/ })).toHaveCount(0);
  const phone = listen(await (await phoneContext(browser)).newPage());
  await phone.goto(`/#${code}.s2`);
  await phone.locator('[data-person=p2]').tap();
  await phone.locator('#name').fill('Cem');
  await phone.getByRole('button', { name: 'Mitspielen' }).tap();
  await expect(tv.locator('.lb-room.away .lb-seat')).toHaveCount(1);
  await expect(max.getByRole('heading', { name: /fehlt noch/ })).toHaveCount(0);
  // Handing over to the person on the far laptop brings the start button there, and takes it off the TV
  await tv.locator('.lb-seat', { hasText: 'Cem' }).click();
  await tv.getByRole('button', { name: 'Cem soll aussuchen' }).click();
  await expect(far.locator('.lb-go')).toBeVisible();
  await expect(tv.locator('.lb-go')).toHaveCount(0);
  // Back to Max from Cem's phone, and start
  await phone.locator('.lb-there').tap();
  await phone.locator('[data-person=p1]').tap();
  await phone.getByRole('button', { name: 'Max soll aussuchen' }).tap();
  await expect(far.locator('.lb-go')).toHaveCount(0);
  await choose(max, 'Schlaumeier');
  for (const page of [tv, max, far, phone]) await expect(page.locator('iframe.visit')).toBeVisible();
  // Both screens show the picture for people looking at them, so both keep the code
  await expect(tv.locator('.late')).toBeVisible();
  await expect(far.locator('.late')).toBeVisible();
});

test.describe('an evening with five controllers', () => {
  // With a game for controllers that can be begun here
  const publish = async (request: APIRequestContext, version: string) => expect((await request.post(`/restart?version=${version}`, { timeout: 120_000 })).ok()).toBe(true);
  test.beforeAll(async ({ request }) => { await publish(request, 'e2e-others'); });
  test.afterAll(async ({ request }) => { await publish(request, 'e2e'); });

  test('one sits out, four play, everybody is back with their phones, and one with a phone is taken out', async ({ browser }) => {
    test.slow();
    const { page: tv, press, begin, plug, code } = await newTvWithPads(browser, 6), pads = [0, 1, 2, 3, 4], people = async (n: number) => { await expect(tv.locator('.visit')).toHaveCount(1); await expect(inside(tv).locator('.people img')).toHaveCount(n); };
    await plug(5, false);
    for (const pad of pads) { await press('choose', pad); await expect(seats(tv)).toHaveCount(pad + 1); await press('choose', pad); }
    await expect(choosing(tv)).toHaveCount(0);
    const names = await tv.locator('.lb-name > span').allTextContents(), resting = tv.locator('.lb-seat.resting');

    // To the view with everybody: up from the button that starts it, and left of the settings
    await until(async () => (await tv.locator('.lb-panel .on').count()) > 0, () => press('right'));
    await until(async () => (await tv.locator('.lb-more.on:not(.lb-all)').count()) > 0, () => press('up'));
    await press('left');
    await expect(tv.locator('.lb-all.on')).toHaveCount(1);
    await fine(tv, 'evening-way');
    await press('choose');
    await expect(tv.locator('.lb-card')).toHaveCount(5);
    await press('right'); await press('right');
    await expect(tv.locator('.lb-card.on')).toContainText(names[2]!);
    await fine(tv, 'evening-everybody');
    await press('choose');
    await until(has(tv, '.lb-list .lb-go', 'macht Pause'), () => press('down'));
    await fine(tv, 'evening-person');
    await press('choose');
    // The same view again, so that it can be seen what has happened
    await expect(tv.locator('.lb-card.resting.on')).toContainText('macht Pause');
    await fine(tv, 'evening-one-out');
    await press('back');
    await expect(resting).toHaveCount(1);
    await expect(resting).toContainText('Pause');
    await fine(tv, 'evening-sofa');

    // Four are in the game, and the fifth one can press what they like
    await tv.locator('.lb-box[data-game=mygame]').click();
    await begin();
    await inGame(tv);
    await people(4);
    for (const what of ['choose', 'other', 'wish'] as const) await press(what, 2);
    await expect(tv.locator('.asking')).toHaveCount(0);
    await plug(2, false); await tv.waitForTimeout(600); await plug(2, true); await tv.waitForTimeout(600);
    await people(4);
    await tv.reload();
    await inGame(tv);
    // Whoever sits out is not asked, and the sixth controller is there again: nobody knows whose the last one is
    await theirs({ page: tv, press }, 0, 1, 3, 4);
    await people(4);
    const lobby = async () => { await press('back'); await expect(tv.getByRole('heading', { name: 'Für alle aufhören?' })).toBeVisible(); await press('down'); await press('choose'); await expect(tv.locator('iframe')).toHaveCount(0); };
    await lobby();
    await expect(tv.locator('.lb-name > span')).toHaveText(names);

    // Sat upon: it only asks, and keeps nobody from going on
    await expect(resting).toHaveCount(1);
    // The page was loaded again, so the first press only says whose it is
    await press('choose', 2);
    await expect(tv.getByRole('dialog')).toHaveCount(0);
    await press('choose', 2);
    await expect(tv.getByRole('heading', { name: 'macht gerade Pause' })).toBeVisible();
    await fine(tv, 'evening-back');
    await press('right');
    await expect(tv.getByRole('dialog')).toHaveCount(0);
    await expect(resting).toHaveCount(1);
    await press('choose', 2);
    await press('choose', 2);
    await expect(resting).toHaveCount(0);

    // Everybody adds their phone, and they stay five
    const phones: Page[] = [];
    for (const i of pads) {
      const p = listen(await (await phoneContext(browser)).newPage());
      await p.goto(`/#${code}`);
      await p.locator(`[data-person=p${i + 1}]`).tap();
      await p.locator('#name').fill(`Person ${i + 1}`);
      await p.getByRole('button', { name: 'Mitspielen' }).tap();
      await expect(p.locator('.lb-choose')).toBeVisible();
      phones.push(p);
    }
    await expect(seats(tv)).toHaveCount(5);
    const [host, , third, fourth] = phones as [Page, Page, Page, Page];

    // One of them sits out with the phone, and the phone of the host shows it
    await third.getByRole('button', { name: 'Über mich' }).tap();
    await fine(third, 'evening-about-me');
    await third.getByRole('button', { name: 'Pause machen' }).tap();
    await expect(third.getByRole('heading', { name: 'Du machst Pause' })).toBeVisible();
    await fine(third, 'evening-phone-out');
    await third.reload();
    await expect(third.getByRole('heading', { name: 'Du machst Pause' })).toBeVisible();
    await host.locator('.lb-there').tap();
    await expect(host.locator('.lb-card.resting')).toHaveCount(1);
    await fine(host, 'evening-host');
    await host.getByRole('button', { name: 'Zurück' }).tap();
    await choose(host, 'Münzen');
    await inGame(tv);
    await people(4);
    // Into the game that is running, with one tap
    await fine(third, 'evening-phone-while-they-play');
    await third.getByRole('button', { name: 'Wieder mitspielen' }).tap();
    await people(5);
    await lobby();
    await expect(seats(tv)).toHaveCount(5);
    await expect(resting).toHaveCount(0);

    // Taken out although the phone is there: it says so, and one tap brings them back
    await host.locator('.lb-there').tap();
    await host.locator('.lb-card').nth(3).tap();
    await host.getByRole('button', { name: 'Entfernen' }).tap();
    await host.getByRole('button', { name: 'Ja, entfernen' }).tap();
    await expect(seats(tv)).toHaveCount(4);
    await expect(fourth.getByRole('heading', { name: /nicht mehr dabei/ })).toBeVisible();
    await fine(fourth, 'evening-removed');
    await fourth.getByRole('button', { name: 'Wieder mitspielen' }).tap();
    await expect(fourth.locator('.lb-choose')).toBeVisible();
    await expect(seats(tv)).toHaveCount(5);
    // The controller they had belongs to nobody, and a sixth one is somebody new as well
    await press('choose', 3);
    await expect(seats(tv)).toHaveCount(6);
    await plug(5, true);
    await press('choose', 5);
    await expect(seats(tv)).toHaveCount(7);
  });
});
