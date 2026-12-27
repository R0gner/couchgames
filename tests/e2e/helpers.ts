import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';

/** What is switched on in games/guess/pick.ts. Written down here because the questions there need Vite. */
export const KINDS = ['age', 'amount', 'country', 'draw', 'number', 'place', 'seconds', 'sound', 'word', 'year'].filter((k) => !(process.env.WITHOUT ?? '').split(',').includes(k));

/** With SHOTS=<folder> the tests save what every screen looks like */
export const shot = async (page: Page, name: string): Promise<void> => {
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}.png` });
};

/** Errors of the page, the Content Security Policy among them */
export const problems: string[] = [];
const open = new Set<BrowserContext>();
let running = '';
export function listen(page: Page): Page {
  // What was opened by hand stays open after a test, and the server takes only so many connections from one address
  const { testId, retry } = test.info(), now = `${testId} ${retry}`;
  if (now !== running) { open.forEach((c) => { c.close().catch(() => { /* is closed */ }); }); open.clear(); running = now; }
  open.add(page.context());
  page.on('pageerror', (e) => problems.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error' && !/WebSocket/.test(m.text())) problems.push(m.text()); });
  return page;
}

/** In the old way, without frames: these tests are about the views of the games and are at home there until it goes (#26). frames.spec.ts plays in the new way. */
export async function newRound(browser: Browser, size = { width: 1280, height: 720 }): Promise<{ tv: Page; code: string }> {
  const tv = listen(await (await browser.newContext({ viewport: size })).newPage());
  await tv.goto('/?old');
  await shot(tv, 'tv-0-start');
  await tv.getByRole('button', { name: 'Neue Runde' }).click();
  const code = (await tv.locator('.invite-code b').textContent())!;
  return { tv, code };
}

export const phoneContext = (browser: Browser, width = 360, height = 560): Promise<BrowserContext> =>
  browser.newContext({ viewport: { width, height }, screen: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

export async function join(browser: Browser, code: string, name: string, width = 360, height = 560, choosing?: (page: Page) => Promise<void>): Promise<Page> {
  const page = listen(await (await phoneContext(browser, width, height)).newPage());
  await page.goto(`/#${code}`);
  await page.locator('#name').fill(name);
  await page.getByRole('button', { name: 'Mitspielen' }).tap();
  await expect(page.getByRole('heading')).toHaveText('Wer willst du sein?');
  if (choosing) await choosing(page);
  // The first free one is marked already
  await page.locator('.figures .mine').tap();
  await expect(page.getByRole('heading')).toContainText(name);
  return page;
}

/** What was chosen before the start is changed from the screen that says what will be played. what: a part of what stands there now. */
export async function change(host: Page, what: string | RegExp, to: string | RegExp, before?: () => Promise<void>): Promise<void> {
  await host.locator('.ready-choices button', { hasText: what }).tap();
  if (before) await before();
  await host.getByRole('button', { name: to }).tap();
  await expect(host.locator('.ready')).toBeVisible();
}

/** The host starts a game of this length, usually without a time limit */
export async function start(host: Page, length = 'Kurz', before?: (page: Page, what: string) => Promise<void>, limit = ''): Promise<void> {
  await host.getByRole('button', { name: 'Schätz mal' }).tap();
  await expect(host.getByRole('heading')).toHaveText('Schätz mal');
  if (before) await before(host, 'ready');
  await change(host, 'Fragen', length, () => before?.(host, 'length') ?? Promise.resolve());
  if (limit || before) await change(host, 'Zeit', limit || 'So viel', () => before?.(host, 'limit') ?? Promise.resolve());
  await host.getByRole('button', { name: 'Los geht' }).tap();
}

/** What people answer with: whichever of these is on the phone */
const INPUTS = '.ask, .seconds, form.word';
export const asked = (page: Page): Promise<void> => page.locator(INPUTS).first().waitFor();

