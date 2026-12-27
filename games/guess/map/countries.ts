/** Which country is where, and how far one is from another. No DOM. */
import type { Language } from '../../../frame/content';
import { fineWorld, roughWorld, SIZE, type Line } from './decode';
import { distance, near, project, unproject, type Box, type Place, type Point } from './geo';
import { language as spoken } from '../../../frame/texts/language';
import { textsIn } from './texts/index';
import { COUNTRIES } from './texts/countries.de';

/** Twice for a country in parts, the main one comes first */
const entries = new Map(COUNTRIES.slice().reverse().map(entry => [entry[4], entry]));

/** Check of what comes from a browser */
export const isCountry = (value: unknown): value is string => typeof value === 'string' && entries.has(value);
/** What it is called on the map. german: its name in countries.de.ts */
export const shownName = (german: string, language: Language = spoken()): string => textsIn[language].SHORT[german] ?? german;
export const countryName = (code: string, language?: Language): string => shownName(entries.get(code)?.[0] ?? '', language);
/** Where its name stands */
export const countryPlace = (code: string): Place => { const [, lat, lon] = entries.get(code)!; return { lat, lon }; };

const boxOf = (ring: Line): Box => {
  const box = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
  for (let i = 0; i < ring.length; i += 2) {
    box.left = Math.min(box.left, ring[i]!); box.right = Math.max(box.right, ring[i]!);
    box.top = Math.min(box.top, ring[i + 1]!); box.bottom = Math.max(box.bottom, ring[i + 1]!);
  }
  return box;
};
const join = (a: Box, b: Box): Box =>
  ({ left: Math.min(a.left, b.left), right: Math.max(a.right, b.right), top: Math.min(a.top, b.top), bottom: Math.max(a.bottom, b.bottom) });
const apart = (a: Box, b: Box) => Math.max(a.left - b.right, b.left - a.right, a.top - b.bottom, b.top - a.bottom);
const size = (b: Box) => (b.right - b.left) * (b.bottom - b.top);

/** Islands this close still belong to the main part, 3 degrees. Alaska, Hawaii, the Canary Islands and French Guiana do not. */
const CLOSE = 3 / 360 * SIZE;
const mainParts = (rings: Line[]): Line[] => {
  const all = rings.map(ring => ({ ring, box: boxOf(ring) })).sort((a, b) => size(b.box) - size(a.box));
  const main = all.splice(0, 1);
  for (let i = 0; i < main.length; i++) for (let k = all.length - 1; k >= 0; k--)
    if (apart(main[i]!.box, all[k]!.box) < CLOSE) main.push(...all.splice(k, 1));
  return main.map(p => p.ring);
};
const cache = <T>(make: (code: string) => T) => {
  const made = new Map<string, T>();
  return (code: string): T => { if (!made.has(code)) made.set(code, make(code)); return made.get(code)!; };
};
const outer = (world: ReturnType<typeof fineWorld>, code: string) => world.areas.filter(a => a.code === code).map(a => a.rings[0]!);
const fineMain = cache(code => mainParts(outer(fineWorld(), code)));
const roughMain = cache(code => mainParts(outer(roughWorld(), code)));

/** Around the main part, in the units of project() */
export const countryBox = cache((code): Box => {
  const box = roughMain(code).map(boxOf).reduce(join);
  return { left: box.left / SIZE, right: box.right / SIZE, top: box.top / SIZE, bottom: box.bottom / SIZE };
});

