/** What can be drawn: outlines in a square of 100, as paths with M, L, Q, C and Z. The first ones are here, all others in shapes/ by group. No DOM. */
import type { DrawQuestion } from '../types';
import type { Language } from '../../../frame/content';
import { textsIn } from './texts/index';
import type { shapeNames } from './texts/de';
import { animals } from './shapes/animals';
import { buildings } from './shapes/buildings';
import { clothes } from './shapes/clothes';
import { food } from './shapes/food';
import { home } from './shapes/home';
import { lands } from './shapes/lands';
import { nature } from './shapes/nature';
import { play } from './shapes/play';
import { signs } from './shapes/signs';
import { tech } from './shapes/tech';
import { vehicles } from './shapes/vehicles';

const SHAPES = {
  circle: 'M50 5C75 5 95 25 95 50C95 75 75 95 50 95C25 95 5 75 5 50C5 25 25 5 50 5Z',
  heart: 'M50 92C20 68 5 50 5 31C5 5 40 0 50 27C60 0 95 5 95 31C95 50 80 68 50 92Z',
  star: 'M50 4L61 38L97 38L68 59L79 94L50 73L21 94L32 59L3 38L39 38Z',
  house: 'M18 95L18 38L82 38L82 95L18 95L82 38L50 4L18 38L82 95',
  fish: 'M4 50C22 20 55 20 74 46L96 24L96 76L74 54C55 80 22 80 4 50ZM24 44L26 46',
  boat: 'M6 70L94 70L80 92L20 92ZM48 70L48 6L86 60L48 60M42 14L14 60L42 60Z',
  tree: 'M50 3L72 30L61 30L82 56L68 56L92 82L58 82L58 97L42 97L42 82L8 82L32 56L18 56L39 30L28 30Z',
  umbrella: 'M4 52C6 -8 94 -8 96 52Q84 40 73 52Q62 40 50 52Q38 40 27 52Q16 40 4 52ZM50 52L50 84C50 98 32 98 32 84',
  mushroom: 'M4 50C6 -8 94 -8 96 50ZM38 50L34 94L66 94L62 50',
  cup: 'M8 28L72 28L66 82L14 82ZM71 36C98 32 98 70 67 68M2 91L80 91',
  bulb: 'M36 72C36 58 16 52 16 32C16 -4 84 -4 84 32C84 52 64 58 64 72ZM37 82L63 82M41 92L59 92',
  cat: 'M12 6L34 22L66 22L88 6L92 54C92 104 8 104 8 54ZM32 46L32 52M68 46L68 52M38 72Q44 82 50 72Q56 82 62 72',
  snail: 'M3 90L70 90C90 90 94 72 91 46M91 46L82 28M91 46L98 28M62 90C84 64 72 22 40 22C6 22 4 76 36 78C62 79 62 42 41 42C27 42 27 61 40 61',
  glasses: 'M44 50C44 78 4 78 4 50C4 24 44 24 44 50ZM96 50C96 78 56 78 56 50C56 24 96 24 96 50ZM44 47Q50 40 56 47',
  // Natural Earth (public domain), only roughly
  germany: 'M42 97L35 93L33 96L26 96L27 88L31 78L25 75L19 75L16 71L17 67L14 63L16 58L12 51L14 49L15 45L13 41L19 39L19 37L22 35L21 33L19 31L22 30L23 25L22 20L23 16L30 16L31 19L33 17L34 20L35 13L40 14L45 18L38 13L37 8L35 8L38 5L35 0L44 1L47 3L45 6L52 8L55 7L55 8L53 12L58 13L68 6L77 10L78 14L82 15L83 22L81 27L85 31L86 37L85 40L88 48L86 54L82 51L83 53L71 59L68 59L65 62L64 60L67 66L66 68L69 72L78 80L77 83L75 83L74 86L69 89L71 97L69 95L65 94L65 96L55 99L50 96L48 100L46 97Z',
  italy: 'M12 11L17 11L21 6L25 12L27 6L33 8L33 5L35 5L35 2L39 3L41 1L47 0L49 4L58 5L56 8L57 9L56 11L59 14L55 13L48 16L48 18L50 20L48 22L48 26L51 30L57 34L60 42L64 47L68 50L75 50L73 54L87 62L91 67L90 70L87 65L80 64L78 71L82 74L82 78L78 80L78 83L74 88L72 88L71 86L75 78L72 68L67 66L65 62L62 62L63 61L60 60L58 56L54 56L44 46L40 45L40 44L36 40L33 29L24 26L18 31L15 32L16 28L11 26L11 22L9 19L12 16L10 13ZM71 85L68 93L69 96L68 100L64 99L61 96L51 92L49 89L51 86L52 87L55 86L59 88ZM30 60L31 63L29 76L26 75L25 78L23 78L21 76L22 70L20 59L22 60L27 56Z',
  ...animals, ...buildings, ...clothes, ...food, ...home, ...lands, ...nature, ...play, ...signs, ...tech, ...vehicles,
} satisfies Record<keyof typeof shapeNames, string>;

export type ShapeName = keyof typeof SHAPES;
export const shapeList = Object.keys(SHAPES) as ShapeName[];
export const isShape = (name: string): name is ShapeName => Object.prototype.hasOwnProperty.call(SHAPES, name);
/** The path to draw, in a square of 100 */
export const shapePath = (name: string): string => (isShape(name) ? SHAPES[name] : '');

/** All of them, with the question in this language */
export const drawingsIn = (language: Language): DrawQuestion[] => {
  const { drawText, shapeFacts, shapeNames } = textsIn[language];
  return shapeList.map((shape) => ({ kind: 'draw', id: `draw-${shape}`, text: drawText.question(shapeNames[shape]), shape, fact: shapeFacts[shape] }));
};
export const drawings = drawingsIn('de');

export type Point = readonly [x: number, y: number];

/** The lines of a path as points. Curves become short straight pieces. */
export function lines(path: string): Point[][] {
  const out: Point[][] = [];
  for (const [, command, numbers] of path.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    const n = (numbers!.match(/-?[\d.]+/g) ?? []).map(Number), points: Point[] = [];
    for (let i = 0; i < n.length; i += 2) points.push([n[i]!, n[i + 1]!]);
    if (command === 'M') { out.push(points); continue; }
    const line = out[out.length - 1]!, from = line[line.length - 1]!;
    if (command === 'Z') { line.push(line[0]!); continue; }
    if (command === 'L') { line.push(...points); continue; }
    // De Casteljau, for both kinds of curves
    for (let step = 1; step <= 16; step++) {
      let at: Point[] = [from, ...points];
      while (at.length > 1) at = at.slice(1).map((p, i) => [at[i]![0] + ((p[0] - at[i]![0]) * step) / 16, at[i]![1] + ((p[1] - at[i]![1]) * step) / 16]);
      line.push(at[0]!);
    }
  }
  return out;
}
