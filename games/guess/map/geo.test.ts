import { describe, expect, it } from 'vitest';
import { between, clampView, distance, fit, fromScreen, onMap, project, REGIONS, toScreen, unproject, ways, world, zoomAt } from './geo';

const berlin = { lat: 52.52, lon: 13.4 }, paris = { lat: 48.857, lon: 2.352 }, sydney = { lat: -33.857, lon: 151.215 };
const honolulu = { lat: 21.3, lon: -157.86 }, auckland = { lat: -36.85, lon: 174.76 }, fiji = { lat: -17.7, lon: 178 }, samoa = { lat: -13.8, lon: -172 };
const phone = { width: 360, height: 560 }, wide = { width: 640, height: 320 }, tv = { width: 1280, height: 720 };

describe('distance', () => {
  it('fits well-known ones', () => {
    expect(distance(berlin, paris)).toBeCloseTo(878, -1);
    expect(distance(paris, sydney) / 100).toBeCloseTo(169.6, 0);
    expect(distance(berlin, berlin)).toBe(0);
  });
  it('takes the short way over the date line', () => {
    expect(distance(fiji, samoa)).toBeLessThan(1200);
    expect(distance({ lat: 0, lon: 179.5 }, { lat: 0, lon: -179.5 })).toBeCloseTo(111.2, 0);
  });
  it('is half the way around the world at most', () => {
    expect(distance({ lat: 0, lon: 0 }, { lat: 0, lon: 180 })).toBeCloseTo(20015, 0);
  });
});

describe('projection', () => {
  it('leads back to the same place', () => {
    for (const place of [berlin, sydney, honolulu, auckland]) {
      const back = unproject(project(place));
      expect(back.lat).toBeCloseTo(place.lat, 6);
      expect(back.lon).toBeCloseTo(place.lon, 6);
    }
  });
  it('leads back from the screen, also beyond the date line', () => {
    for (const size of [phone, wide]) {
      const view = { ...project(fiji), scale: 3000 }, p = toScreen(project(samoa), view, size);
      expect(p.x).toBeGreaterThan(size.width / 2);
      expect(unproject(fromScreen(p, view, size)).lon).toBeCloseTo(samoa.lon, 6);
    }
  });
});

describe('views', () => {
  it('shows the whole world at first', () => {
    for (const size of [phone, wide, tv]) {
      const view = world(size);
      for (const place of [berlin, sydney, honolulu, auckland, { lat: 71, lon: 25 }, { lat: -47, lon: -70 }]) {
        const p = toScreen(project(place), view, size);
        expect(p.x).toBeGreaterThan(0); expect(p.x).toBeLessThan(size.width);
        expect(p.y).toBeGreaterThan(0); expect(p.y).toBeLessThan(size.height);
      }
    }
  });
  it('does not go beyond the poles', () => {
    const view = clampView({ x: 0.5, y: 5, scale: 4000 }, phone);
    expect(view.y + phone.height / 2 / view.scale).toBeCloseTo(REGIONS.world.limits.bottom);
    expect(clampView({ x: 0.5, y: -5, scale: 4000 }, phone).y - phone.height / 2 / 4000).toBeCloseTo(REGIONS.world.limits.top);
  });
  it('zooms around a point that stays where it is', () => {
    const at = { x: 100, y: 200 }, before = { ...project(paris), scale: 3000 }, after = zoomAt(before, 6000, at, phone);
    const a = fromScreen(at, before, phone), b = fromScreen(at, after, phone);
    expect(b.x).toBeCloseTo(a.x); expect(b.y).toBeCloseTo(a.y);
  });
  it('glides from one to another, the short way', () => {
    const from = { ...project(fiji), scale: 1000 }, to = { ...project(samoa), scale: 8000 };
    expect(between(from, to, 0)).toEqual(from);
    expect(between(from, to, 1)).toEqual(to);
    const half = between(from, to, 0.5);
    expect(Math.abs(half.x - Math.round(half.x))).toBeLessThan(0.03);
    expect(half.scale).toBeCloseTo(Math.sqrt(8e6));
  });
});

describe('fit', () => {
  const margin = { x: 200, y: 100 };
  const inside = (places: { lat: number; lon: number }[]) => {
    const view = fit(places.map(project), tv, margin, 20);
    return places.every(place => {
      const p = toScreen(project(place), view, tv);
      return p.x >= margin.x - 1 && p.x <= tv.width - margin.x + 1 && p.y >= margin.y - 1 && p.y <= tv.height - margin.y + 1;
    });
  };
  it('shows everybody, with a margin', () => {
    expect(inside([berlin, paris])).toBe(true);
    expect(inside([berlin, { lat: 40, lon: -74 }, { lat: 10, lon: 10 }])).toBe(true);
  });
  it('goes over the date line if that is shorter', () => {
    expect(inside([fiji, samoa])).toBe(true);
    expect(fit([fiji, samoa].map(project), tv, margin, 20).scale).toBeGreaterThan(world(tv).scale * 5);
  });
  it('does not go too close, and shows the world without anybody', () => {
    expect(fit([project(paris)], tv, margin, 20).scale).toBeCloseTo(1280 * 18);
    expect(fit([], tv, margin, 20)).toEqual(world(tv));
  });
  it('never shows less than one world', () => {
    expect(fit([berlin, sydney, honolulu, auckland, { lat: 40, lon: -74 }].map(project), tv, margin, 20).scale).toBeGreaterThanOrEqual(world(tv).scale);
  });
});

describe('ways', () => {
  it('is one line, or two over the edge of the picture', () => {
    const view = world(tv);
    expect(ways(project(berlin), project(sydney), view, tv)).toHaveLength(1);
    const two = ways(project(honolulu), project(auckland), view, tv);
    expect(two).toHaveLength(2);
    // Both leave the picture on its own side
    expect(two[0]![1].x).toBeLessThan(0);
    expect(two[1]![0].x).toBeGreaterThan(tv.width);
  });
});

describe('the map of Germany', () => {
  const { germany } = REGIONS, corners = [{ lat: 55, lon: 8.4 }, { lat: 47.4, lon: 10.2 }, { lat: 51, lon: 5.9 }, { lat: 51.3, lon: 15 }];
  it('shows all of it at first', () => {
    for (const size of [phone, wide, tv]) for (const place of corners) {
      const p = toScreen(project(place), world(size, germany), size);
      expect(p.x).toBeGreaterThan(0); expect(p.x).toBeLessThan(size.width);
      expect(p.y).toBeGreaterThan(0); expect(p.y).toBeLessThan(size.height);
    }
  });
  it('cannot be left, and nothing outside can be tapped', () => {
    const view = clampView({ ...project(sydney), scale: 40000 }, phone, germany);
    expect(view.x + phone.width / 2 / view.scale).toBeCloseTo(germany.limits.right);
    corners.forEach(place => expect(onMap(project(place), germany)).toBe(true));
    [paris, { lat: 45, lon: 10 }].forEach(place => expect(onMap(project(place), germany)).toBe(false));
  });
});
