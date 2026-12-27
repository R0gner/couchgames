/** "Schätz mal" on one page (#33): a whole game with a phone alone, and every kind of question at its fullest with eight people */
import { expect, test, type Page } from '@playwright/test';
import { shapeList } from '../../games/guess/draw/shapes';
import { hash } from '../../games/guess/shared';
import { bots, inGame, inside, listen, problems, shot, start, without, wrong, type View } from './helpers';

const fits = async (page: View, what: string): Promise<void> => {
  // Five digits beside each other are 61 wide on the narrowest phone, and as high as everything else
  expect.soft((await wrong(page)).filter((w) => !/rounds-bar|small text: SMALL.own-credit|small target: BUTTON. "\d" 6[0-3]x6/.test(w)), what).toEqual([]);
  expect.soft(await page.evaluate(() => {
    const out: string[] = [], box = (e: Element) => e.getBoundingClientRect(), name = (e: Element) => `${e.className || e.tagName} "${(e.textContent ?? '').slice(0, 30)}"`;
    // No part of the page lies on another one
    const parts = Array.from(document.querySelectorAll('.own-page > *')).filter((e) => box(e).height > 0);
    parts.forEach((a, i) => parts.slice(i + 1).forEach((b) => {
      const [p, q] = [box(a), box(b)];
      if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 1 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 1) out.push(`${name(a)} over ${name(b)}`);
    }));
    document.querySelectorAll('.own-page > header, .own-page > main, .own-page > footer, .own-right, .own-one, .own-choices > *, .own-map > div, .own-solved-map > div, .own-drawings > *').forEach((e) => {
      if (e.scrollHeight > e.clientHeight + 2) out.push(`cut off below: ${name(e)}`);
      const r = box(e);
      if (r.height && (r.bottom > innerHeight + 0.5 || r.top < -0.5)) out.push(`outside: ${name(e)}`);
    });
    document.querySelectorAll('.own-pic > .pic-thumb, .own-map > div, .own-solved-map > div:first-child').forEach((e) => { if (box(e).height < 63) out.push(`too small: ${name(e)} ${box(e).height}`); });
    const rows = Array.from(document.querySelectorAll('.own-one, .own-right')).map(box);
    rows.forEach((a, i) => rows.slice(i + 1).forEach((b) => { if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) out.push('rows lie on each other'); }));
    return out;
  }), what).toEqual([]);
};

/** Only where everything comes to rest is looked at */
const atRest = (page: View): Promise<unknown> => page.addStyleTag({ content: '*, *::before, *::after { animation-duration: .01s !important; animation-delay: 0s !important; transition: none !important; }' });

