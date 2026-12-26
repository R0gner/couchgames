/** Draws the map on a canvas. The shapes are only read once, and what is not visible is left out. */
import * as data from './data';
import type { MapName, Size, View } from './geo';
import * as german from './germany';

export interface Colors { sea: string; land: string; coast: string; border: string; abroad: string; river: string; frontier: string }

/** From the CSS variables --map-sea, --map-land and so on */
export const readColors = (element: Element): Colors => {
  const style = getComputedStyle(element), get = (name: string, otherwise: string) => style.getPropertyValue(`--map-${name}`).trim() || otherwise;
  return {
    sea: get('sea', '#a8d4ea'), land: get('land', '#fbf3df'), coast: get('coast', '#6d9fb8'), border: get('border', '#c2ab84'),
    abroad: get('abroad', '#dcdcd0'), river: get('river', '#6fb1d6'), frontier: get('frontier', '#8a7148'),
  };
};

interface Shape { fill: Path2D; line: Path2D; left: number; right: number; top: number; bottom: number }
/** One after the other, the last one on top. width: of the line in pixels */
interface Layer { shapes: Shape[]; fill?: keyof Colors; line: keyof Colors; width: number }

/** Whole numbers this large are once around the world, see tools/map/ */
const SIZE = 65536, FINE = SIZE * 8;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const VALUES = new Map([...LETTERS].map((letter, value) => [letter, value]));

/** The other way round from encode() in tools/map/build.mjs: x, y, x, y, ... */
const decode = (text: string): number[] => {
  const numbers: number[] = [], last = [0, 0];
  let n = 0, shift = 0;
  for (const letter of text) {
    const value = VALUES.get(letter)!;
    n += (value & 31) * 2 ** shift;
    shift += 5;
    if (value & 32) continue;
    const axis = numbers.length % 2;
    last[axis] = last[axis]! + (n % 2 ? -(n + 1) / 2 : n / 2);
    numbers.push(last[axis]!);
    n = shift = 0;
  }
  return numbers;
};

const shape = (text: string, size: number): Shape => {
  const fill = new Path2D(), line = new Path2D(), box = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
  for (const ring of text.split(' ')) {
    const numbers = decode(ring);
    let seam = false;
    for (let i = 0; i < numbers.length; i += 2) {
      const column = numbers[i]!, atSeam = column <= 1 || column >= size - 1;
      // Land that the date line cuts in two overlaps a little there, otherwise a fine gap would be visible
      const x = (atSeam ? column + (column <= 1 ? -8 : 8) : column) / size, y = numbers[i + 1]! / size;
      if (i) fill.lineTo(x, y); else fill.moveTo(x, y);
      // And there is no coast
      if (i && !(seam && atSeam)) line.lineTo(x, y); else line.moveTo(x, y);
      seam = atSeam;
      box.left = Math.min(box.left, x); box.right = Math.max(box.right, x);
      box.top = Math.min(box.top, y); box.bottom = Math.max(box.bottom, y);
    }
    fill.closePath();
  }
  return { fill, line, ...box };
};
const shapes = (text: string, size = SIZE) => text.split('\n').map(line => shape(line, size));

const worldLayers = (land: string, lakes: string, borders: string): Layer[] => [
  { shapes: shapes(land), fill: 'land', line: 'coast', width: 0.8 },
  { shapes: shapes(lakes), fill: 'sea', line: 'coast', width: 0.8 },
  { shapes: shapes(borders), line: 'border', width: 1 },
];
let rough: Layer[] | undefined, fine: Layer[] | undefined, germany: Layer[] | undefined;
const LAYERS: Record<MapName, (view: View) => Layer[]> = {
  world: view => view.scale < 360 * 5
    ? rough ??= worldLayers(data.roughLand, data.roughLakes, data.roughBorders)
    : fine ??= worldLayers(data.land, data.lakes, data.borders),
  germany: () => {
    if (germany) return germany;
    const own = shapes(german.germany, FINE);
    return germany = [
      { shapes: shapes(german.land, FINE), fill: 'abroad', line: 'coast', width: 0.8 },
      { shapes: shapes(german.borders, FINE), line: 'border', width: 0.8 },
      { shapes: own, fill: 'land', line: 'frontier', width: 2 },
      { shapes: shapes(german.rivers, FINE), line: 'river', width: 1.8 },
      { shapes: shapes(german.lakes, FINE), fill: 'sea', line: 'river', width: 0.8 },
      { shapes: shapes(german.states, FINE), line: 'border', width: 1.2 },
    ];
  },
};

/** So that the first zoom does not have to wait for it */
export const prepare = (map: MapName): void => { for (const scale of [0, Infinity]) LAYERS[map]({ x: 0, y: 0, scale }); };

/** ratio: pixels of the canvas per pixel of the page. thick: how much thicker lines are than on a phone. */
export const paint = (ctx: CanvasRenderingContext2D, map: MapName, view: View, size: Size, ratio: number, colors: Colors, thick = 1): void => {
  const { scale } = view, halfWidth = size.width / 2 / scale, halfHeight = size.height / 2 / scale;
  const left = view.x - halfWidth, right = view.x + halfWidth, top = view.y - halfHeight, bottom = view.y + halfHeight;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = colors.sea;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.lineJoin = ctx.lineCap = 'round';

  for (const { shapes, fill, line, width } of LAYERS[map](view)) {
    if (fill) ctx.fillStyle = colors[fill];
    ctx.strokeStyle = colors[line];
    ctx.lineWidth = thick * width / scale;
    for (let copy = Math.floor(left) - 1; copy <= Math.floor(right) + 1; copy++) {
      ctx.setTransform(scale * ratio, 0, 0, scale * ratio, (copy - left) * scale * ratio, -top * scale * ratio);
      for (const s of shapes) {
        if (s.right + copy <= left || s.left + copy >= right || s.bottom <= top || s.top >= bottom) continue;
        if (fill) ctx.fill(s.fill, 'evenodd');
        ctx.stroke(s.line);
      }
    }
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
};
