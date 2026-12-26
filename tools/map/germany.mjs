/**
 * Makes the map of Germany from Natural Earth (public domain, https://www.naturalearthdata.com).
 *
 *   node tools/map/germany.mjs <folder>
 *
 * The folder has these files from https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson, all ne_10m_ and .geojson:
 * land, lakes, rivers_lake_centerlines, rivers_europe, admin_0_countries_deu, admin_0_boundary_lines_land,
 * admin_1_states_provinces, admin_1_states_provinces_lines.
 */
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { box, clipAreas, clipLines, grid, lines, polygons, reader } from './shapes.mjs';

const read = reader(process.argv[2]), features = name => read(`ne_10m_${name}`), out = new URL('../../games/guess/map/', import.meta.url);
const { areas, strokes, degrees } = grid(65536 * 8);

/** Neighbours as far as a wide screen shows them */
const AROUND = [-12, 42, 33, 60];
const RIVERS = /^(Rhein|Rhine?|Elbe|Donau|Danube|Weser|Main|Mosel|Oder|Ems|Inn|Neckar|Saale|Spree|Isar|Fulda|Werra|Havel|Aller)$/;
const exact = degrees(0.006), about = degrees(0.03);

const own = p => p.ADM0_A3 ?? p.adm0_a3;
const rivers = [...features('rivers_lake_centerlines'), ...features('rivers_europe')].filter(f => f.geometry && RIVERS.test(f.properties.name ?? ''));
const data = {
  land: areas(clipAreas(polygons(features('land')), AROUND), about, degrees(0.05)),
  lakes: areas(clipAreas(polygons(features('lakes')), AROUND), exact, degrees(0.12)),
  germany: areas(polygons(features('admin_0_countries_deu').filter(f => own(f.properties) === 'DEU')), exact, 0),
  borders: strokes(clipLines(lines(features('admin_0_boundary_lines_land')), AROUND), about),
  states: strokes(lines(features('admin_1_states_provinces_lines').filter(f => own(f.properties) === 'DEU')), exact),
  rivers: strokes(clipLines(lines(rivers), [2, 45, 20, 56]), exact),
};
const text = `/** Made by tools/map/germany.mjs from Natural Earth (public domain). Do not change by hand. */\n${
  Object.entries(data).map(([name, value]) => `export const ${name} = ${JSON.stringify(value)};\n`).join('')}`;
writeFileSync(new URL('germany.ts', out), text);
for (const [name, value] of Object.entries(data)) console.log(name, value.length);
console.log('germany.ts', text.length, 'compressed', gzipSync(text).length);

const states = features('admin_1_states_provinces').filter(f => own(f.properties) === 'DEU').map(f => {
  const p = f.properties, wide = Math.max(...polygons([f]).map(rings => { const b = box(rings[0]); return b.right - b.left; }));
  return { wide, line: JSON.stringify([p.name_de.replace('Freie Hansestadt ', ''), +p.latitude.toFixed(2), +p.longitude.toFixed(2), +wide.toFixed(1)]) };
}).sort((a, b) => b.wide - a.wide);
writeFileSync(new URL('texts/states.de.ts', out), `/** Made by tools/map/germany.mjs from Natural Earth (public domain): name, lat, lon, width in degrees */\n`
  + `export const STATES: readonly (readonly [string, number, number, number])[] = [\n${states.map(n => `  ${n.line},\n`).join('')}];\n`);
