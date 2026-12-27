import { expect, test } from '@playwright/test';
import WebSocket from 'ws';
import { COLORS } from '../../frame/colors';
import type { LobbyView } from '../../frame/protocol';
import { change, enter, join, measure, newTv, problems, shot, type View } from './helpers';

const invent = '.bluff-write input', card = '.bluff-options button';

/** In the menu of the game: the host starts it with so many rounds and this time limit */
async function begin(host: View, length: RegExp, limit = /So viel jeder braucht/): Promise<void> {
  await change(host, 'Runden', length);
  await change(host, 'Zeit', limit);
  await host.getByRole('button', { name: 'Los geht' }).tap();
  await host.getByRole('button', { name: 'Verstanden' }).waitFor();
}
async function write(page: View, lie: string): Promise<void> {
  await page.locator(invent).fill(lie);
  await page.getByRole('button', { name: 'Fertig' }).tap();
}

interface Bot { view: null | { phase: string; options: { id: number }[] }; move(m: unknown): void; close(): void }
/** People without a browser: they sit in the lobby, and go into the game with the others */
function bots(count: number, code: string, address: string): Bot[] {
  return Array.from({ length: count }, (_, i) => {
    const url = `${address.replace('http', 'ws')}/ws`, lobby = new WebSocket(url);
    let game: WebSocket | null = null, you = '';
    const bot: Bot = { view: null, move: (move) => game!.send(JSON.stringify({ t: 'move', person: you, move })), close: () => { lobby.close(); game?.close(); } };
    const goIn = ({ players, visit }: LobbyView): void => {
      const { id, mode, revision, host, people, seats, shared } = visit!, ws = game = new WebSocket(`${url}?rounds`);
      const group = { revision, host, people: players.filter((p) => people.includes(p.id)).map((p) => ({ id: p.id, name: p.name, color: COLORS[p.color], figure: p.look, picture: 'data:image/none', here: true })) };
      ws.on('open', () => ws.send(JSON.stringify({ t: 'enter', build: 'e2e', game: visit!.game, start: { t: 'start', visit: id, enter: 'menu', mode, role: 'phone', group, seats, language: 'de', shared } })));
      ws.on('message', (data) => { const m = JSON.parse(String(data)) as { t: string; phones: Record<string, Bot['view']> }; if (m.t === 'state') bot.view = m.phones[you] ?? null; });
    };
    lobby.on('open', () => lobby.send(JSON.stringify({ t: 'join', code, name: `Anneliese ${i}W`, build: 'e2e' })));
    lobby.on('message', (data) => {
      const m = JSON.parse(String(data)) as { t: string; session: LobbyView };
      if (m.t !== 'state') return;
      you = m.session.you!;
      if (m.session.visit && !game) goIn(m.session);
    });
    return bot;
  });
}

/** All answers can be read to the end */
async function measureCards(page: View, what: string): Promise<void> {
  expect(await page.locator(card).evaluateAll((all) => all.filter((e) => e.scrollHeight > e.clientHeight + 1).map((e) => e.textContent)), what).toEqual([]);
}

/** Everything on the TV is in the picture, nothing is cut off, and nothing lies on something else */
async function measureTv(tv: View, what: string): Promise<void> {
  const wrong = await tv.evaluate(() => {
    const out: string[] = [], least = innerHeight * 0.0295, all = (s: string) => Array.from(document.querySelectorAll<HTMLElement>(s));
    if (document.scrollingElement!.scrollHeight > innerHeight || document.scrollingElement!.scrollWidth > innerWidth) out.push('scrolls');
    for (const e of all('.bluff header h1, .bluff-card, .bluff-card p, .bluff-below, .bluff-seat, .bluff-tag, .bluff-rank, .bluff-intro li')) {
      const r = e.getBoundingClientRect(), name = `${e.className || e.tagName} "${(e.textContent ?? '').slice(0, 30)}"`;
      if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push(`outside: ${name}`);
      if (e.scrollHeight > e.clientHeight + innerHeight * 0.006 && !e.matches('.bluff-tag, h1')) out.push(`cut off: ${name} ${e.scrollHeight} > ${e.clientHeight}`);
      if (e.textContent && parseFloat(getComputedStyle(e).fontSize) < least) out.push(`small: ${name}`);
    }
    const parts = all('.bluff header h1, .bluff-card:not(.now), .bluff-below, .bluff-seat').map((e) => ({ e, r: e.getBoundingClientRect() }));
    parts.forEach((a, i) => parts.slice(i + 1).forEach((b) => {
      if (Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 2 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 2) out.push(`overlap: ${a.e.className || a.e.tagName} and ${b.e.className || b.e.tagName}`);
    }));
    return out;
  });
  expect(wrong, what).toEqual([]);
}

