/** The sums behind the map. No DOM. */

export interface Place { lat: number; lon: number }
export interface Point { x: number; y: number }
/** What is in the middle, and how many pixels the whole way around the world is wide */
export interface View extends Point { scale: number }
export interface Size { width: number; height: number }

const RAD = Math.PI / 180, EARTH = 6371;

/**
 * Mercator, 0 to 1 from the date line eastwards and from north to south. Every country keeps its shape,
 * looks as in the maps on every phone, and Europe is large. That Greenland is too large does not matter here.
 */
export const project = ({ lat, lon }: Place): Point => ({
  x: wrap((lon + 180) / 360),
  y: 0.5 - Math.log(Math.tan(Math.PI / 4 + Math.max(-85, Math.min(85, lat)) * RAD / 2)) / (2 * Math.PI),
});

export const unproject = ({ x, y }: Point): Place => ({
  lat: (2 * Math.atan(Math.exp((0.5 - y) * 2 * Math.PI)) - Math.PI / 2) / RAD,
  lon: wrap(x) * 360 - 180,
});

const wrap = (x: number) => x - Math.floor(x);

/** Shortest way over the sphere in km */
export const distance = (a: Place, b: Place): number => {
  const h = Math.sin((b.lat - a.lat) * RAD / 2) ** 2
    + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin((b.lon - a.lon) * RAD / 2) ** 2;
  return 2 * EARTH * Math.asin(Math.min(1, Math.sqrt(h)));
};

/** The world goes on after the date line. This is the copy of x that is closest to another place. */
export const near = (x: number, to: number): number => x - Math.round(x - to);

export const toScreen = (p: Point, view: View, size: Size): Point => ({
  x: size.width / 2 + (near(p.x, view.x) - view.x) * view.scale,
  y: size.height / 2 + (p.y - view.y) * view.scale,
});

export const fromScreen = (p: Point, view: View, size: Size): Point => ({
  x: view.x + (p.x - size.width / 2) / view.scale,
  y: view.y + (p.y - size.height / 2) / view.scale,
});

/** Which map: what of it has to be visible at first, and where it ends. In the units of project(). */
export interface Region {
  first: Box;
  limits: Box;
  /** It has no beginning and no end from west to east */
  round: boolean;
  /** Pixels per degree at most, and so many degrees on the shorter side of the phone after the first tap */
  closest: number;
  tapped: number;
  /** The TV shows at least so many degrees */
  least: number;
}
export interface Box { left: number; right: number; top: number; bottom: number }
export type MapName = 'world' | 'germany';

const box = (west: number, south: number, east: number, north: number): Box => {
  const a = project({ lat: north, lon: west }), b = project({ lat: south, lon: east });
  return { left: a.x, right: b.x, top: a.y, bottom: b.y };
};
/** From the Bering Strait to the Bering Strait, so that the date line cuts no country. */
const START = project({ lat: 0, lon: -169 }).x;
const around = (south: number, north: number): Box => ({ ...box(0, south, 0, north), left: START, right: START + 1 });

export const REGIONS: Readonly<Record<MapName, Region>> = {
  // Beyond the limits there is only sea
  world: { first: around(-48, 72), limits: around(-60, 84), round: true, closest: 40, tapped: 45, least: 24 },
  germany: { first: box(5.6, 47.1, 15.3, 55.2), limits: box(5.2, 46.9, 15.7, 55.4), round: false, closest: 160, tapped: 4.5, least: 5 },
};
const WORLD = REGIONS.world;

/** Everything of a map that has to be visible at first */
export const world = (size: Size, region = WORLD): View => {
  const { left, right, top, bottom } = region.first;
  return clampView({ x: (left + right) / 2, y: (top + bottom) / 2, scale: Math.min(size.width / (right - left), size.height / (bottom - top)) }, size, region);
};

/** The middle, so that nothing beyond the limits is visible, or as little as possible */
const held = (at: number, visible: number, from: number, to: number): number =>
  visible >= to - from ? (from + to) / 2 : Math.max(from + visible / 2, Math.min(to - visible / 2, at));

/** Not beyond the limits */
export const clampView = (view: View, size: Size, { limits, round } = WORLD): View => ({
  x: round ? wrap(view.x) : held(view.x, size.width / view.scale, limits.left, limits.right),
  y: held(view.y, size.height / view.scale, limits.top, limits.bottom),
  scale: view.scale,
});

/** false: there is nothing to tap */
export const onMap = (p: Point, { limits, round } = WORLD): boolean =>
  p.y >= limits.top && p.y <= limits.bottom && (round || p.x >= limits.left && p.x <= limits.right);

/** Another scale, with one point of the screen staying where it is */
export const zoomAt = (view: View, scale: number, at: Point, size: Size, region = WORLD): View => {
  const p = fromScreen(at, view, size);
  return clampView({ x: p.x - (at.x - size.width / 2) / scale, y: p.y - (at.y - size.height / 2) / scale, scale }, size, region);
};

/** On the way from one view to another, t from 0 to 1. Goes the short way around the world, and what stays visible moves in a straight line. */
export const between = (from: View, to: View, t: number): View => {
  if (t <= 0) return from;
  if (t >= 1) return to;
  const scale = from.scale * (to.scale / from.scale) ** t, start = near(from.x, to.x);
  const same = Math.abs(to.scale / from.scale - 1) < 0.001;
  const left = same ? 1 - t : (1 / scale - 1 / to.scale) / (1 / from.scale - 1 / to.scale);
  return { x: to.x + (start - to.x) * left, y: to.y + (from.y - to.y) * left, scale };
};

/** Free space around the points, in pixels */
export interface Margin { x: number; y: number }

/** The part of the map that shows all points, over the date line if that is shorter. At least so many degrees wide. */
export const fit = (points: readonly Point[], size: Size, margin: Margin, degrees: number, region = WORLD): View => {
  if (!points.length) return world(size, region);
  const xs = points.map(p => wrap(p.x)).sort((a, b) => a - b);
  // The widest empty stretch is what may be missing
  let start = 0, widest = -1;
  xs.forEach((x, i) => {
    const gap = x - (i ? xs[i - 1]! : xs[xs.length - 1]! - 1);
    if (gap > widest) { widest = gap; start = i; }
  });
  const left = xs[start]!, wide = 1 - widest;
  const ys = points.map(p => p.y), top = Math.min(...ys), high = Math.max(...ys) - top;
  const scale = Math.min(
    size.width * 360 / degrees,
    wide > 0 ? (size.width - 2 * margin.x) / wide : Infinity,
    high > 0 ? (size.height - 2 * margin.y) / high : Infinity,
  );
  // Never smaller than the whole map
  return clampView({ x: left + wide / 2, y: top + high / 2, scale: Math.max(world(size, region).scale, scale) }, size, region);
};

/**
 * The lines from a guess to the answer on the screen, the short way. If that leads out of the picture on one side,
 * it comes in again on the other, so there are two of them.
 */
export const ways = (guess: Point, answer: Point, view: View, size: Size): [Point, Point][] => {
  const a = toScreen(guess, view, size), b = toScreen(answer, view, size), around = view.scale;
  if (Math.abs(b.x - a.x) <= around / 2) return [[a, b]];
  const step = b.x > a.x ? -around : around;
  return [[a, { x: b.x + step, y: b.y }], [{ x: a.x - step, y: a.y }, b]];
};

/** For the map of Germany: 50 km off is 76, 150 km 43, 400 km 11 */
export const townPoints = (km: number): number => 100 * Math.exp(-km / 180);
