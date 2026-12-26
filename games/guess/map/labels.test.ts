import { expect, it } from 'vitest';
import { boxAt, overlap, placeLabels } from './labels';

const area = { width: 1280, height: 720 };

it('keeps nine names in the same place apart, and inside the picture', () => {
  for (const at of [{ x: 640, y: 360 }, { x: 230, y: 110 }, { x: 1050, y: 600 }]) {
    const labels = Array.from({ length: 9 }, (_, i) => ({ at: { x: at.x + i, y: at.y - i }, width: 230, height: 40 }));
    const boxes = placeLabels(labels, 12, area).map(spot => boxAt(spot, 230, 40));
    boxes.forEach((a, i) => {
      expect(a.left).toBeGreaterThanOrEqual(0); expect(a.right).toBeLessThanOrEqual(area.width);
      expect(a.top).toBeGreaterThanOrEqual(0); expect(a.bottom).toBeLessThanOrEqual(area.height);
      boxes.slice(i + 1).forEach(b => expect(overlap(a, b)).toBe(0));
      labels.forEach(l => expect(overlap(a, boxAt(l.at, 24, 24))).toBe(0));
    });
  }
});

it('puts a lonely name to the right of its pin', () => {
  const [spot] = placeLabels([{ at: { x: 600, y: 300 }, width: 100, height: 40 }], 10, area);
  expect(spot!.y).toBe(300);
  expect(spot!.x).toBeGreaterThan(650);
});

it('keeps a long name inside of a narrow picture, and off its pin', () => {
  const narrow = { width: 700, height: 560 }, at = { x: 485, y: 240 };
  const box = boxAt(placeLabels([{ at, width: 480, height: 34 }], 10, narrow)[0]!, 480, 34);
  expect(box.left).toBeGreaterThanOrEqual(0); expect(box.right).toBeLessThanOrEqual(700);
  expect(overlap(box, boxAt(at, 20, 20))).toBe(0);
});