interface Q { kind: string; text: string; unit?: string; picture?: string; map?: string; show?: string; sound?: string; options?: string[]; scene?: object; shape?: string }
/** The longest there may be (questions/limits.test.ts), and what the eight have answered */
interface Case { name: string; q: Q; values: unknown[]; answer: { value: unknown; name?: string; fact?: string }; off?: boolean; /** Is shown for some seconds before */ first?: boolean }
const long = (n: number, end: string, words: string): string => `${words.repeat(4).slice(0, n - end.length)}${end}`;
const DE = 'In welchem Jahrhundert überquerte der Entdecker mit dem Heißluftballon die Alpen und landete dahinter ', EN = 'In which century did the famous explorer fly his hot air balloon across the mountains and land behind ';
const cases = (english: boolean): Case[] => {
  const ask = (n: number): string => long(n, '?', english ? EN : DE), fact = long(140, '.', english ? EN : DE);
  const spots = [[51, 7], [48, 2], [52, 0], [41, 12], [40, -4], [59, 18], [48, 16], [-33, 151]].map(([lat, lon]) => ({ lat, lon })), square = [[20, 20, 200, 30, 190, 210, 30, 200, 20, 20]];
  return [
    { name: 'age', q: { kind: 'age', text: ask(64), picture: hash('age-elvis.webp') }, values: [27, 29, 33, 36, 38, 40, 42, 105], answer: { value: 35, fact }, off: true },
    { name: 'number', q: { kind: 'number', text: ask(90), unit: english ? 'kilometers per hour' : 'Kilometer pro Stunde' }, values: [150000, 150000, 150001, 1200000, 999999, 20, 151000, 149000], answer: { value: 150000, fact }, off: true },
    { name: 'year', q: { kind: 'year', text: ask(90), picture: hash('1912-titanic.webp') }, values: [1911, 1912, 1912, 1913, 1914, 1910, 1700, 1990], answer: { value: 1912, fact }, off: true },
    { name: 'amount', q: { kind: 'amount', text: english ? 'How many sheep are there?' : 'Wie viele Schafe sind das?', unit: english ? 'sheep' : 'Schafe', scene: { what: 'sheep', answer: 87, seed: 5 } }, values: [80, 90, 100, 120, 60, 87, 75, 200], answer: { value: 87, fact: '' }, off: true, first: true },
    { name: 'seconds', q: { kind: 'seconds', text: english ? 'Stop after 12 seconds' : 'Stopp nach 12 Sekunden' }, values: [11, 11.2, 12.1, 13, 9.4, 12, 12.4, 25], answer: { value: 12, fact: '' }, off: true },
    { name: 'photo', q: { kind: 'place', map: 'world', text: ask(90), picture: hash('eiffelturm.webp') }, values: spots, answer: { value: { lat: 48.86, lon: 2.29 }, name: english ? 'Chalk cliffs on the island of Rügen, Germany' : 'Grand Prismatic Spring, Yellowstone, USA', fact }, off: true },
    { name: 'riddle', q: { kind: 'place', map: 'germany', text: ask(140) }, values: spots.map((_, i) => ({ lat: 48 + i * 0.8, lon: 8 + (i % 3) * 2 })), answer: { value: { lat: 51.2, lon: 6.95 }, name: 'Neandertal bei Düsseldorf', fact }, off: true },
    { name: 'country', q: { kind: 'country', text: ask(40), show: 'flag', picture: hash('NP') }, values: ['NP', 'IN', 'CN', 'PG', 'US', 'BT', 'GB', 'NP'], answer: { value: 'NP', name: 'Nepal', fact } },
    { name: 'sound', q: { kind: 'sound', text: ask(40), sound: hash('gefluegel.mp3'), options: english ? ['Ducks, geese and chickens', 'Sheep and goats', 'Frogs at the pond', 'Monkeys at the zoo'] : ['Enten, Gänse und Hühner', 'Schafe und Ziegen im Stall', 'Frösche am Teich', 'Affen im Zoo'] }, values: Array.from({ length: 8 }, (_, i) => (i === 3 ? 1 : 0)), answer: { value: 0, fact } },
    { name: 'draw', q: { kind: 'draw', text: ask(40), shape: shapeList[0]! }, values: Array.from({ length: 8 }, () => square), answer: { value: shapeList[0], fact: '' }, first: true },
    { name: 'word', q: { kind: 'word', text: `${ask(46)} ...` }, values: Array.from({ length: 8 }, (_, i) => (i % 2 ? long(80, '.', english ? EN : DE) : long(18, '.', english ? EN : DE))), answer: { value: english ? 'than never to have loved at all' : 'aber dürfen hab ich mich nicht getraut', fact } },
  ].map((c) => (c.q.options ? { ...c, values: c.values.map((v) => c.q.options![v as number]), answer: { ...c.answer, value: c.q.options[0] } } : c)) as Case[];
};

/** From take() on the page only gets what the test shows it, with the people who are really there */
async function studio(page: Page): Promise<{ /** Who is there, whoever holds the page first */ take(): string[]; show(picture: object, view: object): void }> {
  let last: Record<string, unknown> | null = null, taken = false, send = (_: string): void => undefined;
  await page.routeWebSocket(/\/ws\?rounds/, (ws) => {
    const server = ws.connectToServer();
    send = (m) => ws.send(m);
    server.onMessage((data) => {
      const m = JSON.parse(String(data)) as Record<string, unknown>;
      if (m.t === 'state') last = m;
      if (m.t !== 'state' || !taken) ws.send(data);
    });
  });
  return {
    take: () => { taken = true; const you = Object.keys(last!.phones as object)[0]!; return [you, ...(last!.session as { players: { id: string }[] }).players.map((p) => p.id).filter((id) => id !== you)]; },
    show: (picture, view) => { const you = Object.keys(last!.phones as object)[0]!; send(JSON.stringify({ ...last, screen: picture, phones: { [you]: view } })); },
  };
}

