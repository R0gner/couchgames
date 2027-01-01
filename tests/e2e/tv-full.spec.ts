/** The picture for everybody at its fullest: eight people with long names, the longest texts, every kind of question and every step, in both languages */
import { expect, type Browser, type Page } from '@playwright/test';
import { BLUFF, cases, credit, gone, recalled, snowman, thing, TYPED } from './fullest';
import { bots, inGame, listen, looksRight, problems, shot, studio, test } from './helpers';

const SIZES = [[1280, 720], [3840, 2160]] as const;
const GO = /^(Los geht|Let’s go)/;
interface Shown { people: string[]; show(what: string, picture: object, evening?: object): Promise<void> }

/** A TV and people in the menu of this game. From then on the TV gets what the test shows it. */
async function full(browser: Browser, address: string, game: string, english: boolean, count = 8): Promise<Shown> {
  const locale = english ? 'en-GB' : 'de-DE', page = async (size: { width: number; height: number }, more = {}): Promise<Page> => listen(await (await browser.newContext({ locale, viewport: size, ...more })).newPage());
  const tv = await page({ width: 1280, height: 720 }), host = await page({ width: 360, height: 560 }, { isMobile: true, hasTouch: true });
  await tv.goto('/');
  await tv.getByRole('button', { name: /^(Neue Runde|New round)$/ }).click();
  const code = (await tv.locator('.lb-code').textContent())!;
  await host.goto(`/#${code}`);
  await host.locator('#name').fill('Maximiliane1');
  await host.locator('.form .button').first().tap();
  await host.locator('.figures .mine').tap();
  const others = bots(count - 1, code, address), film = await studio(tv);
  await expect(tv.locator('.lb-seat')).toHaveCount(count);
  // The film only begins with the next connection
  await host.locator(`.lb-tile[data-game=${game}]`).tap();
  await host.getByRole('button', { name: GO }).tap();
  await inGame(tv, host);
  await host.frameLocator('iframe.visit').getByRole('button', { name: GO }).tap();
  await tv.frameLocator('iframe.visit').locator('.screen ol').waitFor();
  const people = film.take();
  others.forEach((b) => b.close());
  // As if somebody moved the mouse all the time: the way out is there, and nothing may be below it
  await tv.frameLocator('iframe.visit').locator('html').evaluate((e) => {
    const moved = (): void => { if (e.classList.contains('still')) e.classList.remove('still'); };
    new MutationObserver(moved).observe(e, { attributeFilter: ['class'] });
    moved();
  });
  return {
    people,
    async show(what, picture, evening = {}) {
      film.show(picture, undefined, undefined, evening);
      await tv.waitForTimeout(60);
      for (const [width, height] of SIZES) { await tv.setViewportSize({ width, height }); if (width === 1280) await shot(tv, `tv-${game}-${locale.slice(0, 2)}-${count === 8 ? '' : `${count}-people-`}${what}`); await looksRight(tv, what); }
    },
  };
}
const totals = (people: string[], most: number, step: number): Record<string, number> => Object.fromEntries(people.map((id, i) => [id, most - i * step]));

