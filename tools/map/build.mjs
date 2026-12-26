/**
 * Makes the data of the map from Natural Earth (public domain, https://www.naturalearthdata.com).
 *
 *   node tools/map/build.mjs <folder>
 *
 * The folder has these files from https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson:
 * ne_50m_land, ne_50m_lakes, ne_50m_admin_0_boundary_lines_land, ne_50m_admin_0_countries (.geojson).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';

const from = process.argv[2];
if (!from) throw new Error('Which folder has the files of Natural Earth?');
const out = new URL('../../games/guess/map/', import.meta.url);
const features = name => JSON.parse(readFileSync(join(from, `${name}.geojson`), 'utf8')).features;

/** Whole numbers from 0 to SIZE around the world, in the projection of geo.ts */
const SIZE = 65536;
const rad = Math.PI / 180;
const project = ([lon, lat]) => {
  const y = 0.5 - Math.log(Math.tan(Math.PI / 4 + Math.max(-85, Math.min(85, lat)) * rad / 2)) / (2 * Math.PI);
  return [(lon + 180) / 360 * SIZE, y * SIZE];
};
const degrees = n => n / 360 * SIZE;

/** Douglas-Peucker */
const simplify = (points, tolerance) => {
  if (points.length < 3) return points;
  const keep = new Uint8Array(points.length), stack = [[0, points.length - 1]];
  keep[0] = keep[points.length - 1] = 1;
  while (stack.length) {
    const [a, b] = stack.pop(), [ax, ay] = points[a], dx = points[b][0] - ax, dy = points[b][1] - ay, long = dx * dx + dy * dy;
    let most = tolerance * tolerance, at = 0;
    for (let i = a + 1; i < b; i++) {
      const px = points[i][0] - ax, py = points[i][1] - ay;
      const t = long ? Math.max(0, Math.min(1, (px * dx + py * dy) / long)) : 0;
      const away = (px - t * dx) ** 2 + (py - t * dy) ** 2;
      if (away > most) { most = away; at = i; }
    }
    if (at) { keep[at] = 1; stack.push([a, at], [at, b]); }
  }
  return points.filter((_, i) => keep[i]);
};
/** A ring starts and ends at the same point, so it is simplified in two halves */
const simplifyRing = (points, tolerance) => {
  let far = 0, most = 0;
  points.forEach(([x, y], i) => {
    const away = (x - points[0][0]) ** 2 + (y - points[0][1]) ** 2;
    if (away > most) { most = away; far = i; }
  });
  return [...simplify(points.slice(0, far + 1), tolerance), ...simplify(points.slice(far), tolerance).slice(1)];
};

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
/** Steps from point to point, five bits per letter, the sixth says that more follow */
const encode = points => {
  let text = '', x = 0, y = 0;
  const put = n => {
    let rest = n < 0 ? -n * 2 - 1 : n * 2;
    while (rest > 31) { text += LETTERS[32 | (rest & 31)]; rest >>>= 5; }
    text += LETTERS[rest];
  };
  for (const [px, py] of points) { put(px - x); put(py - y); x = px; y = py; }
  return text;
};
const round = points => points.map(([x, y]) => [Math.round(x), Math.round(y)])
  .filter(([x, y], i, all) => !i || x !== all[i - 1][0] || y !== all[i - 1][1]);

const box = points => {
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
};
const extent = points => { const b = box(points); return Math.max(b.right - b.left, b.bottom - b.top); };

const polygons = list => list.flatMap(({ geometry: g }) => g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
const lines = list => list.flatMap(({ geometry: g }) => g.type === 'LineString' ? [g.coordinates] : g.coordinates);

/** One polygon per line, its rings with a space in between */
const areas = (list, tolerance, smallest) => list
  .map(rings => rings.map(ring => ring.map(project)).filter((ring, i) => !i || extent(ring) >= smallest))
  .filter(rings => extent(rings[0]) >= smallest)
  .map(rings => rings.map(ring => round(simplifyRing(ring, tolerance))).filter(ring => ring.length > 3).map(encode).join(' '))
  .filter(Boolean).join('\n');
const strokes = (list, tolerance) => list
  .map(line => round(simplify(line.map(project), tolerance))).filter(line => line.length > 1).map(encode).join('\n');

/** Nobody takes photos there, and it would be the largest thing on the map */
const antarctica = rings => Math.max(...rings[0].map(p => p[1])) < -60;
const land = polygons(features('ne_50m_land')).filter(rings => !antarctica(rings));
const lakes = polygons(features('ne_50m_lakes'));
const borders = lines(features('ne_50m_admin_0_boundary_lines_land'));

const fine = degrees(0.045), coarse = degrees(0.2);
const data = {
  land: areas(land, fine, 0), lakes: areas(lakes, fine, degrees(0.6)), borders: strokes(borders, fine),
  roughLand: areas(land, coarse, degrees(0.4)), roughLakes: areas(lakes, coarse, degrees(2)), roughBorders: strokes(borders, coarse),
};
const text = `/** Made by tools/map/build.mjs from Natural Earth (public domain). Do not change by hand. */\n${
  Object.entries(data).map(([name, value]) => `export const ${name} = ${JSON.stringify(value)};\n`).join('')}`;
writeFileSync(new URL('data.ts', out), text);
console.log('data.ts', text.length, 'compressed', gzipSync(text).length);

/** Name, where it stands, and how wide the largest part of the country is, in degrees */
const names = features('ne_50m_admin_0_countries').filter(f => f.properties.NAME_DE && f.properties.LABEL_Y > -60).map(f => {
  const p = f.properties;
  const wide = Math.max(...polygons([f]).map(rings => { const b = box(rings[0]); return b.right - b.left; }));
  return { rank: p.LABELRANK, wide, line: JSON.stringify([p.NAME_DE, +p.LABEL_Y.toFixed(1), +p.LABEL_X.toFixed(1), +wide.toFixed(1)]) };
}).sort((a, b) => a.rank - b.rank || b.wide - a.wide);
const german = `/** Made by tools/map/build.mjs from Natural Earth (public domain): name, lat, lon, width in degrees. The most important ones first. */\n`
  + `export const COUNTRIES: readonly (readonly [string, number, number, number])[] = [\n${names.map(n => `  ${n.line},\n`).join('')}];\n`;
writeFileSync(new URL('texts/countries.de.ts', out), german);
console.log('countries', names.length, 'compressed', gzipSync(german).length);
