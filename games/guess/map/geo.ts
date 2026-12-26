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

/** There is only sea beyond it, the map does not go there */
export const TOP = project({ lat: 84, lon: 0 }).y, BOTTOM = project({ lat: -60, lon: 0 }).y;
/** All that has to be visible of a whole world. The middle is chosen so that the date line cuts no country. */
const FIRST_TOP = project({ lat: 72, lon: 0 }).y, FIRST_BOTTOM = project({ lat: -48, lon: 0 }).y, MIDDLE = project({ lat: 0, lon: 11 }).x;

export const world = (size: Size): View =>
  clampView({ x: MIDDLE, y: (FIRST_TOP + FIRST_BOTTOM) / 2, scale: Math.min(size.width, size.height / (FIRST_BOTTOM - FIRST_TOP)) }, size);

/** Not beyond the poles */
export const clampView = (view: View, size: Size): View => {
  const half = size.height / 2 / view.scale;
  const y = half * 2 >= BOTTOM - TOP ? (TOP + BOTTOM) / 2 : Math.max(TOP + half, Math.min(BOTTOM - half, view.y));
  return { x: wrap(view.x), y, scale: view.scale };
};

/** Another scale, with one point of the screen staying where it is */
export const zoomAt = (view: View, scale: number, at: Point, size: Size): View => {
  const p = fromScreen(at, view, size);
  return clampView({ x: p.x - (at.x - size.width / 2) / scale, y: p.y - (at.y - size.height / 2) / scale, scale }, size);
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
export const fit = (points: readonly Point[], size: Size, margin: Margin, degrees: number): View => {
  if (!points.length) return world(size);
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
  // Never smaller than the whole world
  return clampView({ x: left + wide / 2, y: top + high / 2, scale: Math.max(world(size).scale, scale) }, size);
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