const SIZES = [[360, 560, 'upright', false], [640, 320, 'lying', false], [1280, 720, 'laptop', false], [412, 850, 'tall', false], [844, 390, 'wide', false], [360, 560, 'English', true]] as const;
for (const [width, height, name, english] of SIZES) {
  for (const alone of [false, true]) {
    test(`every kind of question at its fullest, ${alone ? 'alone' : 'eight people'}, ${name}`, async ({ browser, baseURL }) => {
      test.setTimeout(150_000);
      const { page, code } = await without(browser, 'Maximiliane1', ...(name === 'laptop' ? [360, 560] as const : [width, height] as const)), film = await studio(page);
      const go = /^(Los geht|Let’s go)/, others = alone ? [] : bots(7, code, baseURL!);
      await expect(page.locator('.lb-crew svg.figure, .lb-crew .figure')).toHaveCount(alone ? 1 : 8);
      if (name === 'laptop') await page.setViewportSize({ width, height });
      if (english) { await page.evaluate(() => { localStorage.setItem('couch.language', JSON.stringify('en')); }); await page.reload(); }
      await page.locator('.lb-tile', { hasText: english ? 'Take a Guess' : 'Schätz mal' }).tap();
      await page.getByRole('button', { name: go }).tap();
      await inGame(page);
      const me = inside(page), look = async (what: string, wait = 130): Promise<void> => { await page.waitForTimeout(wait); await shot(page, `guess-${name}-${alone ? 1 : 8}-${what}`); await fits(me, what); };
      await me.getByRole('button', { name: go }).tap();
      await me.locator('.own-rules').waitFor();
      await look('0-rules');
      const people = film.take();
      await atRest(me);
      let n = 1;
      for (const c of cases(english)) {
        const q = { unit: '', ...c.q }, guesses = people.map((id, i) => ({ id, value: c.values[i] })), rest = people.slice(1), open = c.first ? { visible: false } : {}, hidden = c.first ? { ...q, scene: undefined, shape: undefined, visible: false } : { ...q, ...open };
        const picture = { phase: 'ask', step: 0, n, of: 20, question: hidden, done: [] as string[], waiting: people, ready: false, guesses: [] as object[], answer: null as object | null, credit: null as object | null, again: 0, total: Object.fromEntries(people.map((id, i) => [id, 1000 - i])), left: 45 as number | null };
        const view = { phase: 'ask', step: 0, n, of: 20, question: hidden, mine: null as unknown, draft: null, limit: true, left: 45 as number | null, editing: false, waiting: people, change: false, hear: false, skip: false, next: false, result: null as object | null, total: 1000, rank: 1 };
        if (c.first) { film.show({ ...picture, left: null, question: { ...q, visible: true } }, { ...view, left: null, question: { ...q, visible: true } }); await look(`${c.name}-0-look`); }
        const some = { done: rest.slice(0, 3), waiting: people.filter((id) => !rest.slice(0, 3).includes(id)) };
        film.show({ ...picture, ...some }, { ...view, waiting: some.waiting });
        await look(`${c.name}-1-ask`);
        if (c.name === 'age') { film.show({ ...picture, ...some, left: 0 }, { ...view, left: 0 }); await look(`${c.name}-1-over`); }
        film.show({ ...picture, done: people.slice(0, 1), waiting: rest }, { ...view, mine: c.values[0], change: true, waiting: rest, skip: rest.length > 0 });
        await look(`${c.name}-2-sent`);
        if (rest.length) {
          await me.getByRole('button', { name: english ? /^Go on without/ : /^Ohne/ }).tap();
          await look(`${c.name}-2-sure`, 100);
        }
        const shown = { ...picture, phase: 'show', left: null, question: c.name === 'draw' ? { ...q, shape: undefined, visible: false } : q, guesses, waiting: [] }, seen = { ...view, phase: 'show', left: null, mine: c.values[0], waiting: [] };
        film.show(shown, seen);
        // One after the other
        await look(`${c.name}-3-guesses`, 130);
        const answered = { ...shown, question: q, answer: { ...c.answer, fact: c.answer.fact ?? '' }, credit: q.picture && q.kind !== 'country' || q.sound ? { author: 'Work With Sounds / Museum of Municipal Engineering', license: 'CC BY-SA 3.0 nl' } : null };
        const scored = guesses.map((g, i) => ({ ...g, points: i ? 60 - i : 100, ...(c.off ? { off: i ? 1234 : 7 } : {}) }));
        film.show({ ...answered, step: 1, guesses: scored }, { ...seen, step: 1 });
        await look(`${c.name}-4-answer`);
        film.show({ ...answered, step: 2, guesses: scored }, { ...seen, step: 2, next: true, result: { points: 100, ...(c.off ? { off: 1234 } : {}), answer: c.answer } });
        await look(`${c.name}-5-points`);
        await expect(me.locator('.own-result')).toBeVisible();
        n++;
      }
      film.show({ phase: 'end', step: 0, n: 20, of: 20, question: null, done: [], waiting: [], ready: false, guesses: [], answer: null, credit: null, again: 0, total: Object.fromEntries(people.map((id, i) => [id, 1987 - i * 150])), left: null }, { phase: 'end', step: 0, n: 20, of: 20, question: null, mine: null, draft: null, limit: false, left: null, editing: false, waiting: [], change: false, hear: false, skip: false, next: false, result: null, total: 1987, rank: 1 });
      await look('6-end');
      others.forEach((b) => b.close());
      expect(problems).toEqual([]);
    });
  }
}

