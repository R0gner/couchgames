/** Signing in with a pretended Google (tests/e2e/serve.mjs): docs/accounts.md. The rules for tokens, cookies and files are tested in accounts/. */
import { expect, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { listen, looksRight, newTv, phoneContext, problems, shot, test, withPads } from './helpers';

const PHONES = [[360, 560], [560, 360], [640, 320], [390, 844], [844, 390]] as const;
const accounts = async (page: Page, on: boolean): Promise<void> => { expect((await page.request.post(`/accounts${on ? '?google' : ''}`)).ok()).toBe(true); };
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const heading = (page: Page, name: string) => expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
const listOf = (page: Page): Promise<Record<string, number>> => page.evaluate(() => JSON.parse(localStorage.getItem('couch.known') ?? '{}') as Record<string, number>);
const seesAll = async (page: Page, what: string, sizes: readonly (readonly [number, number])[]): Promise<void> => {
  const before = page.viewportSize()!;
  for (const [width, height] of sizes) { await page.setViewportSize({ width, height }); await looksRight(page, what); await shot(page, `account-${what.replace(/ /g, '-')}-${width}x${height}`); }
  await page.setViewportSize(before);
};
async function phone(browser: Browser, known: Record<string, number> = {}): Promise<{ page: Page; context: BrowserContext }> {
  const context = await phoneContext(browser), page = listen(await context.newPage());
  await context.addInitScript((list) => { if (location.hostname === '127.0.0.1' && !localStorage.getItem('couch.known')) localStorage.setItem('couch.known', JSON.stringify(list)); }, known);
  await page.goto('/');
  return { page, context };
}
/** From the view of the account to Google and back */
async function throughGoogle(page: Page, who: string): Promise<void> {
  await button(page, 'Über Google anmelden').click();
  await page.getByRole('link', { name: who }).click();
}
/** called: what they are called in their account */
async function signIn(page: Page, who = 'Ada', called = who): Promise<void> {
  await button(page, 'Anmelden').click();
  await throughGoogle(page, who);
  await heading(page, called);
  await expect(page.getByText('Du bist angemeldet')).toBeVisible();
}
const whoIs = (page: Page): Promise<unknown[]> => page.evaluate(() => ['name', 'look'].map((k) => JSON.parse(localStorage.getItem(`couch.${k}`) ?? 'null') as unknown));

test.beforeEach(() => { problems.length = 0; });
// Some are made on purpose here, and the next file in the same worker has the same list
test.afterEach(() => { problems.length = 0; });
test.describe('with Google', () => {
  test.beforeAll(async ({ browser }) => { const page = await browser.newPage(); await accounts(page, true); await page.close(); });
  test.afterAll(async ({ browser }) => { const page = await browser.newPage(); await accounts(page, false); await page.close(); });

  test('from the start page: name, figure and what was played reach the laptop, signing out, and deleting for all', async ({ browser }) => {
    const { page, context } = await phone(browser, { aaa: 100, bbb: 20_000 });
    await seesAll(page, 'start', PHONES);
    await button(page, 'Anmelden').tap();
    await heading(page, 'Dein Konto bei Couchgames');
    await seesAll(page, 'before', PHONES);
    await throughGoogle(page, 'Ada');
    // Nobody is in this account yet
    await expect(page.getByText('Wie heißt du?')).toBeVisible();
    await seesAll(page, 'name', PHONES);
    await page.locator('#name').fill('Wilhelmina W');
    await button(page, 'Weiter').tap();
    await heading(page, 'Wer willst du sein?');
    await seesAll(page, 'figure', PHONES);
    await button(page, 'Eule').tap();
    await heading(page, 'Wilhelmina W');
    // It belongs to Couchgames: no word about what a single game remembers
    await expect(page.getByText('Du bist angemeldet')).toBeVisible();
    await expect(page.getByText(/Frage/)).toHaveCount(0);
    await seesAll(page, 'signed in', PHONES);
    // Nothing of the token is left anywhere
    expect(new URL(page.url()).pathname + new URL(page.url()).hash).toBe('/');
    expect(await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie]))).not.toMatch(/eyJ|token|couch-start/);
    const cookies = (await context.cookies()).filter((c) => c.name.startsWith('__Host-'));
    expect(cookies.map(({ name, httpOnly, secure, sameSite, path }) => ({ name, httpOnly, secure, sameSite, path }))).toEqual([{ name: '__Host-couch', httpOnly: true, secure: true, sameSite: 'Lax', path: '/' }]);
    expect(cookies[0]!.expires - Date.now() / 1000).toBeGreaterThan(366 * 86_400);
    await button(page, 'Weiter').tap();
    await expect(button(page, 'Wilhelmina W')).toBeVisible();
    await seesAll(page, 'start signed in', PHONES);

    const laptop = listen(await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage());
    await laptop.goto('/');
    await seesAll(laptop, 'laptop start', [[1280, 720], [1920, 1080]]);
    // Google wants the way to it on the start page
    await expect(laptop.getByRole('link', { name: 'Datenschutz' })).toHaveAttribute('href', '/privacy.html');
    await button(laptop, 'Anmelden').click();
    await seesAll(laptop, 'laptop before', [[1280, 720], [1920, 1080]]);
    await throughGoogle(laptop, 'Ada');
    await heading(laptop, 'Wilhelmina W');
    await seesAll(laptop, 'laptop signed in', [[1280, 720], [1920, 1080]]);
    await expect.poll(() => listOf(laptop)).toEqual({ aaa: 100, bbb: 20_000 });
    // Changed there: this phone has it as soon as somebody looks at it again
    await button(laptop, 'Name ändern').click();
    await expect(laptop.locator('#name')).toHaveValue('Wilhelmina W');
    await seesAll(laptop, 'laptop name', [[1280, 720], [1920, 1080]]);
    await laptop.locator('#name').fill('Ada');
    await button(laptop, 'Speichern').click();
    await heading(laptop, 'Ada');
    await button(laptop, 'Figur ändern').click();
    await seesAll(laptop, 'laptop figure', [[1280, 720], [1920, 1080]]);
    await button(laptop, 'Bär').click();
    await heading(laptop, 'Ada');
    await button(laptop, 'Weiter').click();
    await expect(button(laptop, 'Ada')).toBeVisible();
    await seesAll(laptop, 'laptop start signed in', [[1280, 720], [1920, 1080]]);
    await page.reload();
    await expect(button(page, 'Ada')).toBeVisible();
    expect(await whoIs(page)).toEqual(['Ada', 'bear']);
    await button(laptop, 'Ada').click();
    // Somebody else has nothing of it
    const { page: ben } = await phone(browser);
    await button(ben, 'Anmelden').tap();
    await throughGoogle(ben, 'Ben');
    await button(ben, 'Später').tap();
    await heading(ben, 'Du bist angemeldet');
    await seesAll(ben, 'nobody yet', PHONES);
    expect([await listOf(ben), await whoIs(ben)]).toEqual([{}, [null, null]]);
    await button(ben, 'Weiter').tap();
    await expect(button(ben, 'Mein Konto')).toBeVisible();

    // Signed out here, and only here
    await button(laptop, 'Abmelden').click();
    await button(laptop, 'Anmelden').waitFor();
    await laptop.reload();
    await expect(button(laptop, 'Anmelden')).toBeVisible();
    await page.reload();
    await button(page, 'Ada').tap();
    await button(page, 'Konto löschen').tap();
    await heading(page, 'Konto wirklich löschen?');
    await seesAll(page, 'sure', PHONES);
    await button(page, 'Nein').tap();
    await button(page, 'Konto löschen').tap();
    await button(page, 'Ja, löschen').tap();
    await heading(page, 'Dein Konto ist gelöscht');
    await seesAll(page, 'removed', PHONES);
    await button(page, 'Weiter').tap();
    await expect(button(page, 'Anmelden')).toBeVisible();
    expect(await listOf(page)).toEqual({ aaa: 100, bbb: 20_000 });
    expect(problems).toEqual([]);
  });

  test('from a seat in the lobby and back into it, and a question of the game reaches the account', async ({ browser }) => {
    const { tv, code } = await newTv(browser), { page } = await phone(browser);
    await page.goto(`/#${code}`);
    await page.locator('#name').fill('Ada');
    await button(page, 'Mitspielen').tap();
    await page.locator('.figures .mine').tap();
    await page.locator('.lb-ask').tap();
    await button(page, 'Über mich').tap();
    await seesAll(page, 'about me', PHONES);
    await signIn(page);
    expect(page.url()).toMatch(new RegExp(`/#${code}$`));
    // Changed in the account: the round they sit in knows it at once
    await button(page, 'Name ändern').tap();
    await page.locator('#name').fill('Eve');
    await button(page, 'Speichern').tap();
    await heading(page, 'Eve');
    await button(page, 'Figur ändern').tap();
    await button(page, 'Pinguin').tap();
    await heading(page, 'Eve');
    await seesAll(page, 'signed in at a seat', PHONES);
    await expect(tv.locator('.lb-seat .figure-penguin')).toBeVisible();
    await expect(tv.locator('.lb-seat')).toContainText('Eve');
    await button(page, 'Weiter').tap();
    await heading(page, 'Was spielen wir, Eve?');
    await expect(tv.locator('.lb-seat')).toHaveCount(1);
    await page.locator('.lb-ask').tap();
    await button(page, 'Über mich').tap();
    await expect(button(page, 'Mein Konto')).toBeVisible();
    await seesAll(page, 'about me signed in', PHONES);
    await button(page, 'Zurück').tap();

    // The game is in a frame and knows nothing about it
    await page.locator('.lb-tile', { hasText: 'Schlaumeier' }).tap();
    await button(page, 'Los geht’s').tap();
    const game = page.frameLocator('iframe.visit'), sent = page.waitForRequest((r) => r.url().endsWith('/account/list') && /"days"/.test(r.postData() ?? ''), { timeout: 60_000 });
    await game.getByRole('button', { name: 'Los geht' }).tap();
    expect(Object.keys((JSON.parse((await sent).postData()!) as { days: object }).days).length).toBeGreaterThan(0);
    // On another phone it is there
    const { page: other } = await phone(browser);
    await signIn(other, 'Ada', 'Eve');
    await expect.poll(async () => Object.keys(await listOf(other)).length).toBeGreaterThan(0);
    expect(problems).toEqual([]);
  });

  test('at the keyboard of a laptop: signed in later from the round, and the next time at once', async ({ browser }) => {
    const { tv: laptop, code } = await newTv(browser), seats = laptop.locator('.lb-seat'), TVS = [[1280, 720], [1920, 1080]] as const;
    // Played for a while without an account
    await laptop.evaluate(() => localStorage.setItem('couch.known', JSON.stringify({ ccc: 20_100 })));
    await laptop.keyboard.press('Enter');
    await laptop.keyboard.press('Enter');
    await expect(seats).toHaveCount(1);
    // About whoever has the keyboard, and in the settings
    await laptop.getByRole('button', { name: 'Einstellungen' }).click();
    await seesAll(laptop, 'laptop settings', TVS);
    await expect(button(laptop, 'Anmelden')).toBeVisible();
    await button(laptop, 'Zurück').click();
    await seats.first().click();
    await seesAll(laptop, 'laptop about me', TVS);
    await button(laptop, 'Anmelden').click();
    // With the keys as well: back, and in again
    await expect(button(laptop, 'Über Google anmelden')).toBeFocused();
    await laptop.keyboard.press('Escape');
    await expect(seats).toHaveCount(1);
    await seats.first().click();
    await button(laptop, 'Anmelden').click();
    await seesAll(laptop, 'laptop before in a round', TVS);
    await throughGoogle(laptop, 'Dora');
    // Nobody is in this account yet. The figure is known from the seat.
    const figure = await laptop.evaluate(() => JSON.parse(localStorage.getItem('couch.look')!) as string);
    await laptop.locator('#name').fill('Dora');
    await laptop.keyboard.press('Enter');
    await heading(laptop, 'Dora');
    expect(new URL(laptop.url()).hash).toBe(`#tv-${code}`);
    await button(laptop, 'Weiter').click();
    // The same seat, and the round knows what they are called
    await expect(seats).toHaveCount(1);
    await expect(seats).toContainText('Dora');
    await expect(seats.locator(`.figure-${figure}`)).toBeVisible();
    // Somebody else gets the keyboard for a moment: that does not change the account
    await seats.first().click();
    await expect(button(laptop, 'Mein Konto')).toBeVisible();
    await button(laptop, 'Name ändern').click();
    await laptop.keyboard.type('Ute');
    await laptop.keyboard.press('Enter');
    await expect(seats).toContainText('Ute');
    expect(await whoIs(laptop)).toEqual(['Dora', figure]);

    // What was played before is in the account, and another laptop knows who sits down
    const { tv: next } = await newTv(browser);
    await next.goto('/');
    await button(next, 'Anmelden').click();
    await throughGoogle(next, 'Dora');
    await heading(next, 'Dora');
    await expect.poll(() => listOf(next)).toEqual({ ccc: 20_100 });
    await button(next, 'Weiter').click();
    await next.getByRole('button', { name: 'Neue Runde' }).click();
    await next.locator('.lb-code').waitFor();
    await next.keyboard.press('Enter');
    await expect(next.locator('.lb-seat')).toContainText('Dora');
    await expect(next.locator(`.lb-seat .figure-${figure}`)).toBeVisible();
    expect(problems).toEqual([]);
  });

  test('a phone that signs in from its seat is called what its account does', async ({ browser }) => {
    const { page: first } = await phone(browser);
    await button(first, 'Anmelden').tap();
    await throughGoogle(first, 'Emil');
    await first.locator('#name').fill('Emil');
    await button(first, 'Weiter').tap();
    await button(first, 'Frosch').tap();
    await heading(first, 'Emil');
    const { tv, code } = await newTv(browser), { page } = await phone(browser);
    await page.goto(`/#${code}`);
    await page.locator('#name').fill('Irgendwer');
    await button(page, 'Mitspielen').tap();
    await button(page, 'Bär').tap();
    await page.locator('.lb-ask').tap();
    await button(page, 'Über mich').tap();
    await signIn(page, 'Emil');
    await expect(tv.locator('.lb-seat')).toContainText('Emil');
    await expect(tv.locator('.lb-seat .figure-frog')).toBeVisible();
    expect(problems).toEqual([]);
  });

  test('signed in: with name and figure into the next round, and somebody else who has the figure changes it only for that one', async ({ browser }) => {
    const { page } = await phone(browser);
    await button(page, 'Anmelden').tap();
    await throughGoogle(page, 'Cleo');
    await page.locator('#name').fill('Cleo');
    await button(page, 'Weiter').tap();
    await button(page, 'Bär').tap();
    await heading(page, 'Cleo');
    await button(page, 'Weiter').tap();
    const { tv, code } = await newTv(browser);
    await page.goto(`/#${code}`);
    // Nothing to type and nothing to choose: they are in the round at once
    await heading(page, 'Was spielen wir, Cleo?');
    await expect(tv.locator('.lb-seat .figure-bear')).toBeVisible();

    const next = await newTv(browser), { page: first } = await phone(browser);
    await first.goto(`/#${next.code}`);
    await first.locator('#name').fill('Bo');
    await button(first, 'Mitspielen').tap();
    await button(first, 'Bär').tap();
    await expect(next.tv.locator('.lb-seat .figure-bear')).toBeVisible();
    // With the code typed as well
    await button(page, 'Runde verlassen').tap();
    await button(page, 'Ja, verlassen').tap();
    await expect(tv.locator('.lb-seat')).toHaveCount(0);
    await page.locator('#code').fill(next.code);
    await button(page, 'Mitspielen').tap();
    await button(page, 'Ja, ich sehe ihn').tap();
    await heading(page, 'Wer willst du sein?');
    await button(page, 'Frosch').tap();
    await expect(next.tv.locator('.lb-seat .figure-frog')).toBeVisible();
    expect(await whoIs(page)).toEqual(['Cleo', 'bear']);
    // Their phone for a seat that has a name already: from then on it is called what they are, and they sit there once
    const third = await newTv(browser);
    await third.tv.keyboard.press('Enter');
    await third.tv.keyboard.press('Enter');
    await third.tv.locator('.lb-seat').first().click();
    await button(third.tv, 'Name ändern').click();
    await third.tv.keyboard.type('Rita');
    await third.tv.keyboard.press('Enter');
    await button(page, 'Runde verlassen').tap();
    await button(page, 'Ja, verlassen').tap();
    await page.goto(`/#${third.code}`);
    await page.getByRole('button', { name: 'Rita' }).tap();
    await heading(page, 'Was spielen wir, Cleo?');
    await expect(third.tv.locator('.lb-seat')).toHaveCount(1);
    await expect(third.tv.locator('.lb-seat')).toContainText('Cleo');
    // And a round of their own
    await button(page, 'Runde verlassen').tap();
    await button(page, 'Ja, verlassen').tap();
    await button(page, 'Neue Runde starten').tap();
    await button(page, 'Jeder auf sein Handy').tap();
    await heading(page, 'Was spielen wir, Cleo?');
    expect(problems).toEqual([]);
  });

  test('one laptop, several people: a new account is theirs, and nobody else gets into it', async ({ browser }) => {
    const { page: tv, press } = await withPads(browser, 2), seats = tv.locator('.lb-seat'), about = (name: string) => seats.filter({ hasText: name }).click(), figureOf = (name: string) => seats.filter({ hasText: name }).locator('[class*=figure-]').first().getAttribute('class');
    await tv.goto('/');
    await tv.getByRole('button', { name: 'Neue Runde' }).click();
    await tv.locator('.lb-code').waitFor();
    // Somebody is called Oma at the keyboard, and goes
    await tv.keyboard.press('Enter');
    await tv.keyboard.press('Enter');
    await seats.first().click();
    await button(tv, 'Name ändern').click();
    await tv.keyboard.type('Oma');
    await tv.keyboard.press('Enter');
    await about('Oma');
    await button(tv, 'Anmelden').click();
    await button(tv, 'Zurück').click();
    await about('Oma');
    await button(tv, 'Platz frei machen').click();
    await expect(seats).toHaveCount(0);
    // The host plays with a controller and the keyboard belongs to nobody: then it is theirs
    await press('choose');
    await expect(seats).toHaveCount(1);
    await press('right');
    await press('choose');
    const figure = await seats.locator('[class*=figure-]').first().getAttribute('class');
    await tv.getByRole('button', { name: 'Einstellungen' }).click();
    await button(tv, 'Anmelden').click();
    await throughGoogle(tv, 'Finn');
    // Not Oma, and not the figure she had
    await expect(tv.locator('#name')).toHaveValue('');
    await tv.locator('#name').fill('Finn');
    await tv.keyboard.press('Enter');
    await heading(tv, 'Finn');
    await button(tv, 'Weiter').click();
    await expect(seats).toContainText('Finn');
    expect(await figureOf('Finn')).toBe(figure);

    // A friend with a controller and one at the keyboard, who is not the host: it is not in the settings any more
    await press('choose', 1);
    await expect(seats).toHaveCount(2);
    await press('choose', 1);
    await tv.keyboard.press('Space');
    await expect(seats).toHaveCount(3);
    await tv.keyboard.press('Enter');
    await tv.getByRole('button', { name: 'Einstellungen' }).click();
    await expect(button(tv, 'Ganzer Bildschirm')).toBeVisible();
    await expect(button(tv, 'Mein Konto')).toHaveCount(0);
    // The account is that of the host, who is there already
    await expect(seats.filter({ hasText: 'Finn' })).toHaveCount(1);
    await tv.keyboard.press('Escape');
    await tv.getByRole('button', { name: 'Einstellungen' }).click();
    await button(tv, 'Zurück').click();
    await seats.last().click();
    await button(tv, 'Mein Konto').click();
    // The controllers of the others do nothing there
    await expect(button(tv, 'Fertig')).toBeFocused();
    for (const pad of [0, 1]) { await press('down', pad); await press('choose', pad); await press('back', pad); }
    await expect(button(tv, 'Fertig')).toBeFocused();
    // Pressing twice, or for too long, deletes nothing
    await button(tv, 'Konto löschen').focus();
    await tv.keyboard.press('Enter');
    await expect(button(tv, 'Nein')).toBeFocused();
    await tv.keyboard.press('Enter');
    await heading(tv, 'Finn');
    await button(tv, 'Konto löschen').focus();
    await tv.keyboard.down('Enter');
    for (let i = 0; i < 4; i++) await tv.keyboard.down('Enter');
    await tv.keyboard.up('Enter');
    await heading(tv, 'Konto wirklich löschen?');
    await tv.keyboard.press('Escape');
    // Typing a name, and out of it with a key
    await button(tv, 'Name ändern').click();
    await expect(tv.locator('#name')).toBeFocused();
    await tv.keyboard.type(' wa ');
    await expect(tv.locator('#name')).toHaveValue('Finn wa ');
    await tv.keyboard.press('Escape');
    await heading(tv, 'Finn');
    expect((await whoIs(tv))[0]).toBe('Finn');

    // A friend's own phone for the seat at this laptop is called what their account says
    const { tv: other, code } = await newTv(browser), { page } = await phone(browser);
    await button(other, 'Runde verlassen').click();
    await button(other, 'Anmelden').click();
    await throughGoogle(other, 'Finn');
    await heading(other, 'Finn');
    await button(other, 'Weiter').click();
    await other.getByRole('button', { name: 'Neue Runde' }).click();
    const now = (await other.locator('.lb-code').textContent())!;
    expect(now).not.toBe(code);
    await other.keyboard.press('Enter');
    await expect(other.locator('.lb-seat')).toContainText('Finn');
    await button(page, 'Anmelden').tap();
    await throughGoogle(page, 'Gina');
    await page.locator('#name').fill('Gina');
    await button(page, 'Weiter').tap();
    await button(page, 'Frosch').tap();
    await heading(page, 'Gina');
    await page.goto(`/#${now}`);
    await page.getByRole('button', { name: 'Finn' }).tap();
    await heading(page, 'Was spielen wir, Gina?');
    await expect(other.locator('.lb-seat')).toHaveCount(1);
    await expect(other.locator('.lb-seat')).toContainText('Gina');
    expect(problems).toEqual([]);
  });

  test('with keys and with a controller, also on a laptop that is used like a phone', async ({ browser }) => {
    const { page, press } = await withPads(browser, 1);
    await page.goto('/');
    await button(page, 'Anmelden').click();
    await throughGoogle(page, 'Hanna');
    await page.locator('#name').fill('Hanna');
    await page.keyboard.press('Enter');
    await button(page, 'Eule').click();
    await heading(page, 'Hanna');
    // Nobody can type a name with it here, but there is a way back
    await press('down');
    await expect(button(page, 'Name ändern')).toBeFocused();
    await press('choose');
    await expect(page.locator('#name')).toBeFocused();
    await press('back');
    await heading(page, 'Hanna');
    await press('back');
    await page.getByRole('button', { name: 'Mitspielen' }).click();
    await button(page, 'Hanna').click();
    await expect(button(page, 'Fertig')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(button(page, 'Name ändern')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.locator('#code')).toBeVisible();
    expect(problems).toEqual([]);
  });

  test('cancelling at Google, a wrong answer and the way back lead back, with one sentence', async ({ browser }) => {
    const { page } = await phone(browser);
    await button(page, 'Anmelden').tap();
    await throughGoogle(page, 'Cancel');
    await expect(page.getByText('Du bist nicht angemeldet.')).toBeVisible();
    await seesAll(page, 'cancelled', PHONES);
    await throughGoogle(page, 'Wrong');
    await expect(page.getByText('Das Anmelden hat gerade nicht geklappt.')).toBeVisible();
    await seesAll(page, 'failed', PHONES);
    // With the back gesture: the button can be pressed again
    await button(page, 'Über Google anmelden').tap();
    await page.getByRole('heading', { name: 'Pretended Google' }).waitFor();
    await page.goBack();
    if (!await button(page, 'Über Google anmelden').isVisible()) await button(page, 'Anmelden').tap();
    await expect(button(page, 'Über Google anmelden')).toBeEnabled();
    await button(page, 'Zurück').tap();
    await expect(page.getByText('Welchen Code hat eure Runde?')).toBeVisible();
    // Said once
    await page.reload();
    await expect(button(page, 'Anmelden')).toBeVisible();
    await expect(page.getByText('nicht geklappt')).toHaveCount(0);
    // Opened without anything behind the #, or with something made up
    await page.goto('/signin.html');
    await expect(page.getByText('Welchen Code hat eure Runde?')).toBeVisible();
    await page.goto('/signin.html#id_token=a.b.c&state=x');
    await expect(page.getByText('Das Anmelden hat gerade nicht geklappt.')).toBeVisible();
    // The browser writes the 400 down itself
    expect(problems.filter((p) => !/400/.test(p))).toEqual([]);
  });

  test('what is said about the data, on a phone and at its own address, in both languages', async ({ browser }) => {
    const { page } = await phone(browser);
    await button(page, 'Anmelden').tap();
    await button(page, 'Was wird gespeichert?').tap();
    for (let n = 1; n <= 8; n++) {
      await expect(page.getByText(`${n} von 8`)).toBeVisible();
      await seesAll(page, `data ${n}`, PHONES);
      if (n === 8) await expect(page.getByText('kontakt@example.org')).toBeVisible();
      await page.locator('.account-data .main').tap();
    }
    await heading(page, 'Dein Konto bei Couchgames');
    await page.goto('/privacy.html');
    await heading(page, 'Was gespeichert wird');
    await button(page, 'English').tap();
    for (let n = 1; n <= 8; n++) {
      await expect(page.getByText(`${n} of 8`)).toBeVisible();
      await seesAll(page, `data en ${n}`, PHONES);
      await page.locator('.account-data .main').tap();
    }
    await expect(page.getByText('What is the code of your round?')).toBeVisible();
    await seesAll(page, 'start en', PHONES);
    await button(page, 'Sign in').tap();
    await seesAll(page, 'before en', PHONES);
    expect(problems).toEqual([]);
  });
});

test('without the id of Google nothing about signing in is anywhere, and everything works', async ({ browser }) => {
  const { page } = await phone(browser), none = async (p: Page) => { await expect(p.getByText(/Anmelden|Mein Konto/)).toHaveCount(0); };
  expect(await (await page.request.get('/account/me')).json()).toMatchObject({ offer: false, in: false });
  await expect(button(page, 'Mitspielen')).toBeVisible();
  await none(page);
  const { tv, code } = await newTv(browser);
  await none(tv);
  await page.goto(`/#${code}`);
  await page.locator('#name').fill('Ada');
  await button(page, 'Mitspielen').tap();
  await page.locator('.figures .mine').tap();
  await page.locator('.lb-ask').tap();
  await button(page, 'Über mich').tap();
  await heading(page, 'Ada');
  await none(page);
  // Not even an answer
  await page.route('**/account/**', (r) => r.fulfill({ status: 502, body: '' }));
  await page.goto('/');
  await expect.poll(() => problems.filter((p) => /502/.test(p)).length).toBe(1);
  await expect(page.locator('.lb-ask')).toBeVisible();
  await none(page);
  expect(problems.filter((p) => !/502/.test(p))).toEqual([]);
});
