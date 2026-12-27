import { describe, expect, test } from 'vitest';
import {
  DOUBLE_TAP_ZOOM,
  MIN_MAX_ZOOM,
  VECTOR_MAX_ZOOM,
  WHOLE,
  clampZoom,
  doubleTapZoom,
  fitSize,
  insideFit,
  maxZoomOf,
  panBy,
  pinchZoom,
  zoomAround,
  type Bounds,
} from './zoom';

describe('fitSize', () => {
  test('fits landscape photo inside portrait phone', () => {
    expect(fitSize({ width: 360, height: 640 }, { width: 1600, height: 1000 })).toEqual({ width: 360, height: 225 });
  });

  test('fits portrait photo inside landscape phone', () => {
    const fit = fitSize({ width: 915, height: 412 }, { width: 800, height: 1000 });
    expect(fit.width).toBeCloseTo(329.6, 5);
    expect(fit.height).toBeCloseTo(412, 5);
  });

  test('falls back to box when content dimensions are unknown', () => {
    expect(fitSize({ width: 360, height: 640 }, { width: 0, height: 0 })).toEqual({ width: 360, height: 640 });
  });
});

describe('maxZoomOf', () => {
  test('caps raster photo where one file pixel becomes two physical screen pixels', () => {
    // 1600px photo on 360px phone at dpr 2: 2 * 1600 / (360 * 2) = 4.444...
    expect(maxZoomOf(1600, 360, 2)).toBeCloseTo(4.4444, 3);
    // 1280px photo on 360px phone at dpr 2: 2 * 1280 / 720 = 3.555...
    expect(maxZoomOf(1280, 360, 2)).toBeCloseTo(3.5556, 3);
    // 1600px photo on 384px phone at dpr 3: 2 * 1600 / 1152 = 2.777...
    expect(maxZoomOf(1600, 384, 3)).toBeCloseTo(2.7778, 3);
  });

  test('never goes below 2 even for small files on high-dpi screens', () => {
    expect(maxZoomOf(784, 384, 3)).toBe(MIN_MAX_ZOOM);
    expect(maxZoomOf(600, 915, 2)).toBe(MIN_MAX_ZOOM);
    expect(maxZoomOf(0, 360, 2)).toBe(MIN_MAX_ZOOM);
  });

  test('allows higher zoom for vector graphics', () => {
    expect(maxZoomOf(30, 360, 3, true)).toBe(VECTOR_MAX_ZOOM);
  });
});

describe('zoom and pan arithmetic', () => {
  const square: Bounds = { box: { width: 360, height: 640 }, fit: { width: 360, height: 360 }, max: 4 };
  const wide: Bounds = { box: { width: 360, height: 640 }, fit: { width: 360, height: 240 }, max: 4 };

  test('zoomAround keeps the point below the anchor fixed', () => {
    const anchor = { x: 60, y: -40 };
    const start = { scale: 1, x: 0, y: 0 };
    // Content point under anchor before zoom: (60, -40)
    const z1 = zoomAround(start, anchor, 3, square);
    // Where that content point lands after zoom: z1.x + 60 * z1.scale, z1.y + (-40) * z1.scale
    expect(z1.scale).toBe(3);
    expect(z1.x + 60 * z1.scale).toBeCloseTo(anchor.x, 6);
    expect(z1.y + -40 * z1.scale).toBeCloseTo(anchor.y, 6);

    // Zooming again around another point inside bounds keeps that content point fixed as well
    const second = { x: -30, y: 10 };
    const contentX = (second.x - z1.x) / z1.scale;
    const contentY = (second.y - z1.y) / z1.scale;
    const z2 = zoomAround(z1, second, 2.5, square);
    expect(z2.scale).toBe(2.5);
    expect(z2.x + contentX * z2.scale).toBeCloseTo(second.x, 6);
    expect(z2.y + contentY * z2.scale).toBeCloseTo(second.y, 6);
  });

  test('pinchZoom keeps the point between two fingers under the fingers while zooming and moving', () => {
    const start = { scale: 2, x: 20, y: -10 };
    const from = { x: 40, y: 30 };
    const to = { x: 55, y: 15 };
    const contentX = (from.x - start.x) / start.scale;
    const contentY = (from.y - start.y) / start.scale;

    const after = pinchZoom(start, from, 100, to, 150, square);
    expect(after.scale).toBeCloseTo(3, 6);
    // The same content point now lies directly under `to`
    expect(after.x + contentX * after.scale).toBeCloseTo(to.x, 6);
    expect(after.y + contentY * after.scale).toBeCloseTo(to.y, 6);
  });

  test('pinchZoom respects upper and lower scale limits', () => {
    const maxed = pinchZoom({ scale: 3, x: 0, y: 0 }, { x: 0, y: 0 }, 50, { x: 0, y: 0 }, 200, square);
    expect(maxed.scale).toBe(4);
    const minned = pinchZoom({ scale: 1.5, x: 30, y: 0 }, { x: 0, y: 0 }, 150, { x: 0, y: 0 }, 50, square);
    expect(minned).toEqual(WHOLE);
  });

  test('clamping keeps the picture on screen even with mismatched aspect ratio', () => {
    // At scale 2, a 360x240 photo becomes 720x480 inside 360x640:
    // horizontally can pan +-180, vertically still shorter than 640 so locked to 0
    const z = clampZoom({ scale: 2, x: 500, y: 300 }, wide);
    expect(z).toEqual({ scale: 2, x: 180, y: 0 });

    // At scale 3, photo becomes 1080x720: maxX = 360, maxY = (720 - 640)/2 = 40
    const z3 = clampZoom({ scale: 3, x: -999, y: -999 }, wide);
    expect(z3).toEqual({ scale: 3, x: -360, y: -40 });
  });

  test('panBy does nothing at scale 1 and clamps at edges when zoomed', () => {
    expect(panBy(WHOLE, 100, 100, square)).toEqual(WHOLE);
    const zoomed = { scale: 2, x: 0, y: 0 };
    expect(panBy(zoomed, 50, -30, square)).toEqual({ scale: 2, x: 50, y: -30 });
    expect(panBy(zoomed, 500, -500, square)).toEqual({ scale: 2, x: 180, y: -40 });
  });

  test('doubleTapZoom zooms in at the tapped point and resets on second double tap', () => {
    const tap = { x: 45, y: 10 };
    const inZoom = doubleTapZoom(WHOLE, tap, square);
    expect(inZoom.scale).toBe(DOUBLE_TAP_ZOOM);
    expect(inZoom.x + tap.x * inZoom.scale).toBeCloseTo(tap.x, 6);
    expect(doubleTapZoom(inZoom, { x: 0, y: 0 }, square)).toEqual(WHOLE);

    const capped: Bounds = { box: { width: 360, height: 640 }, fit: { width: 360, height: 240 }, max: 2 };
    expect(doubleTapZoom(WHOLE, { x: 0, y: 0 }, capped).scale).toBe(2);
  });

  test('insideFit distinguishes taps on the picture from taps beside it', () => {
    expect(insideFit({ x: 0, y: 0 }, wide.fit)).toBe(true);
    expect(insideFit({ x: 180, y: 120 }, wide.fit)).toBe(true);
    expect(insideFit({ x: 0, y: 121 }, wide.fit)).toBe(false);
    expect(insideFit({ x: 0, y: -250 }, wide.fit)).toBe(false);
  });
});
