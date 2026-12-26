/** Draws the map on a canvas. The shapes are only read once, and what is not visible is left out. */
import { roughLakes, lakes } from './data';
import { decode, fineWorld, roughWorld, SIZE, type Line, type World } from './decode';
import type { MapName, Size, View } from './geo';
import * as german from './germany';

export interface Colors { sea: string; land: string; coast: string; border: string; abroad: string; river: string; frontier: string; lit: string }

/** From the CSS variables --map-sea, --map-land and so on */
export const readColors = (element: Element): Colors => {
  const style = getComputedStyle(element), get = (name: string, otherwise: string) => style.getPropertyValue(`--map-${name}`).trim() || otherwise;
  return {
    sea: get('sea', '#a8d4ea'), land: get('land', '#fbf3df'), coast: get('coast', '#6d9fb8'), border: get('border', '#c2ab84'),
    abroad: get('abroad', '#dcdcd0'), river: get('river', '#6fb1d6'), frontier: get('frontier', '#8a7148'), lit: get('lit', '#f0a020'),
  };
};

interface Shape { code: string; fill: Path2D; line: Path2D; left: number; right: number; top: number; bottom: number }
/** One after the other, the last one on top. width: of the line in pixels */
interface Layer { shapes: Shape[]; fill?: keyof Colors; line?: keyof Colors; width: number }

/** Germany is drawn more exactly, see tools/map/germany.mjs */
const FINE = SIZE * 8;

const shape = (rings: Line[], size: number, code = ''): Shape => {
  const fill = new Path2D(), line = new Path2D(), box = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
  for (const numbers of rings) {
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
  return { code, fill, line, ...box };
};
const shapes = (text: string, size = SIZE) => text.split('\n').map(line => shape(line.split(' ').map(decode), size));

const worldLayers = ({ areas, coasts, borders }: World, lakes: string): Layer[] => [
  { shapes: areas.map(a => shape(a.rings, SIZE, a.code)), fill: 'land', width: 0 },
  { shapes: coasts.map(line => shape([line], SIZE)), line: 'coast', width: 0.8 },
  { shapes: shapes(lakes), fill: 'sea', line: 'coast', width: 0.8 },
  { shapes: borders.map(line => shape([line], SIZE)), line: 'border', width: 1 },
];
let rough: Layer[] | undefined, fine: Layer[] | undefined, germany: Layer[] | undefined;
const LAYERS: Record<MapName, (view: View) => Layer[]> = {
  world: view => view.scale < 360 * 5
    ? rough ??= worldLayers(roughWorld(), roughLakes)
    : fine ??= worldLayers(fineWorld(), lakes),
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

/** A country in another colour. strength: 0 to 1 */
export interface Lit { code: string; color: string; strength: number }

/** ratio: pixels of the canvas per pixel of the page. thick: how much thicker lines are than on a phone. */
export const paint = (ctx: CanvasRenderingContext2D, map: MapName, view: View, size: Size, ratio: number, colors: Colors, thick = 1, lit: readonly Lit[] = []): void => {
  const { scale } = view, halfWidth = size.width / 2 / scale, halfHeight = size.height / 2 / scale;
  const left = view.x - halfWidth, right = view.x + halfWidth, top = view.y - halfHeight, bottom = view.y + halfHeight;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = colors.sea;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.lineJoin = ctx.lineCap = 'round';

  for (const { shapes, fill, line, width } of LAYERS[map](view)) {
    if (fill) ctx.fillStyle = colors[fill];
    if (line) ctx.strokeStyle = colors[line];
    ctx.lineWidth = thick * width / scale;
    for (let copy = Math.floor(left) - 1; copy <= Math.floor(right) + 1; copy++) {
      ctx.setTransform(scale * ratio, 0, 0, scale * ratio, (copy - left) * scale * ratio, -top * scale * ratio);
      for (const s of shapes) {
        if (s.right + copy <= left || s.left + copy >= right || s.bottom <= top || s.top >= bottom) continue;
        if (fill) ctx.fill(s.fill, 'evenodd');
        if (line) ctx.stroke(s.line);
        for (const { code, color, strength } of lit) if (code === s.code) {
          ctx.globalAlpha = strength;
          ctx.fillStyle = color;
          ctx.fill(s.fill, 'evenodd');
          ctx.globalAlpha = 1;
          if (fill) ctx.fillStyle = colors[fill];
        }
      }
    }
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
};
