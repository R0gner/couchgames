/**
 * Makes the data of the map from Natural Earth (public domain, https://www.naturalearthdata.com).
 *
 *   node tools/map/build.mjs <folder>
 *
 * The folder has these files from https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson:
 * ne_50m_lakes, ne_50m_admin_0_countries (.geojson).
 *
 * Countries that touch each other share the line between them (an arc), so there is no gap when they are simplified, and every line is there once.
 */
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { box, encode, grid, polygons, reader, round, simplify, simplifyRing } from './shapes.mjs';

const features = reader(process.argv[2]), out = new URL('../../games/guess/map/', import.meta.url);
const { project, areas, degrees } = grid(65536);

/** What belongs together. Parts without a code of their own go to the country that nearly all others count them to. */
const CODES = { CYN: 'CY', SOL: 'SO', KAS: 'IN' };
const code = p => CODES[p.ADM0_A3] ?? p.ISO_A2_EH;
/** Natural Earth counts the Crimea to Russia */
const isCrimea = ring => { const xs = ring.map(p => p[0]), ys = ring.map(p => p[1]); return Math.min(...xs) > 32 && Math.max(...xs) < 37 && Math.min(...ys) > 44 && Math.max(...ys) < 46.5; };

/** Nobody takes photos in the Antarctic, and it would be the largest thing on the map */
const countries = features('ne_50m_admin_0_countries').filter(f => f.properties.ADM0_A3 !== 'ATA');
const rings = countries.flatMap(f => polygons([f]).map(rings => ({
  code: code(f.properties) === 'RU' && isCrimea(rings[0]) ? 'UA' : code(f.properties),
  rings: rings.map(ring => round(ring.map(project)).slice(0, -1)).filter(ring => ring.length > 2),
}))).filter(p => p.rings.length);

const key = ([x, y]) => x * 65537 + y, neighbours = new Map();
for (const { rings: list } of rings) for (const ring of list) ring.forEach((p, i) => {
  const set = neighbours.get(key(p)) ?? neighbours.set(key(p), new Set()).get(key(p));
  set.add(key(ring[(i || ring.length) - 1])).add(key(ring[(i + 1) % ring.length]));
});
const isJunction = p => neighbours.get(key(p)).size !== 2;

const arcs = [], known = new Map();
/** The number of an arc, or the same below zero (-1 - n) if it goes the other way */
const arc = (points, owner) => {
  const there = points.map(key).join(), back = points.map(key).reverse().join();
  for (const [name, n] of [[there, known.get(there)], [back, known.get(back)]]) if (n !== undefined) {
    arcs[n].owners.push(owner);
    return name === there ? n : -1 - n;
  }
  known.set(there, arcs.length);
  arcs.push({ points, owners: [owner] });
  return arcs.length - 1;
};
const cut = (ring, owner) => {
  let start = ring.findIndex(isJunction);
  const island = start < 0;
  // An island always begins at the same point, so that the hole around it finds the same arc
  if (island) start = ring.reduce((best, p, i) => key(p) < key(ring[best]) ? i : best, 0);
  const turned = [...ring.slice(start), ...ring.slice(0, start), ring[start]], parts = [];
  let part = [turned[0]];
  for (const p of turned.slice(1)) {
    part.push(p);
    if (!island && isJunction(p)) { parts.push(part); part = [p]; }
  }
  if (part.length > 1) parts.push(part);
  return parts.map(points => arc(points, owner));
};
const shapes = rings.map(({ code, rings }) => ({ code, rings: rings.map(ring => cut(ring, code)) }));

/** Coasts first, then borders, then lines within one country */
const sort = ({ owners }) => owners.length === 1 ? 0 : owners.some(o => o !== owners[0]) ? 1 : 2;
const order = arcs.map((_, i) => i).sort((a, b) => sort(arcs[a]) - sort(arcs[b]) || a - b), place = [];
order.forEach((old, now) => { place[old] = now; });
const renamed = n => n < 0 ? -1 - place[-1 - n] : place[n];
const count = n => arcs.filter(a => sort(a) === n).length;

const fine = degrees(0.045), coarse = degrees(0.2), lakes = polygons(features('ne_50m_lakes'));
const encoded = tolerance => order.map(i => {
  const { points } = arcs[i], closed = key(points[0]) === key(points[points.length - 1]);
  return encode((closed ? simplifyRing : simplify)(points, tolerance));
}).join('\n');
const data = {
  arcs: encoded(fine), roughArcs: encoded(coarse),
  areas: shapes.map(({ code, rings }) => [code, ...rings.map(ring => ring.map(renamed).join())].join(' ')).join('\n'),
  coasts: count(0), borders: count(1),
  lakes: areas(lakes, fine, degrees(0.6)), roughLakes: areas(lakes, coarse, degrees(2)),
};
const text = `/** Made by tools/map/build.mjs from Natural Earth (public domain). Do not change by hand. */\n${
  Object.entries(data).map(([name, value]) => `export const ${name} = ${JSON.stringify(value)};\n`).join('')}`;
writeFileSync(new URL('data.ts', out), text);
console.log('data.ts', text.length, 'compressed', gzipSync(text).length, 'arcs', [0, 1, 2].map(count));

/** Name, where it stands, how wide the largest part of the country is, in degrees, and the code */
const names = countries.filter(f => f.properties.NAME_DE).map(f => {
  const p = f.properties;
  const wide = Math.max(...polygons([f]).map(rings => { const b = box(rings[0]); return b.right - b.left; }));
  const own = p.ISO_A2_EH === code(p) ? 0 : 1;
  return { own, rank: p.LABELRANK, wide, line: JSON.stringify([p.NAME_DE, +p.LABEL_Y.toFixed(1), +p.LABEL_X.toFixed(1), +wide.toFixed(1), code(p)]) };
}).sort((a, b) => a.own - b.own || a.rank - b.rank || b.wide - a.wide);
const german = `/** Made by tools/map/build.mjs from Natural Earth (public domain): name, lat, lon, width in degrees, ISO 3166 alpha-2. The most important ones first. */\n`
  + `export const COUNTRIES: readonly (readonly [string, number, number, number, string])[] = [\n${names.map(n => `  ${n.line},\n`).join('')}];\n`;
writeFileSync(new URL('texts/countries.de.ts', out), german);
console.log('countries', names.length, 'compressed', gzipSync(german).length);