test('a TV and three phones play a whole game', async ({ browser }) => {
  const { tv: screen, code } = await newTv(browser), phones = [await join(browser, code, 'Max'), await join(browser, code, 'Papa'), await join(browser, code, 'Ute')] as const;
  const [tv, max, papa, ute] = await enter('Wer flunkert', phones[0], screen, ...phones);
  await shot(max, 'bluff-0-menu');
  await begin(max, /5 Runden/);
  await shot(tv, 'bluff-1-intro');
  await max.getByRole('button', { name: 'Verstanden' }).tap();
  const all = [max, papa, ute];
  for (let n = 1; n <= 5; n++) {
    await expect(tv.locator('.bluff-count')).toHaveText(`Runde ${n} von 5`);
    await write(max, 'ein alter Hut');
    await expect(max.getByRole('heading', { name: 'Deine Flunkerei' })).toBeVisible();
    await expect(tv.locator('[data-player=Max]')).toHaveClass(/done/);
    if (n === 1) {
      // It can be changed until everybody is done
      await max.getByRole('button', { name: 'Ändern' }).tap();
      await expect(max.locator(invent)).toHaveValue('Ein alter Hut');
      await write(max, 'drei nasse Hüte');
      await expect(max.getByText('Drei nasse Hüte')).toBeVisible();
      // A phone that loads again is in the same place
      await papa.reload();
      await papa.locator(invent).waitFor();
      await tv.waitForTimeout(700);
      await shot(tv, 'bluff-2-write');
      await shot(papa, 'bluff-2-write-phone');
    }
    await write(papa, 'Omas Gebiss');
    await ute.getByRole('button', { name: 'Mir fällt nichts ein' }).tap();
    await expect(tv.locator('.bluff-card')).toHaveCount(4);
    for (const p of all) await expect(p.locator(card)).toHaveCount(3);
    await expect(papa.locator(card, { hasText: 'Omas Gebiss' })).toHaveCount(0);
    await ute.locator(card, { hasText: 'Omas Gebiss' }).tap();
    await expect(ute.getByRole('heading', { name: 'Du glaubst' })).toBeVisible();
    await papa.locator(card).nth(n % 3).tap();
    await max.locator(card).nth((n + 1) % 3).tap();
    await expect(tv.locator('.stage-who')).toBeVisible();
    await expect(max.getByRole('heading')).toHaveText('Schau jetzt auf den Fernseher');
    if (n === 1) { await expect(tv.locator('.stage-liar')).toBeVisible(); await shot(tv, 'bluff-4-liar'); }
    await expect(tv.locator('.bluff-card.truth')).toHaveCount(1, { timeout: 15_000 });
    await expect(papa.getByText('Ute ist auf dich hereingefallen!').or(papa.getByText('Max und Ute sind auf dich hereingefallen!'))).toBeVisible();
    await expect(ute.getByText('Du bist auf Papa hereingefallen.')).toBeVisible();
    if (n === 1) { await shot(tv, 'bluff-5-points'); await shot(papa, 'bluff-5-points-phone'); }
    await max.getByRole('button', { name: n < 5 ? 'Nächste Runde' : 'Zum Ergebnis' }).tap({ timeout: 2500 }).catch(() => undefined);
  }
  await expect(tv.locator('.bluff-rank')).toHaveCount(3);
  await expect(ute.getByText('Max entscheidet')).toBeVisible();
  await tv.waitForTimeout(4500);
  await shot(tv, 'bluff-6-end');
  await max.getByRole('button', { name: 'Einstellungen' }).tap();
  await expect(tv.locator('.couch-seat')).toHaveCount(3);
  expect(problems).toEqual([]);
});

