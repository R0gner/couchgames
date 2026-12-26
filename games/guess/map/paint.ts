/** Draws the map on a canvas. The shapes are only read once, and what is not visible is left out. */
import * as data from './data';
import type { Size, View } from './geo';

export interface Colors { sea: string; land: string; coast: string; border: string }

/** From the CSS variables --map-sea, --map-land, --map-coast and --map-border */
export const readColors = (element: Element): Colors => {
  const style = getComputedStyle(element), get = (name: string, otherwise: string) => style.getPropertyValue(`--map-${name}`).trim() || otherwise;
  return { sea: get('sea', '#a8d4ea'), land: get('land', '#fbf3df'), coast: get('coast', '#6d9fb8'), border: get('border', '#c2ab84') };
};

interface Shape { fill: Path2D; line: Path2D; left: number; right: number; top: number; bottom: number }
interface Layers { land: Shape[]; lakes: Shape[]; borders: Shape[] }

const SIZE = 65536, LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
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

const shape = (text: string): Shape => {
  const fill = new Path2D(), line = new Path2D(), box = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
  for (const ring of text.split(' ')) {
    const numbers = decode(ring);
    let seam = false;
    for (let i = 0; i < numbers.length; i += 2) {
      const column = numbers[i]!, atSeam = column <= 1 || column >= SIZE - 1;
      // Land that the date line cuts in two overlaps a little there, otherwise a fine gap would be visible
      const x = (atSeam ? column + (column <= 1 ? -8 : 8) : column) / SIZE, y = numbers[i + 1]! / SIZE;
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
const shapes = (text: string) => text.split('\n').map(shape);

let rough: Layers | undefined, fine: Layers | undefined;
const layers = (view: View): Layers => view.scale < 360 * 5
  ? rough ??= { land: shapes(data.roughLand), lakes: shapes(data.roughLakes), borders: shapes(data.roughBorders) }
  : fine ??= { land: shapes(data.land), lakes: shapes(data.lakes), borders: shapes(data.borders) };

/** So that the first zoom does not have to wait for it */
export const prepare = (): void => { layers({ x: 0, y: 0, scale: 0 }); layers({ x: 0, y: 0, scale: Infinity }); };

/** ratio: pixels of the canvas per pixel of the page. thick: how much thicker lines are than on a phone. */
export const paint = (ctx: CanvasRenderingContext2D, view: View, size: Size, ratio: number, colors: Colors, thick = 1): void => {
  const { land, lakes, borders } = layers(view);
  const { width, height } = size, { scale } = view;
  const left = view.x - width / 2 / scale, right = view.x + width / 2 / scale;
  const top = view.y - height / 2 / scale, bottom = view.y + height / 2 / scale;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = colors.sea;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.lineJoin = ctx.lineCap = 'round';

  const each = (list: Shape[], draw: (s: Shape) => void) => {
    for (let copy = Math.floor(left) - 1; copy <= Math.floor(right) + 1; copy++) {
      ctx.setTransform(scale * ratio, 0, 0, scale * ratio, (copy - left) * scale * ratio, -top * scale * ratio);
      for (const s of list) if (s.right + copy > left && s.left + copy < right && s.bottom > top && s.top < bottom) draw(s);
    }
  };
  const area = (color: string) => (s: Shape) => { ctx.fillStyle = color; ctx.fill(s.fill, 'evenodd'); ctx.stroke(s.line); };
  ctx.strokeStyle = colors.coast;
  ctx.lineWidth = thick * 0.8 / scale;
  each(land, area(colors.land));
  each(lakes, area(colors.sea));
  ctx.strokeStyle = colors.border;
  ctx.lineWidth = thick / scale;
  each(borders, s => ctx.stroke(s.line));
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
};
