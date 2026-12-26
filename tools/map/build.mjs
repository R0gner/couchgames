/**
 * Makes the data of the map from Natural Earth (public domain, https://www.naturalearthdata.com).
 *
 *   node tools/map/build.mjs <folder>
 *
 * The folder has these files from https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson:
 * ne_50m_land, ne_50m_lakes, ne_50m_admin_0_boundary_lines_land, ne_50m_admin_0_countries (.geojson).
 */
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { box, grid, lines, polygons, reader } from './shapes.mjs';

const features = reader(process.argv[2]), out = new URL('../../games/guess/map/', import.meta.url);
const { areas, strokes, degrees } = grid(65536);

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
