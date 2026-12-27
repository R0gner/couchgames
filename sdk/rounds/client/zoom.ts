/** Pure zoom and pan arithmetic for full-screen pictures: no DOM, no side effects. */

export interface Point { x: number; y: number }
export interface Size { width: number; height: number }
export interface Zoom { scale: number; x: number; y: number }
export interface Bounds { box: Size; fit: Size; max: number }

export const WHOLE: Zoom = { scale: 1, x: 0, y: 0 };
export const MIN_ZOOM = 1;
export const MIN_MAX_ZOOM = 2;
export const VECTOR_MAX_ZOOM = 5;
export const DOUBLE_TAP_ZOOM = 2.5;
export const KEY_STEP = 1.4;
const SNAP_SCALE = 1.001;
const MIN_PINCH = 20;

const clamp = (value: number, low: number, high: number): number => Math.max(low, Math.min(high, value));

/** Contained size of content inside box, preserving aspect ratio. */
export function fitSize(box: Size, content: Size): Size {
  if (box.width <= 0 || box.height <= 0) return { width: 0, height: 0 };
  if (content.width <= 0 || content.height <= 0) return { width: box.width, height: box.height };
  const ratio = Math.min(box.width / content.width, box.height / content.height);
  return { width: content.width * ratio, height: content.height * ratio };
}

/**
 * Largest zoom that stays useful: at least 2, and for raster images at most where
 * one file pixel becomes about two physical screen pixels.
 */
export function maxZoomOf(naturalWidth: number, shownWidth: number, dpr: number, vector = false): number {
  if (vector) return VECTOR_MAX_ZOOM;
  if (naturalWidth <= 0 || shownWidth <= 0) return MIN_MAX_ZOOM;
  const pixelRatio = Math.max(1, Number.isFinite(dpr) ? dpr : 1);
  const blurLimit = (2 * naturalWidth) / (shownWidth * pixelRatio);
  return Math.max(MIN_MAX_ZOOM, blurLimit);
}

/** Clamps scale and keeps the picture from ever leaving the screen. */
export function clampZoom(z: Zoom, b: Bounds): Zoom {
  const max = Math.max(MIN_ZOOM, b.max);
  const scale = clamp(z.scale, MIN_ZOOM, max);
  if (scale <= SNAP_SCALE) return WHOLE;
  const maxX = Math.max(0, (b.fit.width * scale - b.box.width) / 2);
  const maxY = Math.max(0, (b.fit.height * scale - b.box.height) / 2);
  return { scale, x: clamp(z.x, -maxX, maxX), y: clamp(z.y, -maxY, maxY) };
}

/** Changes scale while keeping the content point under anchor stationary. */
export function zoomAround(z: Zoom, anchor: Point, targetScale: number, b: Bounds): Zoom {
  const max = Math.max(MIN_ZOOM, b.max);
  const scale = clamp(targetScale, MIN_ZOOM, max);
  if (scale <= SNAP_SCALE) return WHOLE;
  const ratio = scale / z.scale;
  return clampZoom({
    scale,
    x: anchor.x - (anchor.x - z.x) * ratio,
    y: anchor.y - (anchor.y - z.y) * ratio,
  }, b);
}

/** Moves the zoomed picture by (dx, dy), clamped to the screen edges. */
export function panBy(z: Zoom, dx: number, dy: number, b: Bounds): Zoom {
  return clampZoom({ scale: z.scale, x: z.x + dx, y: z.y + dy }, b);
}

/**
 * Simultaneous two-finger pinch and pan: the content point that sat under `from`
 * at distance `fromDist` moves to `to` while scaling by `toDist / fromDist`.
 */
export function pinchZoom(
  z: Zoom,
  from: Point,
  fromDist: number,
  to: Point,
  toDist: number,
  b: Bounds,
): Zoom {
  const d0 = Math.max(MIN_PINCH, fromDist);
  const d1 = Math.max(MIN_PINCH, toDist);
  const max = Math.max(MIN_ZOOM, b.max);
  const scale = clamp(z.scale * (d1 / d0), MIN_ZOOM, max);
  if (scale <= SNAP_SCALE) return WHOLE;
  const ratio = scale / z.scale;
  return clampZoom({
    scale,
    x: to.x - (from.x - z.x) * ratio,
    y: to.y - (from.y - z.y) * ratio,
  }, b);
}

/** Double tap: zooms in at the tapped point, or resets to full view when already zoomed. */
export function doubleTapZoom(z: Zoom, tap: Point, b: Bounds): Zoom {
  if (z.scale > 1.05) return WHOLE;
  const target = Math.min(Math.max(MIN_MAX_ZOOM, b.max), DOUBLE_TAP_ZOOM);
  return zoomAround(z, tap, target, b);
}

/** True when a container-center-relative point lands inside the fitted picture at scale 1. */
export function insideFit(point: Point, fit: Size): boolean {
  return Math.abs(point.x) <= fit.width / 2 && Math.abs(point.y) <= fit.height / 2;
}
