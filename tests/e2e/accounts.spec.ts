/** Signing in with a pretended Google (tests/e2e/serve.mjs): docs/accounts.md. The rules for tokens, cookies and files are tested in accounts/. */
import { expect, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { listen, looksRight, newTv, phoneContext, problems, shot, test } from './helpers';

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
async function signIn(page: Page, who = 'Ada'): Promise<void> {
  await button(page, 'Anmelden').click();
  await throughGoogle(page, who);
  await heading(page, 'Du bist angemeldet');
}

test.beforeEach(() => { problems.length = 0; });
// Some are made on purpose here, and the next file in the same worker has the same list
test.afterEach(() => { problems.length = 0; });
test.describe('with Google', () => {
  test.beforeAll(async ({ browser }) => { const page = await browser.newPage(); await accounts(page, true); await page.close(); });
  test.afterAll(async ({ browser }) => { const page = await browser.newPage(); await accounts(page, false); await page.close(); });

  test('from the start page: the list of the phone reaches the laptop, signing out, and deleting for all', async ({ browser }) => {
    const { page, context } = await phone(browser, { aaa: 100, bbb: 20_000 });
    await seesAll(page, 'start', PHONES);
    await button(page, 'Anmelden').tap();
    await heading(page, 'Keine Frage doppelt');
    await seesAll(page, 'before', PHONES);
    await throughGoogle(page, 'Ada');
    await heading(page, 'Du bist angemeldet');
    await expect(page.getByText('2 Fragen sind gemerkt.')).toBeVisible();
    await seesAll(page, 'signed in', PHONES);
    // Nothing of the token is left anywhere
    expect(new URL(page.url()).pathname + new URL(page.url()).hash).toBe('/');
    expect(await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie]))).not.toMatch(/eyJ|token|couch-start/);
    const cookies = (await context.cookies()).filter((c) => c.name.startsWith('__Host-'));
    expect(cookies.map(({ name, httpOnly, secure, sameSite, path }) => ({ name, httpOnly, secure, sameSite, path }))).toEqual([{ name: '__Host-couch', httpOnly: true, secure: true, sameSite: 'Lax', path: '/' }]);
    expect(cookies[0]!.expires - Date.now() / 1000).toBeGreaterThan(366 * 86_400);
    await button(page, 'Weiter').tap();
    await expect(button(page, 'Angemeldet')).toBeVisible();
    await seesAll(page, 'start signed in', PHONES);

    const laptop = listen(await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage());
    await laptop.goto('/');
    await seesAll(laptop, 'laptop start', [[1280, 720], [1920, 1080]]);
    // Google wants the way to it on the start page
    await expect(laptop.getByRole('link', { name: 'Datenschutz' })).toHaveAttribute('href', '/privacy.html');
    await button(laptop, 'Anmelden').click();
    await seesAll(laptop, 'laptop before', [[1280, 720], [1920, 1080]]);
    await throughGoogle(laptop, 'Ada');
    await heading(laptop, 'Du bist angemeldet');
    await seesAll(laptop, 'laptop signed in', [[1280, 720], [1920, 1080]]);
    expect(await listOf(laptop)).toEqual({ aaa: 100, bbb: 20_000 });
    // Somebody else has nothing of it
    const { page: ben } = await phone(browser);
    await signIn(ben, 'Ben');
    expect(await listOf(ben)).toEqual({});

    // Signed out here, and only here
    await button(laptop, 'Abmelden').click();
    await button(laptop, 'Anmelden').waitFor();
    await laptop.reload();
    await expect(button(laptop, 'Anmelden')).toBeVisible();
    await page.reload();
    await button(page, 'Angemeldet').tap();
    await button(page, 'Alles löschen').tap();
    await heading(page, 'Wirklich alles löschen?');
    await seesAll(page, 'sure', PHONES);
    await button(page, 'Nein').tap();
    await button(page, 'Alles löschen').tap();
    await button(page, 'Ja, löschen').tap();
    await heading(page, 'Alles ist gelöscht');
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
    await button(page, 'Weiter').tap();
    await heading(page, 'Was spielen wir, Ada?');
    await expect(tv.locator('.lb-seat')).toHaveCount(1);

    // The game is in a frame and knows nothing about it
    await page.locator('.lb-tile', { hasText: 'Schlaumeier' }).tap();
    await button(page, 'Los geht’s').tap();
    const game = page.frameLocator('iframe.visit'), sent = page.waitForRequest((r) => r.url().endsWith('/account/list') && /"days"/.test(r.postData() ?? ''), { timeout: 60_000 });
    await game.getByRole('button', { name: 'Los geht' }).tap();
    expect(Object.keys((JSON.parse((await sent).postData()!) as { days: object }).days).length).toBeGreaterThan(0);
    // On another phone it is there
    const { page: other } = await phone(browser);
    await signIn(other);
    await expect.poll(async () => Object.keys(await listOf(other)).length).toBeGreaterThan(0);
    // Signed in there as well, so the page of the TV is left alone
    await expect(tv.getByText('Angemeldet')).toHaveCount(0);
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
    await expect(page.getByText('Welcher Code steht auf dem Fernseher?')).toBeVisible();
    // Said once
    await page.reload();
    await expect(button(page, 'Anmelden')).toBeVisible();
    await expect(page.getByText('nicht geklappt')).toHaveCount(0);
    // Opened without anything behind the #, or with something made up
    await page.goto('/signin.html');
    await expect(page.getByText('Welcher Code steht auf dem Fernseher?')).toBeVisible();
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
    await heading(page, 'Keine Frage doppelt');
    await page.goto('/privacy.html');
    await heading(page, 'Was gespeichert wird');
    await button(page, 'English').tap();
    for (let n = 1; n <= 8; n++) {
      await expect(page.getByText(`${n} of 8`)).toBeVisible();
      await seesAll(page, `data en ${n}`, PHONES);
      await page.locator('.account-data .main').tap();
    }
    await expect(page.getByText('What code is on the TV?')).toBeVisible();
    await seesAll(page, 'start en', PHONES);
    await button(page, 'Sign in').tap();
    await seesAll(page, 'before en', PHONES);
    expect(problems).toEqual([]);
  });
});

test('without the id of Google nothing about signing in is anywhere, and everything works', async ({ browser }) => {
  const { page } = await phone(browser), none = async (p: Page) => { await expect(p.getByText(/Anmelden|Angemeldet/)).toHaveCount(0); };
  expect(await (await page.request.get('/account/me')).json()).toMatchObject({ offer: false, in: false });
  await expect(button(page, 'Weiter')).toBeVisible();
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
