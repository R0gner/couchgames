/** Whoever has only one device gets everything on one page: a phone or a laptop far away, in a group with others in front of a TV, or alone (#33) */
import { expect, test, type Browser, type Page } from '@playwright/test';
import { first } from '../../games/bluff/questions/first';
import { second } from '../../games/bluff/questions/second';
import { bots, change, choose, inGame, inside, join, listen, newTv, phoneContext, problems, shot, wrong, type View } from './helpers';

const card = '.bluff-answer', invent = '.bluff-write input';

/** A phone that types the code, and does not see the screen of the others */
async function away(browser: Browser, code: string, name: string): Promise<Page> {
  const page = listen(await (await phoneContext(browser)).newPage());
  await page.goto('/');
  await page.locator('#code').fill(code);
  await page.getByRole('button', { name: 'Weiter' }).tap();
  await expect(page.getByRole('heading', { name: 'Siehst du den Bildschirm der anderen?' })).toBeVisible();
  expect(await wrong(page)).toEqual([]);
  await shot(page, 'own-near');
  await page.getByRole('button', { name: 'Nein, ich bin woanders' }).tap();
  await page.locator('#name').fill(name);
  await page.getByRole('button', { name: 'Mitspielen' }).tap();
  await page.locator('.figures .mine').tap();
  return page;
}
/** What the start page has besides is not of this test */
const ofFar = async (page: Page): Promise<string[]> => (await wrong(page)).filter((w) => !/English|Ganzer|photo-note|BUTTON.corner-link[^-]*19\.2|small target: BUTTON.corner/.test(w));
/** A laptop, with nothing else */
async function laptop(browser: Browser, code: string, name: string): Promise<Page> {
  const page = listen(await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage());
  await page.goto('/');
  await page.getByRole('button', { name: 'Ich bin woanders' }).click();
  await page.locator('#far').fill(code);
  await page.keyboard.press('Enter');
  expect(await ofFar(page)).toEqual([]);
  await shot(page, 'own-with');
  await page.getByRole('button', { name: 'Nur mit diesem Computer' }).click();
  await page.locator('#name').fill(name);
  expect(await ofFar(page)).toEqual([]);
  await shot(page, 'own-name');
  await page.keyboard.press('Enter');
  await expect(page.locator('.lb-seat', { hasText: name })).toBeVisible();
  return page;
}
/** A phone that begins a round, without any TV */
async function without(browser: Browser, name: string, width = 360, height = 560): Promise<{ page: Page; code: string }> {
  const page = listen(await (await phoneContext(browser, width, height)).newPage());
  await page.goto('/');
  await page.getByRole('button', { name: 'Neue Runde ohne Fernseher' }).tap();
  await page.locator('#name').fill(name);
  await page.getByRole('button', { name: 'Los geht' }).tap();
  await page.locator('.figures .mine').tap();
  await expect(page.getByRole('button', { name: 'Einladen' })).toBeVisible();
  return { page, code: /#([A-Z]{4})$/.exec(page.url())![1]! };
}
async function begin(host: View): Promise<void> {
  await change(host, 'Runden', /5 Runden/);
  await host.getByRole('button', { name: 'Los geht' }).tap();
}
const good = async (page: View, what: string): Promise<void> => {
  // The strip of the engine is as high as it has always been
  expect((await wrong(page)).filter((w) => !w.includes('rounds-bar')), what).toEqual([]);
  // Everything on a card can be read to its end
  expect(await page.locator(`${card}, .bluff-own main`).evaluateAll((all) => all.filter((e) => e.scrollHeight > e.clientHeight + 1).map((e) => e.textContent)), what).toEqual([]);
};

test('two at the TV, one with a laptop and one with a phone far away', async ({ browser }) => {
  const { tv, code } = await newTv(browser), max = await join(browser, code, 'Max'), cem = await laptop(browser, code, 'Cem'), dora = await away(browser, code, 'Dora');
  await expect(tv.locator('.lb-room')).toHaveCount(3);
  await shot(tv, 'own-rooms');
  expect(await wrong(tv)).toEqual([]);
  await choose(max, 'Wer flunkert');
  await inGame(tv, max, cem, dora);
  await begin(inside(max));
  await expect(inside(cem).getByText('Du erfindest etwas Falsches')).toBeVisible();
  await inside(max).getByRole('button', { name: 'Verstanden' }).tap();
  // The TV shows the picture, the phone next to it looks as always
  await expect(inside(tv).locator('.bluff-write-tv')).toBeVisible();
  await expect(inside(max).locator('.bluff-own')).toHaveCount(0);
  await expect(inside(dora).locator('.bluff-inventing')).toBeVisible();
  // At a computer everybody can type at once
  await expect(inside(cem).locator(invent)).toBeFocused();
  await cem.waitForTimeout(400);
  await shot(cem, 'own-laptop-write'); await shot(dora, 'own-phone-write');
  await cem.keyboard.type('drei nasse Hüte');
  await cem.keyboard.press('Enter');
  await expect(inside(cem).getByRole('heading', { name: 'Drei nasse Hüte' })).toBeVisible();
  await good(inside(cem), 'sent, laptop');
  await shot(cem, 'own-laptop-sent');
  await expect(inside(dora).locator('[data-player=Cem].done')).toBeVisible();
  await inside(dora).locator(invent).fill('Omas Gebiss');
  await inside(dora).getByRole('button', { name: 'Fertig' }).tap();
  await inside(max).getByRole('button', { name: 'Mir fällt nichts ein' }).tap();
  // Their own one is there as well, but cannot be tapped
  await expect(inside(dora).locator(card)).toHaveCount(4);
  await expect(inside(dora).locator(card, { hasText: 'Omas Gebiss' })).toBeDisabled();
  await expect(inside(dora).locator(card, { hasText: 'Omas Gebiss' })).toContainText('Deins');
  await inside(dora).locator(card, { hasText: 'Drei nasse Hüte' }).tap();
  await expect(inside(dora).locator('.bluff-answer.chosen')).toHaveText('Drei nasse Hüte');
  await expect(inside(dora).getByText('Wir warten noch auf Max und Cem')).toBeVisible();
  await good(inside(dora), 'chosen, phone'); await good(inside(cem), 'choose, laptop');
  await shot(dora, 'own-phone-chosen'); await shot(cem, 'own-laptop-choose');
  // Arrows and Enter
  await cem.keyboard.press('ArrowRight');
  await cem.keyboard.press('Enter');
  await expect(inside(cem).locator('.bluff-answer.chosen')).toHaveCount(1);
  await inside(max).locator('.bluff-options button').first().tap();
  await expect(inside(cem).locator('.bluff-answer', { hasText: 'Drei nasse Hüte' })).toContainText('Deins');
  await expect(inside(cem).locator('.bluff-says')).toContainText('Geflunkert!');
  await expect(inside(dora).locator('.bluff-result')).toBeVisible({ timeout: 25_000 });
  await expect(inside(dora).getByText('Du bist auf Cem hereingefallen.')).toBeVisible();
  await expect(inside(cem).getByText('auf dich hereingefallen!')).toBeVisible();
  await good(inside(dora), 'result, phone'); await good(inside(cem), 'result, laptop');
  await shot(dora, 'own-phone-result'); await shot(cem, 'own-laptop-result');
  // Whoever has a laptop for themselves goes alone, and can come in again
  await cem.goBack();
  await cem.getByRole('button', { name: 'Andere Spiele' }).click();
  await expect(cem.getByText('Die anderen spielen gerade Wer flunkert?.')).toBeVisible();
  await expect(inside(tv).locator('[data-player]')).toHaveCount(2);
  await cem.getByRole('button', { name: 'Mitspielen' }).click();
  await inGame(cem);
  await expect(inside(tv).locator('[data-player]')).toHaveCount(3);
  await cem.reload();
  await inGame(cem);
  await expect(inside(cem).locator('.bluff-own')).toBeVisible();
  expect(problems).toEqual([]);
});

test('a phone alone, and a laptop alone', async ({ browser }) => {
  const { page } = await without(browser, 'Ute'), pc = listen(await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage());
  // Without a screen for all nobody is asked whether they see it
  await page.getByRole('button', { name: 'Einladen' }).tap();
  await page.getByRole('button', { name: 'Über mich' }).tap();
  await expect(page.getByRole('button', { name: 'Ich bin woanders' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Zurück' }).tap();
  await page.locator('.lb-tile', { hasText: 'Wer flunkert' }).tap();
  await expect(page.getByText('Jeder am eigenen Gerät')).toBeVisible();
  expect(await wrong(page)).toEqual([]);
  await page.getByRole('button', { name: 'Los geht' }).tap();
  await inGame(page);
  const ute = inside(page);
  await begin(ute);
  await ute.getByRole('button', { name: 'Verstanden' }).tap();
  await ute.getByRole('button', { name: 'Mir fällt nichts ein' }).tap();
  await ute.locator(`${card}:enabled`).first().tap();
  await expect(ute.locator('.bluff-result')).toBeVisible({ timeout: 20_000 });
  await good(ute, 'alone');
  await pc.goto('/');
  await pc.getByRole('button', { name: 'Neue Runde' }).click();
  await pc.locator('.lb-code').waitFor();
  await pc.keyboard.press('Enter');
  await expect(pc.locator('.lb-seat.choosing')).toHaveCount(1);
  await pc.keyboard.press('Enter');
  await expect(pc.locator('.lb-seat.choosing')).toHaveCount(0);
  await pc.locator('.lb-box', { hasText: 'Wer flunkert' }).click();
  await expect(pc.locator('.lb-panel')).toHaveAttribute('data-open', 'bluff');
  await expect(pc.locator('.lb-mode')).toContainText('Jeder am eigenen Gerät');
  await pc.keyboard.press('Enter');
  await inGame(pc);
  await inside(pc).getByRole('button', { name: 'Los geht' }).click();
  await inside(pc).getByRole('button', { name: 'Verstanden' }).click();
  await expect(inside(pc).locator(invent)).toBeFocused();
  expect(problems).toEqual([]);
});

test('near or away can be changed, and a link can say it', async ({ browser }) => {
  const { tv, code } = await newTv(browser), max = await join(browser, code, 'Max'), page = listen(await (await phoneContext(browser)).newPage());
  await page.goto(`/#${code}.away`);
  await page.locator('#name').fill('Dora');
  await page.getByRole('button', { name: 'Mitspielen' }).tap();
  await page.locator('.figures .mine').tap();
  await expect(tv.locator('.lb-room')).toHaveCount(2);
  await page.getByRole('button', { name: 'Über mich' }).tap();
  expect(await wrong(page)).toEqual([]);
  await shot(page, 'own-myself');
  await page.getByRole('button', { name: 'Ich sehe den Bildschirm' }).tap();
  await expect(tv.locator('.lb-room')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Ich bin woanders' })).toBeVisible();
  await max.close();
});

/** What the test of eight people shows is always the same: the longest there is of everything, whichever questions were drawn. */
const QUESTIONS = [...first, ...second], longest = (of: (q: (typeof QUESTIONS)[number]) => string): string => QUESTIONS.map(of).sort((a, b) => b.length - a.length || (a < b ? -1 : 1))[0]!;
const LONG = { text: longest((q) => q.text), truth: longest((q) => q.truth), fact: longest((q) => q.fact) };
/** Eight of 40 letters that nobody takes for the same one. Some begin with the widest letters. */
const TYPED = ['Wwww', 'Mmmm', 'Gggg', 'Oooo', 'Qqqq', 'Dddd', 'Hhhh', 'Bbbb'].map((c) => `${c}Siebenundneunzig zerquetschte Zwetschgen`.slice(0, 40));
interface Views { editing?: boolean; stage?: string | null; now?: number | null; n: number; text?: string; fact?: string; phase: string; mine?: string | null; left: number | null; skip?: boolean; waiting: string[]; options: { id: number; text: string }[]; result?: { truth: string } | null }
/** Between the server and the page: long words instead of those of the question, the answers in the same order, a time that runs, and the button of the host.
 * From hold() on the page gets one picture after the other, whenever step() asks for it: some are there for a moment only, and each has to be looked at. */
async function longWords(page: Page): Promise<{ hold(): void; step(): Promise<string>; free(): void }> {
  const kept: { key: string; stage: string; send(): void }[] = [];
  let held = false, shown = '';
  const texts = new Map<string, string>();
  const change = (v: Views): void => {
    const q = QUESTIONS.find((x) => x.text === v.text);
    if (q) { texts.clear(); texts.set(q.truth.toLowerCase(), LONG.truth); v.text = LONG.text; }
    const other = (t: string): string => texts.get(t.toLowerCase()) ?? t;
    if (v.fact) v.fact = LONG.fact;
    if (v.mine) v.mine = other(v.mine);
    if (v.result) v.result.truth = LONG.truth;
    v.options = v.options.map((o) => ({ ...o, text: other(o.text) })).sort((a, b) => (a.text < b.text ? 1 : -1));
    if (v.phase === 'write' || v.phase === 'choose') { v.left = 45; if (v.mine && v.waiting.length && !v.editing) v.skip = true; }
  };
  await page.routeWebSocket(/\/ws\?rounds/, (ws) => {
    const server = ws.connectToServer();
    server.onMessage((data) => {
      const m = JSON.parse(String(data)) as { t: string; session: { game: string | null }; screen: Views | null; phones: Record<string, Views | null> };
      if (m.t !== 'state' || !m.session.game || !m.screen) { ws.send(data); return; }
      [m.screen, ...Object.values(m.phones)].forEach((v) => { if (v) change(v); });
      const { phase, stage, now, n } = m.screen, key = `${phase} ${stage} ${now} ${n}`, send = (): void => { shown = key; ws.send(JSON.stringify(m)); };
      if (held) kept.push({ key, stage: stage ?? '', send }); else send();
    });
  });
  return {
    hold: () => { held = true; },
    step: async () => {
      await expect.poll(() => kept.some((k) => k.key !== shown), { timeout: 15_000 }).toBe(true);
      while (kept[0]!.key === shown) kept.shift();
      const { stage, send } = kept.shift()!;
      send();
      return stage;
    },
    free: () => { held = false; kept.splice(0).forEach((k) => k.send()); },
  };
}
/** What each of the seven others chooses, and then whoever holds the page: a number of TYPED, or T for the truth. rest: so many nobody has believed. */
const T = -1, ROUNDS = [
  { rest: 5, chosen: [7, 7, 7, 7, 0, 0, T], me: 1 }, { rest: 4, chosen: [7, 7, 7, 0, 0, 1, T], me: 2 }, { rest: 7, chosen: [7, 7, 7, 7, 7, 7, 7], me: T },
  { rest: 8, chosen: [T, T, T, T, T, T, T], me: T }, { rest: 3, chosen: [7, 7, 7, 0, 1, 2, T], me: 3 },
] as const;

for (const [width, height, name] of [[360, 560, 'upright'], [640, 320, 'lying'], [1280, 720, 'laptop'], [412, 850, 'tall']] as const) {
  test(`eight people with the longest names and answers, ${name}`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000);
    const { page, code } = await without(browser, 'Maximiliane1', ...(name === 'laptop' ? [360, 560] as const : [width, height] as const));
    const others = bots(7, code, baseURL!);
    const feed = await longWords(page);
    await expect(page.locator('.lb-crew svg.figure, .lb-crew .figure')).toHaveCount(8);
    if (name === 'laptop') await page.setViewportSize({ width, height });
    await page.locator('.lb-tile', { hasText: 'Wer flunkert' }).tap();
    await page.getByRole('button', { name: 'Los geht' }).tap();
    await inGame(page);
    const me = inside(page), look = async (what: string) => { await page.waitForTimeout(450); await shot(page, `own-8-${name}-${what}`); await good(me, what); };
    await begin(me);
    await me.locator('.bluff-rules').waitFor();
    await look('0-rules');
    await me.getByRole('button', { name: 'Verstanden' }).tap();
    for (const [at, { rest, chosen, me: mine }] of ROUNDS.entries()) {
      const round = at + 1;
      await me.locator(invent).waitFor();
      if (round === 1) await look('1-write');
      const lie = (from: number, to: number): void => others.slice(from, to).forEach((b, i) => b.move({ t: 'lie', text: TYPED[from + i] }));
      lie(0, 3);
      // Lying there is only room for what is typed
      if (round === 1 && name !== 'lying') await expect(me.locator('.bluff-faces .done')).toHaveCount(3);
      await me.locator(invent).fill(TYPED[7]!);
      await me.getByRole('button', { name: 'Fertig' }).tap();
      await me.getByRole('button', { name: 'Ändern' }).waitFor();
      if (round === 1) await look('2-sent');
      lie(3, 7);
      await expect(me.locator(card)).toHaveCount(9);
      await expect(me.locator('h1')).toHaveText(LONG.text.replace('...', ''));
      if (round === 1) await look('3-choose');
      await expect.poll(() => others.every((b) => b.view?.phase === 'choose')).toBe(true);
      await me.locator(card, { hasText: mine === T ? LONG.truth : TYPED[mine]! }).tap();
      await expect(me.locator('.bluff-answer.chosen')).toHaveCount(1);
      if (round === 1) {
        await look('3-chosen');
        await me.getByRole('button', { name: /^Ohne/ }).tap();
        await look('3-sure');
        await me.getByRole('button', { name: 'Nein' }).tap();
      }
      feed.hold();
      others.forEach((b, i) => {
        const options = b.view!.options as { id: number; text: string }[], to = chosen[i]!;
        // Whatever nobody has typed is the truth
        b.move({ t: 'choose', id: options.find((o) => (to === T ? !TYPED.includes(o.text) : o.text === TYPED[to]))!.id });
      });
      for (let n = 1, stage = await feed.step(); stage !== 'points'; n++, stage = await feed.step()) {
        await look(`4-solve-${round}-${n}-${stage}`);
        if (stage === 'rest') await expect(me.locator('.bluff-answer.lie').filter({ hasNot: page.locator('i') }), 'that nobody has believed').toHaveCount(rest);
      }
      await me.locator('.bluff-result').waitFor();
      await look(`5-result-${round}`);
      await me.locator('.bluff-next').tap();
      feed.free();
    }
    await me.locator('.bluff-place').first().waitFor();
    await page.waitForTimeout(1300);
    await look('6-end');
    others.forEach((b) => b.close());
    expect(problems).toEqual([]);
  });
}

test('the link for somebody far away: shared by a phone, copied on a TV, and opened on a laptop and on a phone', async ({ browser }) => {
  const tvContext = await browser.newContext({ viewport: { width: 1280, height: 720 }, permissions: ['clipboard-read', 'clipboard-write'] }), tv = listen(await tvContext.newPage());
  await tv.goto('/');
  await tv.getByRole('button', { name: 'Neue Runde' }).click();
  const code = (await tv.locator('.lb-code').first().textContent())!, link = `${new URL(tv.url()).origin}/#${code}.away`;
  // Nobody is there yet
  await tv.locator('.lb-more').first().click();
  await tv.getByRole('button', { name: 'Link an jemand weit weg schicken' }).click();
  await expect(tv.getByRole('button', { name: 'Link ist kopiert' })).toBeVisible();
  expect(await tv.evaluate(() => navigator.clipboard.readText())).toBe(`Du bist zu Couchgames eingeladen. Öffne den Link und spiel mit:\n${link}`);
  expect(await wrong(tv)).toEqual([]);
  await shot(tv, 'link-tv');

  for (const [name, width, height] of [['Ada', 360, 560], ['Ben', 640, 320]] as const) {
    const phone = await join(browser, code, name, width, height);
    await phone.evaluate(() => { const w = window as unknown as { shared: unknown[] }; w.shared = []; Object.defineProperty(navigator, 'share', { configurable: true, value: async (what: unknown) => { w.shared.push(what); } }); });
    if (name === 'Ada') { await phone.getByRole('button', { name: 'Einladen' }).tap(); await expect(phone.locator('.lb-invite')).toBeVisible(); }
    expect(await wrong(phone)).toEqual([]);
    await shot(phone, `link-${name}`);
    await phone.getByRole('button', { name: /^Link .*schicken$/ }).tap();
    await expect.poll(() => phone.evaluate(() => (window as unknown as { shared: unknown[] }).shared)).toEqual([{ text: `${name} lädt dich zu Couchgames ein. Öffne den Link und spiel mit:`, url: link }]);
    // Without it, and without a clipboard, the code is left
    await phone.evaluate(() => { Object.defineProperty(navigator, 'share', { value: undefined }); Object.defineProperty(navigator, 'clipboard', { value: undefined }); document.execCommand = () => false; });
    await phone.getByRole('button', { name: /^Link .*schicken$/ }).tap();
    await expect(phone.getByRole('button', { name: `Sag den Code: ${code}` })).toBeVisible();
    expect(await wrong(phone)).toEqual([]);
  }

  const laptop = listen(await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage());
  await laptop.goto(link);
  await laptop.getByRole('button', { name: 'Nur mit diesem Computer' }).click();
  await laptop.locator('#name').fill('Cem');
  await laptop.keyboard.press('Enter');
  await expect(tv.locator('.lb-seat', { hasText: 'Cem' })).toBeVisible();
  const phone = listen(await (await phoneContext(browser, 360, 560)).newPage());
  await phone.goto(link);
  await phone.locator('#name').fill('Dora');
  await phone.getByRole('button', { name: 'Mitspielen' }).tap();
  await expect(tv.locator('.lb-seat', { hasText: 'Dora' })).toBeVisible();
  expect(problems).toEqual([]);
});
