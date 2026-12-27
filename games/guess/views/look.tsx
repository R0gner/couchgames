/** The picture of a question on the whole phone, for whoever does not see the TV so well. It is only loaded when somebody wants to see it. */
import { useEffect, useRef, useState } from 'preact/hooks';
import { Button } from '../../../frame/client/parts';
import { TimeLeft } from '../../../frame/client/time';
import { DrawnPicture } from '../amounts/picture';
import { DrawPicture } from '../draw/show';
import { CountryPicture } from '../flags/picture';
import type { QuestionView } from '../rules';
import { text } from '../texts/index';
import { addressOf } from './pictures';

/** Is there something to look at, right now? */
export const hasLook = (q: QuestionView): boolean => !!(q.picture || q.drawn || q.shape);

/** A picture with a hill and the sun, and what it is */
export const LookButton = ({ onClick }: { onClick(): void }) => (
  <button type="button" class="look-button" onClick={onClick}>
    <svg viewBox="0 0 44 34" aria-hidden="true"><rect x="2" y="2" width="40" height="30" rx="6" fill="#86d5e6" stroke="currentColor" stroke-width="3.5" /><circle cx="14" cy="12" r="4" fill="#ffc63f" /><path d="M5 29L18 17l7 6 6-6 9 10v2Z" fill="#16834a" /></svg>
    {text.look}
  </button>
);

function PhotoLook({ address }: { address: string | undefined }) {
  const [there, setThere] = useState(false);
  return <>{!there && <p>{text.loading}</p>}{address && <img src={address} alt="" draggable={false} onLoad={() => setThere(true)} />}</>;
}

function Content({ question: q }: { question: QuestionView }) {
  if (q.drawn) return <DrawnPicture drawn={q.drawn} />;
  if (q.shape) return <DrawPicture shape={q.shape} />;
  if (q.show) return <CountryPicture show={q.show} picture={q.picture ?? ''} />;
  return <PhotoLook address={addressOf(q.picture)} />;
}

const MOST = 5, TAPPED = 2.5, SHAKE = 12;
interface Zoom { scale: number; x: number; y: number }
const WHOLE: Zoom = { scale: 1, x: 0, y: 0 };

/** A tap shows it larger and the next one all of it again, a finger moves it, two make it larger. Nobody needs to know that. */
function useZoom() {
  const box = useRef<HTMLDivElement>(null), [zoom, setZoom] = useState<Zoom>(WHOLE), now = useRef(WHOLE);
  useEffect(() => {
    const el = box.current!, fingers = new Map<number, { x: number; y: number }>();
    let dragged = false, came = { x: 0, y: 0 };
    const at = (e: PointerEvent) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 }; };
    const set = (z: Zoom) => {
      const scale = Math.max(1, Math.min(MOST, z.scale)), wide = (el.clientWidth * (scale - 1)) / 2, high = (el.clientHeight * (scale - 1)) / 2;
      now.current = { scale, x: Math.max(-wide, Math.min(wide, z.x)), y: Math.max(-high, Math.min(high, z.y)) };
      setZoom(now.current);
    };
    /** The point below p stays below p */
    const around = (p: { x: number; y: number }, scale: number) => {
      const z = now.current, by = Math.max(1, Math.min(MOST, scale)) / z.scale;
      set({ scale: z.scale * by, x: p.x - (p.x - z.x) * by, y: p.y - (p.y - z.y) * by });
    };
    const pair = () => { const [a, b] = Array.from(fingers.values()) as [Zoom, Zoom]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, wide: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)) }; };
    const down = (e: PointerEvent) => {
      if (!fingers.size) { dragged = false; came = at(e); } else dragged = true;
      fingers.set(e.pointerId, at(e));
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      const before = fingers.get(e.pointerId), p = at(e);
      if (!before) return;
      if (!dragged && Math.hypot(p.x - came.x, p.y - came.y) < SHAKE) return;
      dragged = true;
      const two = fingers.size === 2 ? pair() : null;
      fingers.set(e.pointerId, p);
      const z = now.current;
      if (!two) { set({ ...z, x: z.x + p.x - before.x, y: z.y + p.y - before.y }); return; }
      const after = pair();
      set({ ...z, x: z.x + after.x - two.x, y: z.y + after.y - two.y });
      around(after, (z.scale * after.wide) / two.wide);
    };
    const up = (e: PointerEvent) => {
      if (!fingers.delete(e.pointerId) || dragged || e.type !== 'pointerup') return;
      if (now.current.scale > 1) set(WHOLE); else around(at(e), TAPPED);
    };
    const all = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up]] as const;
    all.forEach(([type, on]) => el.addEventListener(type, on));
    // The phone was turned
    const turned = () => set(WHOLE);
    window.addEventListener('resize', turned);
    return () => { all.forEach(([type, on]) => el.removeEventListener(type, on)); window.removeEventListener('resize', turned); };
  }, []);
  return { box, zoom };
}

export function Look({ question, left, onBack }: { question: QuestionView; left: number | null; onBack(): void }) {
  const { box, zoom } = useZoom();
  return (
    <div class="phone look">
      <TimeLeft seconds={left} />
      <div class="look-box" ref={box}><div class={`look-picture ${zoom.scale > 1 ? 'large' : ''}`} style={{ transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})` }}><Content question={question} /></div></div>
      <Button onClick={onBack}>{text.lookBack}</Button>
    </div>
  );
}