for (const english of [false, true]) {
  const language = english ? 'English' : 'German';
  test(`"Schlaumeier", ${language}`, async ({ browser, baseURL }) => {
    test.slow();
    const { people, show } = await full(browser, baseURL!, 'guess', english), rest = people.slice(1);
    const intro = { phase: 'intro', step: 0, n: 0, of: 20, question: null, done: [], waiting: [], ready: false, guesses: [], answer: null, credit: null, again: 0, total: {}, left: null };
    await show('0-intro', intro);
    for (const [at, c] of cases(english).entries()) {
      const q = { unit: '', ...c.q }, hidden = c.first ? { ...gone(c.q), unit: '' } : q, guesses = people.map((id, i) => ({ id, value: c.values[i] }));
      const ask = { ...intro, phase: 'ask', n: at + 2, question: hidden, waiting: people, total: totals(people, 1000, 1), left: 45 };
      if (c.first) await show(`${c.name}-0-look`, { ...ask, left: null, question: { ...q, visible: true } });
      await show(`${c.name}-1-ask`, ask);
      await show(`${c.name}-2-waiting`, { ...ask, done: people.slice(0, 1), waiting: rest });
      const shown = { ...ask, phase: 'show', left: null, question: c.name === 'draw' ? { ...q, shape: undefined, visible: false } : q, guesses, done: [], waiting: [] };
      await show(`${c.name}-3-guesses`, shown);
      const answered = { ...shown, question: q, answer: { ...c.answer, fact: c.answer.fact ?? '' }, credit: credit(q), guesses: guesses.map((g, i) => ({ ...g, points: i ? 60 - i : 100, ...(c.off ? { off: i ? 1234 : 7 } : {}) })) };
      await show(`${c.name}-4-answer`, { ...answered, step: 1 });
      // Whoever comes back in the middle has all points at once, nothing flies any more
      await show('0-intro', intro);
      await show(`${c.name}-5-points`, { ...answered, step: 2 });
    }
    await show('9-end', { ...intro, phase: 'end', total: totals(people, 1987, 150) }, { played: 3 });
    expect(problems).toEqual([]);
  });

  test(`"Wer flunkert?", ${language}`, async ({ browser, baseURL }) => {
    const { people, show } = await full(browser, baseURL!, 'bluff', english);
    const intro = { phase: 'intro', stage: null, now: null, n: 0, of: 8, text: '', done: [], waiting: [], ready: false, left: null, options: [], fact: '', points: {}, total: {} };
    await show('0-intro', intro);
    const write = { ...intro, phase: 'write', n: 2, text: BLUFF.text, waiting: people, left: 45, total: totals(people, 480, 10) };
    await show('1-write', write);
    await show('2-waiting', { ...write, done: people.slice(0, 1), waiting: people.slice(1) });
    // The truth is the last one, two have written the first one together, four believe it
    const options = [...TYPED.map((text, id) => ({ id, text })), { id: 8, text: BLUFF.truth }], choose = { ...write, phase: 'choose', options };
    await show('3-choose', choose);
    const by = (id: number): string[] => (id ? [people[id]!] : people.slice(6, 8)), believed = (id: number): string[] => ({ 0: people.slice(0, 4), 1: people.slice(4, 6), 8: people.slice(6, 8) })[id] ?? [];
    const solved = (upTo: number, truth = false) => options.map((o) => (o.id === 8 ? (truth ? { ...o, believed: believed(8), truth: true } : o) : o.id < upTo ? { ...o, believed: believed(o.id), by: by(o.id), truth: false } : o));
    const reveal = { ...choose, phase: 'reveal', left: null, waiting: [], done: [] };
    await show('4-who', { ...reveal, stage: 'who', now: 0, options: options.map((o) => (o.id ? o : { ...o, believed: believed(0) })) });
    await show('5-liar', { ...reveal, stage: 'liar', now: 0, options: solved(1) });
    await show('6-rest', { ...reveal, stage: 'rest', options: solved(8) });
    await show('7-drum', { ...reveal, stage: 'drum', now: 8, options: solved(8).map((o) => (o.id === 8 ? { ...o, believed: believed(8) } : o)) });
    await show('8-truth', { ...reveal, stage: 'truth', now: 8, options: solved(8, true), fact: BLUFF.fact });
    await show('9-points', { ...reveal, stage: 'points', now: 8, options: solved(8, true), fact: BLUFF.fact, points: Object.fromEntries(people.map((id, i) => [id, 100 - i])) });
    await show('10-end', { ...intro, phase: 'end', total: totals(people, 480, 30) }, { played: 3 });
    expect(problems).toEqual([]);
  });

  test(`"Meisterwerk", ${language}`, async ({ browser, baseURL }) => {
    const { people, show } = await full(browser, baseURL!, 'painter', english);
    const intro = { phase: 'intro', step: 0, n: 0, of: 3, thing: '', left: null, picture: null, nth: 0, pictures: 0, done: [], waiting: [], ready: false, wall: [], total: {} };
    await show('0-intro', intro);
    const paint = { ...intro, phase: 'paint', n: 2, thing: thing(english), left: 45, waiting: people, total: totals(people, 240, 7) };
    await show('1-paint', paint);
    await show('2-waiting', { ...paint, done: people.slice(0, 1), waiting: people.slice(1) });
    const rate = { ...paint, phase: 'rate', picture: snowman, nth: 8, pictures: 8 };
    await show('3-rate', rate);
    await show('4-rate-waiting', { ...rate, done: people.slice(0, 1), waiting: people.slice(1) });
    for (const count of [8, 5, 4, 3, 2, 1]) await show(`5-wall-${count}`, { ...paint, phase: 'show', step: 1, left: null, n: 2 + count, waiting: [], wall: people.slice(0, count).map((id, i) => ({ id, picture: snowman, points: 100 - i * 9, average: i === 3 ? null : 9.7 - i })) });
    await show('6-end', { ...intro, phase: 'end', total: totals(people, 240, 20) }, { played: 3 });
    expect(problems).toEqual([]);
  });

  test(`"Aus dem Kopf", ${language}`, async ({ browser, baseURL }) => {
    test.slow();
    const { people, show } = await full(browser, baseURL!, 'recall', english);
    const intro = { phase: 'intro', step: 0, n: 1, of: 5, text: '', paints: [], paper: null, left: null, solution: null, done: [], waiting: [], ready: false, drawn: [], total: {} };
    await show('0-intro', intro);
    let n = 2;
    for (const { name, text, paints, paper, solution, drawn } of recalled(english)) {
      const draw = { ...intro, phase: 'draw', n: n++, text, paints, paper, left: 45, waiting: people, total: totals(people, 480, 7) }, usual = name === 'rings' || name === 'flag';
      if (name === 'rings') {
        await show('1-draw', draw);
        await show('2-waiting', { ...draw, done: people.slice(0, 1), waiting: people.slice(1) });
      }
      for (const count of usual ? [8, 6, 4, 3, 2, 1, 0] : [8, 3, 1]) {
        const shown = { ...draw, phase: 'show', left: null, waiting: [], n: n++, of: 20 }, hung = drawn.slice(0, count).map((d, i) => ({ ...d, id: people[i]! })), hidden = hung.map((d) => ({ ...d, points: null, lay: null }));
        // Whoever comes back in the middle sees all of it at once
        await show(`${name}-${count}-0-drawings`, { ...shown, drawn: hidden, ...(count ? {} : { step: 1, solution }) });
        if (count) await show(`${name}-${count}-1-original`, { ...shown, step: 1, solution, drawn: hidden });
        await show(`${name}-${count}-3-points`, { ...shown, step: 3, solution, drawn: hung });
      }
    }
    await show('9-end', { ...intro, phase: 'end', total: totals(people, 480, 30) }, { played: 3 });
    expect(problems).toEqual([]);
  });
}

