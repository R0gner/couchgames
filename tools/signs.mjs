#!/usr/bin/env node
/**
 * Looks at the originals of "recall" (games/recall/signs/*.svg), says what is wrong with them, and writes them down as grids for the
 * scoring, one file in games/recall/originals/ for each file of questions/. Needs Chrome.
 *
 *   node tools/signs.mjs                      everything that is new or changed
 *   node tools/signs.mjs roads                only the questions of this file, --again: also what has not changed
 *   node tools/signs.mjs roads --sheet a.png  a picture of all of them as well, to look at
 */
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

const args = process.argv.slice(2), again = args.includes('--again'), sheet = args.includes('--sheet') ? args[args.indexOf('--sheet') + 1] : null;
const which = args.filter((a) => !a.startsWith('--') && a !== sheet), here = (path) => new URL(`../games/recall/${path}`, import.meta.url);
const LONG = 128, SEEN = 640;
/** From this part of what a good hand gets on, a mere box or circle is as good as the shape without its colours */
const MERE = 0.7;

const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const load = (path) => server.ssrLoadModule(`/games/recall/${path}`);
const { pack, whitened, paintsOf, keyOf } = await load('original.ts'), { marksOf, plain, score } = await load('score.ts');

const range = (n) => Array.from({ length: n }, (_, i) => i);
const drawn = (w, h, at) => { const c = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) c[y * w + x] = at((x + 0.5) / w - 0.5, (y + 0.5) / h - 0.5, x, y); return { w, h, c }; };
/** What somebody draws who has no idea: a box or a circle, filled or empty. On paper in the shape of a flag: all of it in one colour. */
const blunt = (n) => [
  drawn(90, 90, (u, v) => (Math.max(Math.abs(u), Math.abs(v)) < 0.44 ? 1 + Math.min(n - 1, Math.floor(((u + 0.44) / 0.88) * n)) : 0)), drawn(90, 90, (u, v) => (u * u + v * v < 0.2 ? 1 + Math.min(n - 1, Math.floor(((u + 0.44) / 0.88) * n)) : 0)),
  drawn(90, 90, (u, v) => { const d = Math.max(Math.abs(u), Math.abs(v)); return d < 0.46 && d > 0.4 ? 1 : 0; }), drawn(90, 90, (u, v) => { const d = Math.hypot(u, v); return d < 0.46 && d > 0.4 ? 1 : 0; }),
];
const padded = ({ w, h, c }) => { const m = Math.round(Math.max(w, h) * 0.15), W = w + 2 * m, o = new Uint8Array(W * (h + 2 * m)); for (let y = 0; y < h; y++) o.set(c.subarray(y * w, y * w + w), (y + m) * W + m); return { w: W, h: h + 2 * m, c: o }; };
/** The original as a shaking hand draws it. hold: nothing outside of the paper. */
function shaken({ w, h, c }, by, seed, hold) {
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647 - 0.5; }, k = Math.max(w, h), waves = range(5).map(() => [2, 2, 6, 2, 2, 6].map((f) => rnd() * f)), inside = (v, n) => (hold ? Math.max(0, Math.min(n - 1, v)) : v);
  return drawn(w, h, (_u, _v, x, y) => {
    let u = 0, v = 0;
    waves.forEach(([a, b, p, d, e, q], i) => { const f = (8.79 * (1 + i / 2)) / k; u += Math.sin(f * (a * x + b * y) + p) / 2.2; v += Math.sin(f * (d * x + e * y) + q) / 2.2; });
    const X = inside(Math.round(x + u * by * k), w), Y = inside(Math.round(y + v * by * k), h);
    return X >= 0 && Y >= 0 && X < w && Y < h ? c[Y * w + X] : 0;
  });
}

