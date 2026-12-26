/** What the map on the phone and the one on the TV have in common */
import type { Size } from './geo';

/** Tells how large an element is, now and whenever that changes */
export const watchSize = (element: Element, changed: (size: Size) => void): () => void => {
  let last = '';
  const look = () => {
    const { clientWidth: width, clientHeight: height } = element;
    // The observer also calls when it begins
    if (width && height && last !== (last = `${width} ${height}`)) changed({ width, height });
  };
  const observer = new ResizeObserver(look);
  observer.observe(element);
  look();
  return () => observer.disconnect();
};

/** Setting the size clears a canvas, so only if it is another one */
export const fillCanvas = (canvas: HTMLCanvasElement, size: Size, ratio: number): void => {
  const width = Math.round(size.width * ratio), height = Math.round(size.height * ratio);
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
};

/** Slowly at both ends */
export const ease = (t: number): number => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
