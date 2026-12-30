/** "Schlaumeier" on one page (#33): a whole game with a phone alone, and every kind of question at its fullest with eight people */
import { expect, type Page } from '@playwright/test';
import { cases, credit, gone } from './fullest';
import { atRest, bots, inGame, inside, listen, problems, shot, start, studio, without, looksRight, test, type View } from './helpers';

/** Letters and buttons are for the check, how large a picture has to be is not */
const fits = async (page: View, what: string): Promise<void> => {
  await looksRight(page, what);
  expect.soft(await page.evaluate(() => {
    const out: string[] = [], name = (e: Element) => e.className || e.tagName;
    document.querySelectorAll('.own-map > div, .own-solved-map > div, .own-drawings > *').forEach((e) => { const r = e.getBoundingClientRect(); if (r.height && (r.bottom > innerHeight + 0.5 || r.top < -0.5)) out.push(`outside: ${name(e)}`); });
    document.querySelectorAll('.own-pic > .pic-thumb, .own-map > div, .own-solved-map > div:first-child').forEach((e) => { const { height } = e.getBoundingClientRect(); if (height < 63) out.push(`too small: ${name(e)} ${height}`); });
    return out;
  }), what).toEqual([]);
};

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
      await page.locator('.lb-tile', { hasText: english ? 'Know-It-Alls' : 'Schlaumeier' }).tap();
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
        const q = { unit: '', ...c.q }, guesses = people.map((id, i) => ({ id, value: c.values[i] })), rest = people.slice(1), open = c.first ? { visible: false } : {}, hidden = c.first ? { ...gone(c.q), unit: '' } : { ...q, ...open };
        const picture = { phase: 'ask', step: 0, n, of: 20, question: hidden, done: [] as string[], waiting: people, ready: false, guesses: [] as object[], answer: null as object | null, credit: null as object | null, again: 0, total: Object.fromEntries(people.map((id, i) => [id, 1000 - i])), left: 45 as number | null };
        const view = { phase: 'ask', step: 0, n, of: 20, question: hidden, mine: null as unknown, draft: null, limit: true, left: 45 as number | null, editing: false, waiting: people, change: false, hear: c.q.sound ? true : null, skip: false, next: false, result: null as object | null, total: 1000, rank: 1 };
        if (c.first) { film.show({ ...picture, left: null, question: { ...q, visible: true } }, { ...view, left: null, question: { ...q, visible: true } }); await look(`${c.name}-0-look`); }
        const some = { done: rest.slice(0, 3), waiting: people.filter((id) => !rest.slice(0, 3).includes(id)) };
        film.show({ ...picture, ...some }, { ...view, waiting: some.waiting });
        await look(`${c.name}-1-ask`);
        if (c.q.sound) { film.show({ ...picture, ...some }, { ...view, hear: false }); await look(`${c.name}-1-playing`); }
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
        const answered = { ...shown, question: q, answer: { ...c.answer, fact: c.answer.fact ?? '' }, credit: credit(q) };
        const scored = guesses.map((g, i) => ({ ...g, points: i ? 60 - i : 100, ...(c.off ? { off: i ? 1234 : 7 } : {}) }));
        film.show({ ...answered, step: 1, guesses: scored }, { ...seen, step: 1 });
        await look(`${c.name}-4-answer`);
        film.show({ ...answered, step: 2, guesses: scored }, { ...seen, step: 2, next: true, result: { points: 100, ...(c.off ? { off: 1234 } : {}), answer: c.answer } });
        await look(`${c.name}-5-points`);
        await expect(me.locator('.own-result')).toBeVisible();
        n++;
      }
      film.show({ phase: 'end', step: 0, n: 20, of: 20, question: null, done: [], waiting: [], ready: false, guesses: [], answer: null, credit: null, again: 0, total: Object.fromEntries(people.map((id, i) => [id, 1987 - i * 150])), left: null }, { phase: 'end', step: 0, n: 20, of: 20, question: null, mine: null, draft: null, limit: false, left: null, editing: false, waiting: [], change: false, hear: null, skip: false, next: false, result: null, total: 1987, rank: 1 });
      await look('6-end');
      others.forEach((b) => b.close());
      expect(problems).toEqual([]);
    });
  }
}

/** Answers whatever is asked on this page. Gives the kind of the question. */
async function guess(page: View, tap: 'tap' | 'click', keyboard?: Page): Promise<string> {
  const send = page.getByRole('button', { name: /^(Fertig|.*Fertig\?)$/ });
  await page.locator('.own-number, .own-map, .own-order, .own-choices:not(.solved), .draw-paper, .seconds, form.word').first().waitFor({ timeout: 20_000 });
  const kind = /kind-(\w+)/.exec((await page.locator('.own-page').getAttribute('class'))!)![1]!;
  switch (kind) {
    case 'word': await page.locator('form.word input').fill('ganz viel Kuchen'); break;
    // As it is
    case 'order': break;
    // Well-known people are typed, the others chosen
    case 'who': if (!await page.locator('form.word').count()) { await page.locator('.own-choices button').first()[tap](); return kind; } await page.locator('form.word input').fill('Käpt’n Blaubär'); break;
    case 'sound': case 'close': await page.locator('.own-choices button').first()[tap](); return kind;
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
      await page.locator('.map-input')[tap]({ position: { x: box.width * 0.52, y: box.height * 0.45 } });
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
  await page.locator('.lb-tile', { hasText: 'Schlaumeier' }).tap();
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
