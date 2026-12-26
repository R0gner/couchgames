/** Finds a place for every name, so that none covers another one or a pin. No DOM. */
import type { Point, Size } from './geo';

export interface Label { at: Point; width: number; height: number }
/** Middle of the label */
export type Spot = Point;
export interface Box { left: number; right: number; top: number; bottom: number }

export const boxAt = (p: Point, width: number, height: number): Box =>
  ({ left: p.x - width / 2, right: p.x + width / 2, top: p.y - height / 2, bottom: p.y + height / 2 });

/** Shared area in square pixels, 0 if they do not touch */
export const overlap = (a: Box, b: Box): number =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

/** Right and left first, that is where a name is expected */
const ANGLES = [0, 180, -90, 90, -45, 45, -135, 135, -20, 20, -160, 160, -70, 70, -110, 110].map(a => a * Math.PI / 180);
const RINGS = 14;

/** The first ones get the best places. dot is the radius of a pin. */
export const placeLabels = (labels: readonly Label[], dot: number, area: Size, taken: readonly Box[] = []): Spot[] => {
  const dots = labels.map(l => boxAt(l.at, dot * 2, dot * 2)), placed: Box[] = [...taken];
  return labels.map(({ at, width, height }) => {
    const gap = height * 0.12;
    let best: Spot = at, least = Infinity;
    for (let ring = 0; ring < RINGS && least > 0; ring++) for (const angle of ANGLES) {
      const cos = Math.cos(angle), sin = Math.sin(angle), away = dot * 1.3 + ring * height * 0.6;
      // From the edge of the pin to the edge of the label
      const wanted = at.x + cos * away + Math.sign(Math.round(cos * 100)) * width / 2, side = width / 2 + gap;
      // A long one is pushed back into the picture
      const spot = { x: Math.max(side, Math.min(area.width - side, wanted)), y: at.y + sin * (away + height / 2) };
      const box = boxAt(spot, width + gap * 2, height + gap * 2);
      const outside = width * height - overlap(boxAt(spot, width, height), { left: gap, top: gap, right: area.width - gap, bottom: area.height - gap });
      const bad = (outside > 1 ? outside * 4 : 0) + [...placed, ...dots].reduce((sum, other) => sum + overlap(box, other), 0);
      if (bad < least) { least = bad; best = spot; }
      if (!bad) break;
    }
    placed.push(boxAt(best, width, height));
    return best;
  });
};
