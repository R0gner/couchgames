/** Reads the letters that tools/map/ has written. No DOM. */
import * as data from './data';

/** Whole numbers this large are once around the world */
export const SIZE = 65536;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const VALUES = new Map([...LETTERS].map((letter, value) => [letter, value]));

/** x, y, x, y, ... */
export type Line = number[];

/** The other way round from encode() in tools/map/shapes.mjs */
export const decode = (text: string): Line => {
  const numbers: Line = [], last = [0, 0];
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

/** One piece of a country: its coast, and the holes in it */
export interface Area { code: string; rings: Line[] }
export interface World { areas: Area[]; coasts: Line[]; borders: Line[] }

const read = (text: string): World => {
  const arcs = text.split('\n').map(decode);
  const back = (line: Line): Line => {
    const out: Line = [];
    for (let i = line.length - 2; i >= 0; i -= 2) out.push(line[i]!, line[i + 1]!);
    return out;
  };
  const areas = data.areas.split('\n').map(line => {
    const [code, ...rings] = line.split(' ');
    return { code: code!, rings: rings.map(ring => ring.split(',').flatMap((n, i) => {
      const arc = Number(n) < 0 ? back(arcs[-1 - Number(n)]!) : arcs[Number(n)]!;
      // The next one begins where the last one ends
      return i ? arc.slice(2) : arc;
    })) };
  });
  return { areas, coasts: arcs.slice(0, data.coasts), borders: arcs.slice(data.coasts, data.coasts + data.borders) };
};

let rough: World | undefined, fine: World | undefined;
export const roughWorld = (): World => rough ??= read(data.roughArcs);
export const fineWorld = (): World => fine ??= read(data.arcs);
