/** The check for surfaces itself (docs/surfaces.md): for every rule a fault that it has to find, and something similar that is fine */
import { expect, test, type Page } from '@playwright/test';
import { lookAt, Surfaces, surfaceText, type SurfaceOptions, type SurfaceRule } from '../../sdk/lobby/playwright';

const BASE = '* { box-sizing: border-box; margin: 0 } html, body { height: 100%; overflow: hidden; background: #fff; color: #222; font: 20px/1.3 Arial, sans-serif } button { font: inherit; border: 0; background: #246; color: #fff; min-width: 90px; height: 64px }';
const show = (page: Page, html: string, css = ''): Promise<void> => page.setContent(`<!doctype html><html lang="en"><style>${BASE}${css}</style><body>${html}</body></html>`);
const SCREEN = { width: 1280, height: 720 }, PHONE = { width: 360, height: 560 };

interface Planted { rule: SurfaceRule; name: string; as?: 'screen'; /** What its finding has to say */ says: RegExp; wrong: string; fine: string }
const long = 'Everybody waits for Maximiliane and Wolfgang';
const PLANTED: Planted[] = [
  { rule: 'scrolls', name: 'a page', says: /the page \(body\) has to be scrolled, 240 px/, wrong: '<style>html,body{overflow:auto}</style><div style="height:800px">Hello</div>', fine: '<style>html,body{overflow:auto}</style><div style="height:500px">Hello</div>' },
  { rule: 'scrolls', name: 'a list in it', says: /the part with "one two three/, wrong: '<div style="height:100px;overflow-y:auto"><p style="height:60px">one</p><p style="height:60px">two</p><p style="height:60px">three</p></div>', fine: '<div style="height:200px;overflow-y:auto"><p style="height:60px">one</p><p style="height:60px">two</p><p style="height:60px">three</p></div>' },
  // Between a letter that is cut and a line that is only lower than its letters may be
  { rule: 'cut-off', name: 'below', says: /"Long happy days" \(p\) is cut off by \d/, wrong: '<p style="height:14px;line-height:20px;overflow:hidden">Long happy days</p>', fine: '<p style="height:20px;line-height:20px;overflow:hidden">Long happy days</p>' },
  { rule: 'cut-off', name: 'at the side', says: /is cut off by/, wrong: `<p style="width:200px;white-space:nowrap;overflow:hidden">${long}</p>`, fine: `<p style="width:200px;overflow:hidden">${long}</p>` },
  { rule: 'cut-off', name: 'shortened with dots', says: /is shortened, \d+ px are missing/, wrong: `<p style="width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${long}</p>`, fine: '<p style="width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Everybody waits</p>' },
  { rule: 'cut-off', name: 'the last ones of a list', says: /"Dora" \(li\) cannot be seen at all/, wrong: '<ul style="height:52px;overflow:hidden"><li>Ada</li><li>Ben</li><li>Cem</li><li>Dora</li></ul>', fine: '<ul style="height:110px;overflow:hidden"><li>Ada</li><li>Ben</li><li>Cem</li><li>Dora</li></ul>' },
  { rule: 'cut-off', name: 'words in a field', says: /in a field \(input\) does not fit/, wrong: '<input style="width:130px;height:64px;font-size:20px" placeholder="Something that is not true">', fine: '<input style="width:330px;height:64px;font-size:20px" placeholder="Something that is not true">' },
  // Pages beside each other, and what is closed or for screen readers only, are where they belong
  { rule: 'cut-off', name: 'half of a page', says: /"Second page/, wrong: '<div style="width:300px;overflow:hidden;display:flex"><p style="flex:0 0 260px">First page</p><p style="flex:0 0 260px">Second page</p></div>', fine: '<div style="width:300px;overflow:hidden;display:flex"><p style="flex:0 0 300px">First page</p><p style="flex:0 0 300px">Second page</p></div><div style="height:0;overflow:hidden">closed</div><span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)">for a reader</span>' },
  { rule: 'outside', name: 'a text', says: /"Points: 100".* outside of the picture by/, wrong: '<p style="position:absolute;left:300px;white-space:nowrap">Points: 100</p>', fine: '<p style="position:absolute;right:0;white-space:nowrap">Points: 100</p>' },
  { rule: 'outside', name: 'a button', says: /button "Go on" \(button\) is outside of the picture by 14 px/, wrong: '<button style="position:absolute;left:20px;bottom:-14px">Go on</button>', fine: '<button style="position:absolute;left:20px;bottom:0">Go on</button><div style="position:fixed;left:0;top:0;width:200px;transform:translateX(-100%)">A panel that comes in later</div>' },
  { rule: 'sticks-out', name: 'a key below the card it stands on', says: /"Space" \(kbd\) sticks out of ".*" by/, wrong: '<div style="background:#fff;height:60px;padding:8px"><p style="height:50px">Press it</p><kbd style="border:2px solid #000;display:inline-block">Space</kbd></div>', fine: '<div style="background:#fff;height:120px;padding:8px"><p style="height:50px">Press it</p><kbd style="border:2px solid #000;display:inline-block">Space</kbd></div>' },
  { rule: 'sticks-out', name: 'a word of a button', says: /"Regenschirmversicherung" \(button\) sticks out of its own box by/, wrong: '<button style="width:120px;padding:0">Regenschirmversicherung</button>', fine: '<button style="width:260px;padding:0">Regenschirmversicherung</button><button style="position:relative;margin-left:20px"><i style="position:absolute;top:-10px;right:-10px;background:#a00;color:#fff">3</i>Mail</button>' },
  { rule: 'broken-word', name: 'without a hyphen', says: /in the middle of the word "Regenschirmversicherung"/, wrong: '<p style="width:120px;overflow-wrap:break-word">Regenschirmversicherung</p>', fine: '<p style="width:150px">Regenschirm&shy;versicherung und noch mehr</p>' },
  { rule: 'two-targets', name: 'buttons', says: /button "Yes" \(button\) and button "No" \(button\) lie on each other by 20 px, 4 are fine/, wrong: '<button style="position:absolute;left:0;top:0;width:100px">Yes</button><button style="position:absolute;left:80px;top:0;width:100px">No</button>', fine: '<button style="position:absolute;left:0;top:0;width:100px">Yes</button><button style="position:absolute;left:98px;top:0;width:100px">No</button>' },
  { rule: 'covered', name: 'a text by a sign', says: /"Everybody is here" \(p\) is covered by "ABCD" \(div\.code\)/, wrong: '<p>Everybody is here</p><div class="code" style="position:absolute;left:100px;top:0;background:#fd0">ABCD</div>', fine: '<p>Everybody is here</p><div class="code" style="position:absolute;left:220px;top:0;background:#fd0">ABCD</div>' },
  { rule: 'covered', name: 'a text by another one', says: /is covered by/, wrong: '<p style="position:absolute;top:10px">First words</p><p style="position:absolute;top:18px">Other words</p>', fine: '<p style="position:absolute;top:10px">First words</p><p style="position:absolute;top:32px">Other words</p>' },
  // Fingers go through it, but eyes do not
  { rule: 'covered', name: 'a text by what lets fingers through', says: /is covered by/, wrong: '<button>Go on</button><div style="position:absolute;left:20px;top:10px;width:50px;height:50px;background:#a00;pointer-events:none"></div>', fine: '<button>Go on</button><div style="position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;background:rgba(0,0,0,.05)"></div>' },
  { rule: 'covered', name: 'a button by something that cannot be seen', says: /button "Go on" \(button\) is covered by/, wrong: '<button>Go on</button><div style="position:absolute;left:50px;top:0;width:100px;height:64px"></div>', fine: '<button>Go on</button><div style="position:absolute;left:50px;top:0;width:100px;height:64px;pointer-events:none"></div>' },
  { rule: 'small-target', name: 'a button', says: /button "Ok" \(button\) is 90 x 30 px, at least 44/, wrong: '<button style="height:30px">Ok</button>', fine: '<button style="height:30px;position:relative" class="large">Ok</button><style>.large::after{content:"";position:absolute;left:0;right:0;top:-8px;bottom:-8px}.large{margin-top:20px}</style>' },
  { rule: 'small-target', name: 'something with a hand', says: /button "Next" \(div\) is \d+ x 26 px/, wrong: '<div style="cursor:pointer;width:100px">Next</div>', fine: '<div style="cursor:pointer;width:100px;height:44px"><span>Next</span></div>' },
  { rule: 'small-target', name: 'a box with its label', says: /is \d+ x \d+ px, at least 44/, wrong: '<input type="checkbox" id="a"> <span>Sound</span>', fine: '<label style="display:inline-block;padding:12px"><input type="checkbox"> Sound</label>' },
  { rule: 'small-text', name: 'on a phone', says: /is written with 13 px, at least 16 are needed/, wrong: '<p style="font-size:13px">Tap here to go on</p>', fine: '<p style="font-size:16px">Tap here to go on</p>' },
  { rule: 'small-text', name: 'made smaller as a whole', says: /is written with 10 px/, wrong: '<p style="font-size:20px;transform:scale(.5);transform-origin:0 0">Tap here to go on</p>', fine: '<p style="font-size:10px;transform:scale(2);transform-origin:0 0;width:100px">Tap here</p>' },
  { rule: 'small-text', name: 'from 4 metres', as: 'screen', says: /is written with 2.2% of the height, at least 2.5% are needed/, wrong: '<p style="font-size:16px">Who is it?</p>', fine: '<p style="font-size:18px">Who is it?</p>' },
  { rule: 'contrast', name: 'pale letters', says: /has a contrast of 2\.\d, at least 4.5 is needed/, wrong: '<p style="color:#aaa">Hardly to be read</p>', fine: '<p style="color:#666">To be read</p><p style="color:#8a8a8a;font-size:30px">Large</p>' },
  { rule: 'contrast', name: 'the opacity around it', says: /has a contrast of 1\.\d/, wrong: '<div style="background:#fff"><div style="opacity:.3"><p>Hardly to be read</p></div></div>', fine: '<div style="background:#fff"><div style="opacity:.8"><p>To be read</p></div></div>' },
  { rule: 'contrast', name: 'half of it over something dark', says: /has a contrast of/, wrong: '<div style="background:linear-gradient(#222,#222) 0 0/120px 60px no-repeat"><div style="position:absolute;width:120px;height:60px;background:#222"></div><p style="position:relative">Half of this is dark</p></div>', fine: '<div style="background:#fb7"><p style="background:#fff;border-radius:20px;width:140px;color:#2366ff">In round corners</p></div>' },
  { rule: 'contrast', name: 'on every colour of a gradient', says: /has a contrast of/, wrong: '<p style="background:linear-gradient(#fff,#eee);color:#bbb">Hardly to be read</p>', fine: '<p style="background:linear-gradient(#fff,#ddd);color:#222">To be read</p>' },
];

for (const { rule, name, as = 'phone', says, wrong, fine } of PLANTED) {
  test(`${rule}: ${name}`, async ({ page }) => {
    await page.setViewportSize(as === 'screen' ? SCREEN : PHONE);
    await show(page, wrong);
    const { findings } = await lookAt(page, { as });
    expect(findings.map((f) => f.rule), surfaceText(findings)).toContain(rule);
    expect(findings.find((f) => f.rule === rule)!.text).toMatch(says);
    await show(page, fine);
    expect(surfaceText((await lookAt(page, { as })).findings)).toBe('');
  });
}

test('a game decides for itself how large its letters are, and everything else is still looked at', async ({ page }) => {
  await page.setViewportSize(SCREEN);
  await show(page, '<p style="font-size:12px">A shop full of things</p><p style="font-size:12px;color:#aaa">Hardly to be read</p>');
  const rules = async (text?: number | false): Promise<string[]> => Array.from(new Set((await lookAt(page, { as: 'screen', text })).findings.map((f) => f.rule))).sort();
  expect(await rules()).toEqual(['contrast', 'small-text']);
  expect(await rules(1.6)).toEqual(['contrast']);
  expect(await rules(false)).toEqual(['contrast']);
});

test('an empty page is a broken check, and a canvas alone as well', async ({ page }) => {
  await show(page, '');
  await expect(lookAt(page, { as: 'phone' })).rejects.toThrow('the check is broken');
  await show(page, '<canvas></canvas><p style="opacity:0">Nobody sees this</p>');
  await expect(lookAt(page, { as: 'phone' })).rejects.toThrow('the check is broken');
  expect(() => new Surfaces([{ rule: 'contrast', at: 'p', limit: 3, reason: ' ' }])).toThrow('has no reason');
  expect(() => new Surfaces([{ rule: 'contrast', limit: 3, reason: 'because' }])).toThrow('for no element');
});

test('an exception is for one element, one rule and so much, and is a finding once nothing needs it', async ({ page }) => {
  await show(page, '<button style="height:40px" class="a">Ok</button><button style="height:40px" class="b">No</button>');
  const look = async (limit: number, at = '.a', rule: SurfaceRule = 'small-target') => (await lookAt(page, { as: 'phone', exceptions: [{ rule: rule as 'covered', at, limit, reason: 'it is only a test' }] })).findings.map((f) => f.text);
  expect(await look(40)).toEqual([expect.stringContaining('button "No"')]);
  // Worse than what is declared
  expect(await look(42)).toHaveLength(2);
  expect(await look(40, 'button')).toEqual([]);
  expect(await look(0, '.a', 'covered')).toEqual([expect.any(String), expect.any(String), expect.stringMatching(/^unused-exception: .*Its reason was: it is only a test/)]);
  // For several pages together it is only unused if none has needed it
  const both = new Surfaces([{ rule: 'small-target', text: /^(Ok|No)$/, limit: 40, reason: 'it is only a test' }], { as: 'phone' });
  expect(() => both.unused()).toThrow('nothing was looked at');
  await both.look(page);
  await show(page, '<button>Ok</button>');
  await both.look(page);
  both.check();
});

test('what contrast cannot be known of is counted and not guessed', async ({ page }) => {
  await page.route('**/photo.svg', (r) => r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>' }));
  await show(page, `<div style="background:url(http://a.test/photo.svg);color:#fff"><p>On a photo</p></div>
    <p style="color:#fff;text-shadow:0 0 3px #000">With an edge</p><p style="background:linear-gradient(90deg,#000,#fff);color:#fff">Half of it</p>
    <div style="background:url(http://a.test/photo.svg)"><p style="background:#fff">On a plate</p></div>`);
  const { findings, unknown } = await lookAt(page, { as: 'phone' });
  expect(surfaceText(findings)).toBe('');
  expect(unknown).toEqual([{ what: '"On a photo"', why: 'picture' }, { what: '"With an edge"', why: 'effect' }, { what: '"Half of it"', why: 'effect' }]);
});

test('ten buttons with the same fault are one finding, with the worst of them', async ({ page }) => {
  await show(page, `<div>${'123456789'.split('').map((n) => `<button class="key" style="height:${n === '5' ? 30 : 40}px">${n}</button>`).join('')}</div>`);
  const { findings } = await lookAt(page, { as: 'phone' });
  expect(findings).toHaveLength(1);
  expect(findings[0]!.text).toMatch(/button "5" \(button\.key\) is 90 x 30 px.*, and 8 more like it$/);
});

test('under a dialog nothing counts, and what is in it does', async ({ page }) => {
  const under = '<p style="font-size:9px">Small</p><button style="height:20px">Low</button>';
  await show(page, `${under}<div style="position:fixed;left:0;top:0;width:100%;height:100%;background:rgba(0,0,0,.5)"><div style="margin:100px 20px;background:#fff"><p>Really?</p><button style="height:30px">Yes</button></div></div>`);
  expect((await lookAt(page, { as: 'phone' })).findings.map((f) => f.what)).toEqual(['button "Yes"']);
  await show(page, `${under}<dialog><p>Really?</p><button>Yes</button></dialog>`);
  await page.locator('dialog').evaluate((d: HTMLDialogElement) => { d.showModal(); });
  expect(surfaceText((await lookAt(page, { as: 'phone' })).findings)).toBe('');
});

test('movements that end are looked at as they end, without waiting for them, and go on as if nothing had been', async ({ page }) => {
  await show(page, `<p class="in">Comes from outside</p><p class="blink">Blinks</p><button>Go</button><div class="gone">Goes away</div>`, `
    .in { animation: in 4s both } @keyframes in { from { transform: translateX(-90%); opacity: 0 } }
    .gone { animation: gone 4s both; font-size: 9px } @keyframes gone { to { opacity: 0 } }
    .blink { animation: blink .3s infinite alternate } @keyframes blink { to { opacity: 0 } }`);
  await page.evaluate(() => { const w = window as unknown as { ended: number }; w.ended = 0; addEventListener('animationend', () => { w.ended++; }); });
  const began = Date.now(), times: string[] = [];
  for (let n = 0; n < 5; n++) times.push(surfaceText((await lookAt(page, { as: 'phone' })).findings));
  expect(times).toEqual(['', '', '', '', '']);
  expect(Date.now() - began).toBeLessThan(3000);
  // Still on its way, nobody was told that it is over, and nothing is left behind
  const after = await page.evaluate(() => ({ left: document.querySelector('.in')!.getBoundingClientRect().left, ended: (window as unknown as { ended: number }).ended, sheets: document.adoptedStyleSheets.length }));
  expect(after.left).toBeLessThan(-5);
  expect(after).toMatchObject({ ended: 0, sheets: 0 });
  await expect.poll(() => page.evaluate(() => (window as unknown as { ended: number }).ended), { timeout: 8000 }).toBe(2);
});

test('a transition goes on as well, and a page that a script still moves is waited for', async ({ page }) => {
  await show(page, '<button style="transition:margin 1s">Go</button><p style="position:absolute;top:100px">Moves</p>');
  await page.evaluate(() => {
    (document.querySelector('button')!).style.marginLeft = '100px';
    const p = document.querySelector('p')!;
    let x = -60;
    const go = (): void => { x += 5; p.style.left = `${x}px`; if (x < 0) requestAnimationFrame(go); };
    go();
  });
  expect(surfaceText((await lookAt(page, { as: 'phone' })).findings)).toBe('');
  const left = (): Promise<number> => page.locator('button').evaluate((e) => e.getBoundingClientRect().left);
  expect(await left()).toBeLessThan(95);
  await expect.poll(left).toBe(100);
});

test('a frame of another origin: what is in it, and what lies over it', async ({ page }) => {
  const options: SurfaceOptions = { as: 'phone' };
  await page.setViewportSize(PHONE);
  await page.route('http://lobby.test/', (r) => r.fulfill({ contentType: 'text/html', body: `<!doctype html><style>${BASE} iframe { position: absolute; left: 0; top: 0; width: 100%; height: 100%; border: 0 }</style><iframe src="http://game.test/"></iframe><b style="position:absolute;right:0;top:0;padding:8px;background:#fd0">ABCD</b>` }));
  const game = (style: string): Promise<unknown> => page.route('http://game.test/', (r) => r.fulfill({ contentType: 'text/html', body: `<!doctype html><style>${BASE}</style><h1 style="${style}">Round 3</h1><button style="height:30px">Low</button>` }));
  await game('text-align:right');
  await page.goto('http://lobby.test/');
  await page.frameLocator('iframe').locator('h1').waitFor();
  expect((await lookAt(page, options)).findings.map((f) => f.text)).toEqual([expect.stringMatching(/^small-target: button "Low"/), expect.stringMatching(/^covered: "Round 3" \(h1\) is covered by "ABCD" \(b\)/)]);
  // The frame alone knows nothing of what lies over it
  expect((await lookAt(page.frames()[1]!, options)).findings.map((f) => f.rule)).toEqual(['small-target']);
  await game('');
  await page.reload();
  await page.frameLocator('iframe').locator('h1').waitFor();
  expect((await lookAt(page, options)).findings.map((f) => f.rule)).toEqual(['small-target']);
});