test('every screen fits with eight people, their longest names and the longest answers', async ({ browser, baseURL }) => {
  const { tv: screen, code } = await newTv(browser), phones = [await join(browser, code, 'Maximiliane1'), await join(browser, code, 'Wolfgangus12', 640, 360)] as const;
  const LONG = 'Siebenundneunzig karierte Regenschirme xx', texts = 'abcdefgh'.split('').map((c) => `${c.repeat(4)}${LONG}`.slice(0, 40));
  const others = bots(6, code, baseURL!);
  const move = (i: number, m: unknown) => others[i]!.move(m);
  await expect(screen.locator('.lb-seat')).toHaveCount(8);
  const [tv, host, flat] = await enter('Wer flunkert', phones[0], screen, ...phones);
  await expect(tv.locator('.couch-seat')).toHaveCount(8);
  await measure(host, 'menu');
  await begin(host, /5 Runden/);
  await measure(host, 'intro');
  await tv.waitForTimeout(1500);
  await measureTv(tv, 'intro');
  await host.getByRole('button', { name: 'Verstanden' }).tap();
  const both = async (check: string) => { await measure(host, `${check} 360x560`); await measure(flat, `${check} 640x360`); };
  const sizes = [[1920, 1080], [3840, 2160], [1280, 720]] as const;
  const everySize = async (check: string) => {
    for (const [width, height] of sizes) { await tv.setViewportSize({ width, height }); await tv.waitForTimeout(150); await measureTv(tv, `${check} ${width}x${height}`); }
  };
  await host.locator(invent).waitFor();
  await flat.locator(invent).waitFor();
  await tv.waitForTimeout(900);
  await both('write');
  await everySize('write');
  // As much as the keyboard leaves
  for (const [page, height, name] of [[host, 300, 'high'], [flat, 170, 'flat']] as const) {
    const before = page.viewportSize()!;
    await page.setViewportSize({ width: before.width, height });
    await page.waitForTimeout(150);
    await measure(page, `write with the keyboard, ${name}`);
    await expect(page.getByRole('button', { name: 'Fertig' })).toBeInViewport({ ratio: 1 });
    await shot(page, `bluff-keyboard-${name}`);
    await page.setViewportSize(before);
  }
  others.forEach((_, i) => move(i, { t: 'lie', text: texts[i] }));
  await write(host, texts[6]!);
  await write(flat, texts[7]!);
  await expect(host.getByRole('heading', { name: 'Deine Flunkerei' })).toBeVisible();
  await both('sent');
  await expect(tv.locator('.bluff-card')).toHaveCount(9);
  await expect(host.locator(card)).toHaveCount(8);
  await expect(flat.locator(card)).toHaveCount(8);
  await tv.waitForTimeout(900);
  await both('choose');
  for (const p of [host, flat]) await measureCards(p, 'choose');
  await shot(host, 'bluff-choose-high');
  await shot(flat, 'bluff-choose-flat');
  await everySize('choose');
  await shot(tv, 'bluff-3-choose-8');
  others.forEach((o, i) => move(i, { t: 'choose', id: o.view!.options[(i * 3) % 8]!.id }));
  await host.locator(card).nth(5).tap();
  await flat.locator(card).nth(2).tap();
  await expect(tv.locator('.stage-liar')).toBeVisible();
  await measureTv(tv, 'whose it was');
  await expect(tv.locator('.stage-points')).toBeVisible({ timeout: 30_000 });
  await tv.waitForTimeout(700);
  await measureTv(tv, 'points');
  await shot(tv, 'bluff-5-points-8');
  await both('points');
  await shot(host, 'bluff-5-points-high');
  // To the end without anybody doing much
  for (let n = 2; n <= 5; n++) {
    await host.getByRole('button', { name: 'Nächste Runde' }).tap({ timeout: 2500 }).catch(() => undefined);
    await expect(tv.locator('.bluff-count')).toHaveText(`Runde ${n} von 5`);
    others.forEach((_, i) => move(i, { t: 'noIdea' }));
    for (const p of [host, flat]) await p.getByRole('button', { name: 'Mir fällt nichts ein' }).tap();
    await expect.poll(() => others.every((o) => o.view?.phase === 'choose')).toBe(true);
    others.forEach((o, i) => move(i, { t: 'choose', id: o.view!.options[i % 3]!.id }));
    for (const p of [host, flat]) await p.locator(card).first().tap();
    await expect(tv.locator('.stage-points')).toBeVisible({ timeout: 30_000 });
  }
  await expect(tv.locator('.bluff-rank')).toHaveCount(8, { timeout: 15_000 });
  await tv.waitForTimeout(3000);
  await tv.addStyleTag({ content: '*, *::before { animation-delay: 0s !important; animation-duration: .01s !important; }' });
  await tv.waitForTimeout(300);
  await everySize('end');
  await both('end');
  await shot(tv, 'bluff-6-end-8');
  others.forEach((o) => o.close());
  expect(problems).toEqual([]);
});

test('with a time limit everybody sees it, and what is typed by then counts', async ({ browser, baseURL }) => {
  const { tv: screen, code } = await newTv(browser), phones = [await join(browser, code, 'Maximiliane1'), await join(browser, code, 'Wolfgangus12', 640, 360)] as const, others = bots(6, code, baseURL!);
  await expect(screen.locator('.lb-seat')).toHaveCount(8);
  const [tv, host, flat] = await enter('Wer flunkert', phones[0], screen, ...phones);
  await begin(host, /5 Runden/, /60 Sekunden/);
  await host.getByRole('button', { name: 'Verstanden' }).tap();
  for (const p of [host, flat]) { await p.locator(invent).waitFor(); await expect(p.locator('.time')).toBeVisible(); }
  others.forEach((o, i) => o.move({ t: 'lie', text: `${'abcdef'[i]!.repeat(5)} karierte Regenschirme aus Fulda` }));
  await host.locator(invent).fill('ein halber Satz');
  await measure(host, 'write with a time limit 360x560');
  await measure(flat, 'write with a time limit 640x360');
  await expect(tv.locator('.bluff-card', { hasText: 'Ein halber Satz' })).toBeVisible({ timeout: 20_000 });
  for (const p of [host, flat]) await expect(p.locator('.bluff-options')).toBeVisible();
  await expect(tv.locator('.time')).toBeVisible();
  await measure(host, 'choose with a time limit 360x560');
  await measure(flat, 'choose with a time limit 640x360');
  await expect(flat.locator(card)).toHaveCount(8);
  for (const p of [host, flat]) await measureCards(p, 'choose with a time limit');
  await shot(host, 'bluff-time-high');
  await shot(flat, 'bluff-time-flat');
  await expect(tv.locator('.stage-points')).toBeVisible({ timeout: 25_000 });
  others.forEach((o) => o.close());
  expect(problems).toEqual([]);
});
