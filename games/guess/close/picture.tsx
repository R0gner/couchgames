/** Something from very near: stays as it is while everybody is guessing, and slowly goes back to the whole picture before the answer. */
import { useEffect, useRef, useState } from 'preact/hooks';
import type { QuestionView } from '../rules';
import { TIME } from '../shared';
import type { Crop } from '../types';
import { addressOf } from '../views/pictures';
import { viewOf } from './crop';
import './close.css';

/** Drawn as large as this, and scaled by the page. More would be slow on old phones. */
const WIDE = 1200;
/** So much wider than itself, and the nearer picture has gone: at its edges nobody shall see that there are two */
const FADE = 0.25;
/** Never faster than this, in e-folds a second: a picture that came late must not jump */
const HURRY = 1.5;

interface Layer { image: HTMLImageElement; crop: Crop }
function paint(canvas: HTMLCanvasElement, layers: readonly Layer[], [left, top, wide]: Crop): void {
  const ctx = canvas.getContext('2d'), { width, height } = canvas;
  if (!ctx) return;
  // The widest one first, and nothing that is hidden anyway
  const over = (crop: Crop): number => Math.max(0, Math.min(1, 1 - (wide / crop[2] - 1) / FADE)), first = layers.findIndex(({ crop }) => crop[2] < 1 && over(crop) === 1);
  for (const { image, crop } of layers.slice(0, first < 0 ? undefined : first + 1).reverse()) {
    ctx.globalAlpha = crop[2] === 1 ? 1 : over(crop);
    if (ctx.globalAlpha) ctx.drawImage(image, ((crop[0] - left) / wide) * width, ((crop[1] - top) / wide) * height, (crop[2] / wide) * width, (crop[2] / wide) * height);
  }
}

export interface NearProps {
  question: QuestionView;
  /** unveil: after so many milliseconds it goes back to the whole picture. whole: has to be there by now, at once if nothing was shown yet. Neither: it stays as it is. */
  unveil?: number;
  whole?: boolean;
}

export function Near({ question, unveil, whole = false }: NearProps) {
  const canvas = useRef<HTMLCanvasElement>(null), shown = useRef(0);
  const [images, setImages] = useState<Record<string, HTMLImageElement>>({});
  const { picture, wider = [], crops = [] } = question, names = [picture ?? '', ...wider], all: Crop[] = [...crops, [0, 0, 1]];
  useEffect(() => {
    let gone = false;
    for (const name of names) {
      const address = addressOf(name);
      if (!address || images[name]) continue;
      const image = new Image();
      image.onload = () => { if (!gone) setImages((before) => ({ ...before, [name]: image })); };
      image.src = address;
    }
    return () => { gone = true; };
  }, [names.join(' ')]);

  const layers = names.flatMap((name, i): Layer[] => (images[name] && all[i] ? [{ image: images[name], crop: all[i] }] : [])), nearest = layers[0]?.image;
  useEffect(() => {
    if (!canvas.current || !nearest || images[names[0]!] !== nearest) return;
    const start = performance.now(), near = crops[0]![2], from = shown.current || near;
    let frame = 0, last = start, painted = 0;
    /** How wide it has to be now */
    const wanted = (now: number): number => {
      if (whole) return 1;
      if (unveil === undefined) return near;
      const t = Math.max(0, Math.min(1, (now - start - unveil) / TIME.unveil));
      return from ** (1 - t * t * (3 - 2 * t));
    };
    const tick = (): void => {
      // Gone from the page, this comes a bit before the end of the effect
      if (!canvas.current) return;
      // Nothing beyond what has arrived so far
      const now = performance.now(), may = layers[layers.length - 1]!.crop[2], goal = Math.min(may, wanted(now));
      shown.current = shown.current ? Math.min(goal, shown.current * Math.exp((HURRY * (now - last)) / 1000)) : goal;
      last = now;
      if (shown.current !== painted) { painted = shown.current; paint(canvas.current, layers, viewOf(painted, crops)); }
      const still = unveil === undefined && !whole;
      if (painted < 1 && !(still && painted === goal)) frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, [layers.length, nearest, unveil !== undefined, whole]);
  return <div class="photo">{nearest && <canvas ref={canvas} width={WIDE} height={Math.round((WIDE * nearest.naturalHeight) / nearest.naturalWidth)} />}</div>;
}