const browser = await chromium.launch({ channel: 'chrome' }), page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
/** The SVG as colours: 0 white, then the paints. Also how much of it has none of these colours, apart from soft edges. */
const look = (svg, paints) => page.evaluate(async ({ svg, paints, SEEN, LONG }) => {
  const image = new Image();
  image.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  try { await image.decode(); } catch { return { error: 'the browser cannot read the SVG' }; }
  const k = SEEN / Math.max(image.naturalWidth, image.naturalHeight), w = Math.round(image.naturalWidth * k), h = Math.round(image.naturalHeight * k), canvas = document.createElement('canvas'), x = canvas.getContext('2d', { willReadFrequently: true });
  canvas.width = w; canvas.height = h; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(image, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data, all = ['#ffffff', ...paints].map((p) => [1, 3, 5].map((i) => parseInt(p.slice(i, i + 2), 16))), c = new Uint8Array(w * h), off = new Uint8Array(w * h);
  for (let i = 0; i < c.length; i++) { let best = 1e9; all.forEach((p, n) => { const e = Math.hypot(d[i * 4] - p[0], d[i * 4 + 1] - p[1], d[i * 4 + 2] - p[2]); if (e < best) { best = e; c[i] = n; } }); off[i] = best > 24 ? 1 : 0; }
  // A soft edge is one or two points wide, a foreign colour is wider
  let foreign = 0;
  for (let y = 3; y < h - 3; y++) for (let u = 3; u < w - 3; u++) { let n = 0; for (let a = -3; a <= 3 && n === 7 * (a + 3); a++) for (let b = -3; b <= 3; b++) n += off[(y + a) * w + u + b]; if (n === 49) foreign++; }
  const f = SEEN / LONG, W = Math.round(w / f), H = Math.round(h / f), o = [];
  for (let y = 0; y < H; y++) for (let u = 0; u < W; u++) { const n = new Array(all.length).fill(0); for (let a = 0; a < f; a++) for (let b = 0; b < f; b++) { const at = Math.min(h - 1, Math.floor(y * f + a)) * w + Math.min(w - 1, Math.floor(u * f + b)); n[c[at]] += c[at] ? 1.15 : 1; } o.push(n.indexOf(Math.max(...n))); }
  return { foreign: foreign / c.length, w: W, h: H, c: o };
}, { svg, paints, SEEN, LONG });

const files = [...readdirSync(here('questions')).filter((f) => f.endsWith('.ts') && f !== 'index.ts' && !f.endsWith('.test.ts')).map((f) => f), ...['en'].flatMap((l) => readdirSync(here(`questions/${l}`)).filter((f) => f.startsWith('own-')).map((f) => `${l}/${f}`))];
let wrong = 0;
const cards = [];
for (const file of files) {
  const name = file.replace(/\.ts$/, ''), out = here(`originals/${name.replace('/', '-')}.json`);
  if (which.length && !which.includes(name)) continue;
  const signs = Object.values(await load(`questions/${file}`)).flat().filter((s) => s && typeof s === 'object' && 'paints' in s), old = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : {}, next = {};
  for (const sign of signs) {
    const say = (what) => { wrong++; console.log(`${sign.id}: ${what}`); }, path = here(`signs/${sign.id}.svg`);
    if (!existsSync(path)) { say(`signs/${sign.id}.svg is missing`); continue; }
    const svg = readFileSync(path, 'utf8'), key = keyOf(sign, svg);
    if (svg.length > 12_000) say(`the SVG has ${svg.length} letters, at most 12000: simplify the paths`);
    const bad = /<(text|image|style|script|filter|mask|linearGradient|radialGradient|foreignObject|use|animate)\b|\bon\w+=|https?:\/\/(?!www\.w3\.org)|opacity/i.exec(svg);
    if (bad) say(`the SVG has ${bad[0]}: only plain shapes with one colour each`);
    if (!/<svg[^>]*\bwidth="\d+"[^>]*\bheight="\d+"|<svg[^>]*\bheight="\d+"[^>]*\bwidth="\d+"/.test(svg) || !/viewBox=/.test(svg)) say('the svg element needs width and height in whole numbers and a viewBox');
    if (old[sign.id]?.hash === key && !again && !sheet) { next[sign.id] = old[sign.id]; continue; }
    const seen = await look(svg, sign.paints);
    if (seen.error) { say(seen.error); continue; }
    if (seen.foreign > 0.0004) say(`${(seen.foreign * 100).toFixed(2)} % of it is in a colour that is neither white nor in paints`);
    const raw = { w: seen.w, h: seen.h, c: Uint8Array.from(seen.c) }, ink = raw.c.filter((v) => v).length;
    sign.paints.forEach((p, k) => { const share = raw.c.filter((v) => v === k + 1).length / (sign.paper ? raw.c.length : ink); if (share < 0.012) say(`${p} is only ${(share * 100).toFixed(1)} % of it: leave it out, nobody can draw that`); });
    if (sign.paper && Math.abs(raw.w / raw.h - sign.paper[0] / sign.paper[1]) > 0.02) say(`the SVG is ${raw.w} to ${raw.h}, paper says ${sign.paper.join(' to ')}`);
    const grid = sign.paper ? whitened(raw, sign.paints.length) : raw, n = paintsOf(sign);
    const mere = sign.paper ? range(n).map((k) => drawn(raw.w, raw.h, () => k + 1)) : blunt(n), good = [3, 11, 29].map((seed) => (sign.paper ? shaken(grid, 0.06, seed, true) : shaken(padded(grid), 0.06, seed, false)));
    // No comparison without colours on paper: all of it is painted, so without colours every drawing is the same full sheet
    // and none for a sign that is a mere box or circle without its colours: anybody would get points for that shape alone
    const shape = n > 1 && !sign.paper ? marksOf(plain(grid), 1, mere.map(plain), good.map(plain)) : null;
    const made = { hash: key, w: grid.w, h: grid.h, runs: pack(grid.c), marks: marksOf(grid, n, mere, good, !!sign.paper), ...(shape && shape.zero < MERE * shape.full ? { plain: shape } : {}) };
    next[sign.id] = made;
    const original = { grid, paints: n, marks: made.marks, sheet: !!sign.paper, plain: made.plain }, of = (g) => score(original, g).points,
      // One colour alone gets nothing on paper, one colour and a dot must not get much either
      dotted = (k) => drawn(raw.w, raw.h, (u, v) => (Math.hypot(u + 0.4, v - 0.4) < 0.05 ? (k % n) + 1 : k)), best = Math.max(...(sign.paper ? range(n).map((k) => dotted(k + 1)) : mere).map(of)), hands = [5, 17, 23].map((seed) => of(sign.paper ? shaken(grid, 0.035, seed, true) : shaken(padded(grid), 0.035, seed, false))), poor = shaken(sign.paper ? grid : padded(grid), 0.12, 7, !!sign.paper);
    if (best > 45) say(`somebody without any idea gets ${best} points for a mere box or circle: too plain`);
    if (Math.min(...hands) < 45) say(`a good but shaking hand gets only ${hands.join(', ')} points: too fine or too thin`);
    cards.push({ id: sign.id, text: sign.text, svg, paints: sign.paints, w: grid.w, h: grid.h, c: Array.from(raw.c), note: `box ${best}, good hand ${hands.join(' ')}, poor hand ${of(poor)}` });
  }
  writeFileSync(out, `{\n${Object.keys(next).sort().map((id) => `${JSON.stringify(id)}: ${JSON.stringify(next[id])}`).join(',\n')}\n}\n`);
  console.log(`${name}: ${signs.length} signs`);
}
if (sheet) {
  await page.setViewportSize({ width: 1500, height: 900 });
  await page.setContent(`<style>body{margin:0;background:#ccc;font:15px sans-serif;display:grid;grid-template-columns:repeat(6,1fr);gap:6px;padding:6px;grid-auto-rows:max-content}div{background:#fff;padding:6px;overflow:hidden}svg,canvas{width:108px;height:108px;object-fit:contain;vertical-align:top;border:1px solid #eee}i{display:inline-block;width:18px;height:18px;border:1px solid #999}small{display:block;color:#555}</style>`);
  await page.evaluate((cards) => { for (const k of cards) {
    const div = document.createElement('div'), canvas = document.createElement('canvas'), image = new Image(), paint = ['#ffffff', ...k.paints].map((p) => [1, 3, 5].map((i) => parseInt(p.slice(i, i + 2), 16)));
    image.src = `data:image/svg+xml,${encodeURIComponent(k.svg)}`; image.style.cssText = 'width:108px;height:108px;object-fit:contain;border:1px solid #eee';
    canvas.width = k.w; canvas.height = k.h; const x = canvas.getContext('2d'), d = x.createImageData(k.w, k.h); k.c.forEach((v, i) => { const [r, g, b] = paint[v] ?? [255, 255, 255]; d.data.set([r, g, b, 255], i * 4); }); x.putImageData(d, 0, 0);
    const b = document.createElement('b'), s = document.createElement('small'); b.textContent = k.text; s.textContent = `${k.id}: ${k.note}`; div.append(image, canvas, ' '); for (const p of k.paints) { const i = document.createElement('i'); i.style.background = p; div.append(i); } div.append(document.createElement('br'), b, s); document.body.append(div);
  } }, cards);
  await page.waitForTimeout(300);
  await page.screenshot({ path: sheet, fullPage: true });
}
await browser.close(); await server.close();
if (wrong) { console.log(`${wrong} things to put right`); process.exitCode = 1; }