/** Answers whatever is asked on this page. Gives the kind of the question. */
async function guess(page: View, tap: 'tap' | 'click', keyboard?: Page): Promise<string> {
  const send = page.getByRole('button', { name: /^(Fertig|.*Fertig\?)$/ });
  await page.locator('.own-number, .own-map, .own-choices:not(.solved), .draw-paper, .seconds, form.word').first().waitFor({ timeout: 20_000 });
  const kind = /kind-(\w+)/.exec((await page.locator('.own-page').getAttribute('class'))!)![1]!;
  switch (kind) {
    case 'word': await page.locator('form.word input').fill('ganz viel Kuchen'); break;
    case 'sound': await page.locator('.own-choices button').first()[tap](); return kind;
    case 'seconds': await page.locator('.seconds button')[tap](); await page.waitForTimeout(900); await page.locator('.seconds button')[tap](); return kind;
    case 'draw': {
      const box = (await page.locator('.draw-paper').boundingBox())!, at = (x: number, y: number) => [box.x + box.width * x, box.y + box.height * y] as const;
      await page.mouse.move(...at(0.2, 0.2));
      await page.mouse.down();
      for (const [x, y] of [[0.8, 0.25], [0.7, 0.8], [0.25, 0.7], [0.2, 0.2]] as const) await page.mouse.move(...at(x, y), { steps: 4 });
      await page.mouse.up();
      break;
    }
    case 'place': case 'country': {
      const box = (await page.locator('.map-input').boundingBox())!;
      await page.locator('.map-input')[tap]({ position: { x: box.width * 0.52, y: box.height * 0.3 } });
      break;
    }
    default: {
      const typed = { year: '1975', age: '64' }[kind] ?? '450';
      if (keyboard) { await keyboard.keyboard.type(typed); await keyboard.keyboard.press('Enter'); return kind; }
      for (const d of typed) await page.locator('.own-digits').getByRole('button', { name: d, exact: true }).tap();
    }
  }
  await expect(send).toBeEnabled();
  await send[tap]();
  return kind;
}

test('a whole game: a phone and a laptop, without any TV', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page, code } = await without(browser, 'Ute'), pc = listen(await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage());
  await pc.goto(`/#${code}.away`);
  await pc.getByRole('button', { name: 'Nur mit diesem Computer' }).click();
  await pc.locator('#name').fill('Cem');
  await pc.keyboard.press('Enter');
  await expect(page.locator('.lb-crew svg.figure, .lb-crew .figure')).toHaveCount(2);
  await page.locator('.lb-tile', { hasText: 'Schätz mal' }).tap();
  await page.getByRole('button', { name: 'Los geht' }).tap();
  await inGame(page, pc);
  const ute = inside(page), cem = inside(pc);
  await atRest(ute); await atRest(cem);
  await start(ute, 'Kurz');
  await ute.getByRole('button', { name: 'Verstanden' }).tap();
  for (let n = 1; n <= 10; n++) {
    const kind = await guess(ute, 'tap');
    await expect(ute.locator('.own-sent')).toBeVisible();
    if (kind !== 'seconds') await expect(ute.getByRole('button', { name: 'Ändern' })).toBeVisible();
    await expect(ute.getByText('Wir warten noch auf Cem')).toBeVisible();
    await guess(cem, 'click', pc);
    await expect(ute.locator('.own-result')).toBeVisible({ timeout: 15_000 });
    await expect(cem.locator('.own-result')).toBeVisible();
    await page.waitForTimeout(200);
    await shot(page, `guess-real-${n}-${kind}`); await shot(pc, `guess-real-pc-${n}-${kind}`);
    await fits(ute, `${n} ${kind}, phone`); await fits(cem, `${n} ${kind}, laptop`);
    // On a computer without this button it says that it goes on
    await expect(cem.getByText('Gleich geht es weiter')).toBeVisible();
    await ute.locator('.own-next').tap();
  }
  await expect(ute.locator('.own-place')).toHaveCount(2);
  await expect(cem.locator('.own-place')).toHaveCount(2);
  await fits(ute, 'end, phone'); await fits(cem, 'end, laptop');
  expect(problems).toEqual([]);
});