const inside = (rings: Line[], x: number, y: number): boolean => {
  let odd = false;
  for (const ring of rings) for (let i = 0, k = ring.length - 2; i < ring.length; k = i, i += 2) {
    const ay = ring[i + 1]!, by = ring[k + 1]!;
    if (ay > y !== by > y && x < ring[i]! + (y - ay) / (by - ay) * (ring[k]! - ring[i]!)) odd = !odd;
  }
  return odd;
};
/** To the nearest line of a ring */
const toRing = (ring: Line, x: number, y: number): number => {
  let least = Infinity;
  for (let i = 0; i + 3 < ring.length; i += 2) {
    const ax = ring[i]!, ay = ring[i + 1]!, dx = ring[i + 2]! - ax, dy = ring[i + 3]! - ay, long = dx * dx + dy * dy;
    const t = long ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / long)) : 0;
    least = Math.min(least, Math.hypot(ax + t * dx - x, ay + t * dy - y));
  }
  return least;
};

/** The country below a finger. reach: so far away from the finger still counts, for small countries and in the sea, in the units of project(). */
export const countryAt = (p: Point, reach: number): string | null => {
  const x = near(p.x, 0.5) * SIZE, y = p.y * SIZE, far = reach * SIZE, { areas } = fineWorld();
  const hit = areas.find(a => { const b = boxOf(a.rings[0]!); return x >= b.left && x <= b.right && y >= b.top && y <= b.bottom && inside(a.rings, x, y); })?.code;
  const small = (code: string) => { const b = countryBox(code); return Math.max(b.right - b.left, b.bottom - b.top) < reach * 2; };
  if (hit && small(hit)) return hit;
  let best: string | null = hit ?? null, least = hit ? far / 2 : far;
  for (const { code, rings } of areas) {
    const b = boxOf(rings[0]!);
    if (code === hit || !entries.has(code) || apart(b, { left: x, right: x, top: y, bottom: y }) > least || hit && !small(code)) continue;
    const away = toRing(rings[0]!, x, y);
    if (away < least) { least = away; best = code; }
  }
  return best && entries.has(best) ? best : null;
};

/** Also the borders of what lies inside, like Lesotho */
const withHoles = cache(code => roughWorld().areas.filter(a => roughMain(code).includes(a.rings[0]!)).flatMap(a => a.rings));

/** Between the borders in km, 0 for neighbours. Only the main parts count. */
export const borderDistance = (a: string, b: string): number => {
  if (a === b) return 0;
  const [one, two] = [a, b].map(code => withHoles(code).flatMap(ring => {
    const places: (Place & Point)[] = [];
    for (let i = 0; i < ring.length; i += 2) {
      const p = { x: ring[i]! / SIZE, y: ring[i + 1]! / SIZE };
      places.push({ ...p, ...unproject(p) });
    }
    return places;
  })) as [(Place & Point)[], (Place & Point)[]];
  const shared = new Set(two.map(p => `${p.x} ${p.y}`));
  if (one.some(p => shared.has(`${p.x} ${p.y}`))) return 0;
  let least = Infinity;
  for (const p of one) for (const q of two) least = Math.min(least, distance(p, q));
  return least;
};

/** Right is 100, a neighbour 60, 1000 km between the borders 31, the other side of the world nothing */
export const countryPoints = (answer: string, guess: string): number =>
  answer === guess ? 100 : 60 * Math.exp(-borderDistance(answer, guess) / 1500);

/** The outline as the path of an SVG with this viewBox. Only the main part, without neighbours. */
export const outline = (code: string): { path: string; viewBox: string } => {
  const rings = fineMain(code), box = rings.map(boxOf).reduce(join), wide = Math.max(box.right - box.left, box.bottom - box.top);
  const scale = 1000 / wide, at = (n: number, from: number) => ((n - from) * scale).toFixed(1);
  const path = rings.map(ring => {
    let text = '';
    for (let i = 0; i < ring.length; i += 2) text += `${i ? 'L' : 'M'}${at(ring[i]!, box.left)} ${at(ring[i + 1]!, box.top)}`;
    return `${text}Z`;
  }).join('');
  return { path, viewBox: `-20 -20 ${Math.round((box.right - box.left) * scale) + 40} ${Math.round((box.bottom - box.top) * scale) + 40}` };
};

/** The point on the map that belongs to a country */
export const countryPoint = (code: string): Point => project(countryPlace(code));