// Fewer people have larger letters, so they are not a smaller case of eight
test('five people with long names', async ({ browser, baseURL }) => {
  const guess = await full(browser, baseURL!, 'guess', false, 5), show = { phase: 'show', step: 2, n: 3, of: 20, done: [], waiting: [], ready: false, credit: null, again: 0, total: totals(guess.people, 1000, 1), left: null };
  for (const c of cases(false).filter((x) => ['number', 'year', 'word'].includes(x.name))) {
    await guess.show(c.name, { ...show, question: { unit: '', ...c.q }, answer: { ...c.answer, fact: c.answer.fact ?? '' }, guesses: guess.people.map((id, i) => ({ id, value: c.values[i], points: 100 - i, ...(c.off ? { off: 7 } : {}) })) });
  }
  const bluff = await full(browser, baseURL!, 'bluff', false, 5), [writer, ...rest] = bluff.people;
  const options = [...TYPED.slice(0, 5).map((text, id) => ({ id, text, by: [bluff.people[id]!], believed: id ? [] : rest, truth: false })), { id: 8, text: BLUFF.truth, believed: [writer!], truth: true }];
  await bluff.show('points', { phase: 'reveal', stage: 'points', now: 8, n: 2, of: 8, text: BLUFF.text, done: [], waiting: [], ready: false, left: null, options, fact: BLUFF.fact, points: Object.fromEntries(bluff.people.map((id, i) => [id, 100 - i])), total: totals(bluff.people, 480, 10) });
  expect(problems).toEqual([]);
});
