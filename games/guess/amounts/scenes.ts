/** Where everything is in the pictures to count. The same seed always gives the same picture. No DOM. */

/** All pictures are this big, the TV scales them */
export const WIDTH = 1600, HEIGHT = 900;

export interface Thing {
  x: number;
  y: number;
  /** Height in the picture. The width is this times the stretch of the scene. */
  size: number;
  /** 0 to below 1, for the drawing: colour, pose and so on */
  look: number;
  pose: number;
  /** Which of the LAYERS moves it */
  layer: number;
}

export interface Scene {
  /** The most things that can still be told apart */
  most: number;
  /** How much wider than high a thing is */
  stretch: number;
  /** Things are never drawn higher than this */
  biggest: number;
  /** Is there room for the middle of a thing? */
  inside(x: number, y: number): boolean;
  /** Lie on each other instead of being spread out */
  heap?: { left: number; right: number; top: number; bottom: number };
}

/** Things move in so many groups, by SWAY at most in every direction, see picture.css */
export const LAYERS = 4, SWAY = 3;

const box = (left: number, top: number, right: number, bottom: number) => (x: number, y: number) => x > left && x < right && y > top && y < bottom;

/** The tiers of the Christmas tree: top, bottom, half of the width at the top and at the bottom */
export const TIERS = [[95, 330, 0, 235], [250, 560, 110, 370], [470, 800, 190, 500]] as const;
export const TREE_X = 800;
/** The jar without its glass */
export const JAR = { left: 380, right: 1220, top: 200, bottom: 840 };

/** Lights keep away from the edge of the tree by this much */
const EDGE = 24;
const inTree = (x: number, y: number) => TIERS.some(([top, bottom, a, b]) =>
  y > top + EDGE && y < bottom - EDGE && Math.abs(x - TREE_X) < a + ((b - a) * (y - top)) / (bottom - top) - EDGE);

const scenes = {
  geese: { most: 220, stretch: 1.5, biggest: 74, inside: box(70, 55, 1530, 700) },
  sweets: { most: 250, stretch: 1, biggest: 88, inside: () => true, heap: JAR },
  sheep: { most: 180, stretch: 1.3, biggest: 92, inside: box(75, 265, 1525, 845) },
  lights: { most: 170, stretch: 1, biggest: 46, inside: inTree },
  fish: { most: 200, stretch: 1.6, biggest: 76, inside: box(80, 60, 1520, 715) },
  balloons: { most: 200, stretch: 0.8, biggest: 104, inside: box(60, 65, 1540, 760) },
} satisfies Record<string, Scene>;

export type SceneName = keyof typeof scenes;
export const SCENES: Record<SceneName, Scene> = scenes;
export const sceneNames = Object.keys(scenes) as SceneName[];
export const isScene = (what: string): what is SceneName => Object.prototype.hasOwnProperty.call(scenes, what);

/** Small and good enough for pictures (mulberry32) */
export function randomFrom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

type Point = [x: number, y: number];

/** How much of the picture has room for things */
function area(inside: Scene['inside']): number {
  const step = 10;
  let n = 0;
  for (let x = step / 2; x < WIDTH; x += step) for (let y = step / 2; y < HEIGHT; y += step) if (inside(x, y)) n++;
  return n * step * step;
}

/** Throws points at the picture and keeps those that are far enough from all others. Gets less strict when it finds no room. */
function spread(scene: Scene, n: number, random: () => number): { points: Point[]; gap: number } {
  const { stretch, inside, biggest } = scene;
  let gap = Math.min(biggest * 1.35, 0.76 * Math.sqrt(area(inside) / stretch / n));
  for (;;) {
    const points: Point[] = [];
    for (let miss = 0; points.length < n && miss < 3000; miss++) {
      const x = random() * WIDTH, y = random() * HEIGHT;
      if (!inside(x, y) || points.some(([px, py]) => ((px - x) / stretch) ** 2 + (py - y) ** 2 < gap * gap)) continue;
      points.push([x, y]);
      miss = 0;
    }
    if (points.length === n) return { points, gap };
    gap *= 0.96;
  }
}

/** Rows from the bottom up, every second one moved by half a thing, and nothing quite straight */
function pile({ biggest, heap }: Scene, n: number, random: () => number): { points: Point[]; gap: number } {
  const { left, right, top, bottom } = heap!, full = 0.55 + 0.4 * random();
  let gap = Math.min(biggest, Math.sqrt((full * (right - left) * (bottom - top)) / (n * 0.866)));
  for (;;) {
    const points: Point[] = [], across = Math.floor((right - left) / gap - 0.5);
    for (let row = 0; points.length < n; row++) {
      const y = bottom - gap * (0.5 + 0.866 * row), first = left + (right - left - gap * (across - 0.5)) / 2 + (row % 2 ? gap / 2 : 0);
      const columns = Array.from({ length: across }, (_, i) => i);
      // The highest row is not full: some places in it stay empty, anywhere
      while (columns.length > n - points.length) columns.splice(Math.floor(random() * columns.length), 1);
      for (const i of columns) points.push([first + gap * i + (random() - 0.5) * gap * 0.05, y + (random() - 0.5) * gap * 0.05]);
    }
    if (points.every(([, y]) => y - gap / 2 > top)) return { points, gap: gap * 0.92 };
    gap *= 0.97;
  }
}

/** Everything that is to be seen, exactly n of them, the ones in front last */
/** The picture for a phone: only what is to be drawn, so that it learns neither the number nor what it is made from */
export interface Drawn { what: SceneName; size: number; /** x, y, look, pose, layer of every thing */ at: number[][] }
const short = (n: number) => Math.round(n * 1000) / 1000;
let last: { key: string; drawn: Drawn } | null = null;
export function drawnFor(what: SceneName, n: number, seed: number): Drawn {
  const key = `${what} ${n} ${seed}`;
  // Asked for again and again as long as it is visible
  if (last?.key !== key) {
    const { things } = arrange(what, n, seed);
    last = { key, drawn: { what, size: short(things[0]?.size ?? 0), at: things.map((t) => [Math.round(t.x * 10) / 10, Math.round(t.y * 10) / 10, short(t.look), short(t.pose), t.layer]) } };
  }
  return last.drawn;
}

export function arrange(what: SceneName, n: number, seed: number): { things: Thing[]; gap: number } {
  const scene = SCENES[what], random = randomFrom(seed);
  const { points, gap } = scene.heap ? pile(scene, n, random) : spread(scene, n, random);
  const size = Math.min(scene.biggest, scene.heap ? gap : gap - 2 * SWAY);
  const things = points.map(([x, y], i) => ({ x, y, size, look: random(), pose: random(), layer: i % LAYERS }));
  return { things: things.sort((a, b) => a.y - b.y), gap };
}
