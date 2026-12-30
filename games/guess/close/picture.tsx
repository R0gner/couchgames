/** Something from very near: stays as it is, slowly gets wider while everybody is guessing, and goes back to the whole picture before the answer. */
import { useEffect, useRef, useState } from 'preact/hooks';
import type { QuestionView } from '../rules';
import { TIME } from '../shared';
import { text } from '../texts/index';
import type { Crop } from '../types';
import { addressOf } from '../views/pictures';
import { shareAt, viewOf, widthAt } from './zoom';
import './close.css';

/** Drawn as large as this, and scaled by the page. More would be slow on old phones. */
const WIDE = 1200;
/** So much wider than itself, and the nearer picture has gone: at its edges nobody shall see that there are two */
const FADE = 0.25;
/** Never faster than this, in e-folds a second: a picture that came late, or a clock that was wrong, must not jump */
const HURRY = 1.5;

/** Milliseconds since the question appeared, as the server has it. Every message is a bit late, so the earliest one is right. */
function useSince({ at }: QuestionView): () => number {
  const began = useRef(Infinity);
  if (at !== undefined) began.current = Math.min(began.current, performance.now() - at * 1000);
  return () => performance.now() - began.current;
}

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
  /** unveil: after so many milliseconds it goes back to the whole picture. whole: is there at once. Neither: as the question says. */
  unveil?: number;
  whole?: boolean;
}

export function Near({ question, unveil, whole = false }: NearProps) {
  const canvas = useRef<HTMLCanvasElement>(null), since = useSince(question), shown = useRef(0);
  const [images, setImages] = useState<Record<string, HTMLImageElement>>({});
  const { picture, wider = [], crops = [], at } = question, names = [picture ?? '', ...wider], all: Crop[] = [...crops, [0, 0, 1]];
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
    const start = performance.now(), near = crops[0]![2], from = shown.current || (at === undefined ? near : widthAt(at * 1000, crops));
    let frame = 0, last = start, painted = 0;
    /** How wide it has to be now */
    const wanted = (now: number): number => {
      if (whole) return 1;
      if (unveil === undefined) return at === undefined ? near : widthAt(since(), crops);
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
      const still = at === undefined && unveil === undefined && !whole;
      if (painted < 1 && !(still && painted === goal)) frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, [layers.length, nearest, unveil !== undefined, whole]);
  return <div class="photo">{nearest && <canvas ref={canvas} width={WIDE} height={Math.round((WIDE * nearest.naturalHeight) / nearest.naturalWidth)} />}</div>;
}

/** What an answer brings now, if it is right */
export function Worth({ question }: { question: QuestionView }) {
  const since = useSince(question), now = (): number => Math.round(100 * shareAt(since())), [points, setPoints] = useState(now);
  useEffect(() => {
    const timer = window.setInterval(() => setPoints(now()), 200);
    return () => window.clearInterval(timer);
  }, []);
  return <p class="worth">{text.close.now} <b>{text.close.points(points)}</b></p>;
}