/** Answers whatever is asked, and sends it. sent: false leaves it there without sending, where that is possible. */
export async function answer(page: Page, number = '450', sent = true): Promise<void> {
  await asked(page);
  const send = page.locator('.send'), there = async (selector: string) => (await page.locator(selector).count()) > 0;
  const input = async (): Promise<void> => {
    if (await there('.seconds')) {
      const button = page.locator('.seconds button');
      await button.tap();
      await page.waitForTimeout(900);
      await button.tap();
      return;
    }
    if (await there('.choices')) { await page.locator('.choices button').nth(Number(number) % 3).tap(); return; }
    if (await there('form.word')) await page.locator('form.word input').fill({ 300: 'Gold im Mund', 888888: 'Donaudampfschifffahrtsgesellschaftskapitänsmütze und noch viel mehr Kuchen dazu' }[number] ?? 'ganz viel Kuchen');
    else if (await there('.draw-paper')) {
      const box = (await page.locator('.draw-paper').boundingBox())!, at = (x: number, y: number) => [box.x + box.width * x, box.y + box.height * y] as const;
      await page.mouse.move(...at(0.2, 0.2));
      await page.mouse.down();
      for (const [x, y] of [[0.8, 0.25], [0.7, 0.8], [0.25, 0.7], [0.2, 0.2]] as const) await page.mouse.move(...at(x, y), { steps: 4 });
      await page.mouse.up();
    } else if (await there('.map-input')) await page.locator('.map-input').tap({ position: { x: 215, y: 150 } });
    else {
      const typed = (await there('text=Tippe ein Jahr')) ? '1975' : (await there('text=Tippe ein Alter')) ? '64' : number;
      for (const d of typed) await page.locator('.keypad').getByRole('button', { name: d, exact: true }).tap();
    }
    await expect(send).toBeEnabled();
    if (sent) await send.tap();
  };
  await input();
  if (!sent) return;
  await expect(page.getByRole('heading', { name: 'Abgeschickt' })).toBeVisible();
}

/** Nothing cut off, nothing to scroll, everything to tap is large enough */
export async function measure(page: Page, what: string): Promise<void> {
  const wrong = await page.evaluate(() => {
    const out: string[] = [], w = innerWidth, h = innerHeight;
    const root = document.scrollingElement!;
    if (root.scrollWidth > w || root.scrollHeight > h) out.push(`scrolls: ${root.scrollWidth}x${root.scrollHeight}`);
    document.querySelectorAll<HTMLElement>('.phone h1, .phone .time, .phone button span, .phone p, .phone label, .phone output, .phone button, .phone input, .phone svg.cushion, .ask-map').forEach((e) => {
      const r = e.getBoundingClientRect(), name = `${e.tagName}.${e.className} "${(e.textContent ?? '').slice(0, 30)}"`;
      if (!r.width) return;
      if (r.left < -0.5 || r.top < -0.5 || r.right > w + 0.5 || r.bottom > h + 0.5) out.push(`cut off: ${name} ${Math.round(r.top)}-${Math.round(r.bottom)}`);
      if (/BUTTON|INPUT/.test(e.tagName) && r.height < 63.5) out.push(`too low: ${name} ${r.height}`);
      if (e.tagName !== 'INPUT' && !(e instanceof SVGElement) && e.scrollWidth > e.clientWidth + 1 && e.clientWidth) out.push(`too wide: ${name}`);
      if (e.textContent && !(e instanceof SVGElement) && parseFloat(getComputedStyle(e).fontSize) < 20) out.push(`small text: ${name}`);
    });
    const parts = Array.from(document.querySelectorAll('.phone > .time, .ready > *, .ready-choices > *, .ready-options > *, .several-all > *, .message-words > *, .ask > *, .ask-top > *, .choices > *, .phone > .button, .form > *, .word > *, .seconds > *')).map((e) => ({ e, r: e.getBoundingClientRect() }));
    parts.forEach((a, i) => parts.slice(i + 1).forEach((b) => {
      if (a.e.contains(b.e) || b.e.contains(a.e)) return;
      if (Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 1 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 1) out.push(`overlap: ${a.e.className || a.e.tagName} and ${b.e.className || b.e.tagName}`);
    }));
    return out;
  });
  expect(wrong, what).toEqual([]);
}
