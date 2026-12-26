/** What the scripts for the maps have in common: projection, simplifying, and the letters that map/paint.ts reads. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const reader = folder => {
  if (!folder) throw new Error('Which folder has the files of Natural Earth?');
  return name => JSON.parse(readFileSync(join(folder, `${name}.geojson`), 'utf8')).features;
};

const rad = Math.PI / 180;
/** Whole numbers from 0 to size around the world, in the projection of geo.ts */
export const grid = size => {
  const project = ([lon, lat]) => {
    const y = 0.5 - Math.log(Math.tan(Math.PI / 4 + Math.max(-85, Math.min(85, lat)) * rad / 2)) / (2 * Math.PI);
    return [(lon + 180) / 360 * size, y * size];
  };
  /** One polygon per line, its rings with a space in between */
  const areas = (list, tolerance, smallest) => list
    .map(rings => rings.map(ring => ring.map(project)).filter((ring, i) => !i || extent(ring) >= smallest))
    .filter(rings => extent(rings[0]) >= smallest)
    .map(rings => rings.map(ring => round(simplifyRing(ring, tolerance))).filter(ring => ring.length > 3).map(encode).join(' '))
    .filter(Boolean).join('\n');
  const strokes = (list, tolerance) => list
    .map(line => round(simplify(line.map(project), tolerance))).filter(line => line.length > 1).map(encode).join('\n');
  return { project, areas, strokes, degrees: n => n / 360 * size };
};

/** Douglas-Peucker */
export const simplify = (points, tolerance) => {
  if (points.length < 3) return points;
  const keep = new Uint8Array(points.length), stack = [[0, points.length - 1]];
  keep[0] = keep[points.length - 1] = 1;
  while (stack.length) {
    const [a, b] = stack.pop(), [ax, ay] = points[a], dx = points[b][0] - ax, dy = points[b][1] - ay, long = dx * dx + dy * dy;
    let most = tolerance * tolerance, at = 0;
    for (let i = a + 1; i < b; i++) {
      const px = points[i][0] - ax, py = points[i][1] - ay;
      const t = long ? Math.max(0, Math.min(1, (px * dx + py * dy) / long)) : 0;
      const away = (px - t * dx) ** 2 + (py - t * dy) ** 2;
      if (away > most) { most = away; at = i; }
    }
    if (at) { keep[at] = 1; stack.push([a, at], [at, b]); }
  }
  return points.filter((_, i) => keep[i]);
};
/** A ring starts and ends at the same point, so it is simplified in two halves */
export const simplifyRing = (points, tolerance) => {
  let far = 0, most = 0;
  points.forEach(([x, y], i) => {
    const away = (x - points[0][0]) ** 2 + (y - points[0][1]) ** 2;
    if (away > most) { most = away; far = i; }
  });
  return [...simplify(points.slice(0, far + 1), tolerance), ...simplify(points.slice(far), tolerance).slice(1)];
};

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
/** Steps from point to point, five bits per letter, the sixth says that more follow */
export const encode = points => {
  let text = '', x = 0, y = 0;
  const put = n => {
    let rest = n < 0 ? -n * 2 - 1 : n * 2;
    while (rest > 31) { text += LETTERS[32 | (rest & 31)]; rest >>>= 5; }
    text += LETTERS[rest];
  };
  for (const [px, py] of points) { put(px - x); put(py - y); x = px; y = py; }
  return text;
};
export const round = points => points.map(([x, y]) => [Math.round(x), Math.round(y)])
  .filter(([x, y], i, all) => !i || x !== all[i - 1][0] || y !== all[i - 1][1]);

export const box = points => {
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
};
export const extent = points => { const b = box(points); return Math.max(b.right - b.left, b.bottom - b.top); };

export const polygons = list => list.flatMap(({ geometry: g }) => g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
export const lines = list => list.flatMap(({ geometry: g }) => g.type === 'LineString' ? [g.coordinates] : g.coordinates);

/** Only what is inside of a box in degrees */
export const clipRing = (ring, [west, south, east, north]) => {
  const sides = [[0, west, 1], [0, east, -1], [1, south, 1], [1, north, -1]];
  return sides.reduce((points, [axis, at, sign]) => {
    const inside = p => (p[axis] - at) * sign >= 0;
    return points.flatMap((p, i) => {
      const before = points[(i || points.length) - 1];
      if (inside(p) === inside(before)) return inside(p) ? [p] : [];
      const t = (at - before[axis]) / (p[axis] - before[axis]);
      const cut = [before[0] + t * (p[0] - before[0]), before[1] + t * (p[1] - before[1])];
      return inside(p) ? [cut, p] : [cut];
    });
  }, ring);
};
export const clipAreas = (list, around) => list
  .map(rings => rings.map(ring => clipRing(ring.slice(1), around)).filter(ring => ring.length > 2).map(ring => [...ring, ring[0]]))
  .filter(rings => rings.length);
export const clipLines = (list, [west, south, east, north]) => list.flatMap(line => {
  const parts = [[]];
  for (const p of line) {
    if (p[0] >= west && p[0] <= east && p[1] >= south && p[1] <= north) parts[parts.length - 1].push(p);
    else if (parts[parts.length - 1].length) parts.push([]);
  }
  return parts.filter(part => part.length > 1);
});
