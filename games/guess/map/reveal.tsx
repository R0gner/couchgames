import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { ease, fillCanvas, watchSize } from './canvas';
import { countryBox } from './countries';
import { between, fit, project, REGIONS, toScreen, ways, world, type MapName, type Point, type Size, type View } from './geo';
import { boxAt, overlap, placeLabels, type Box } from './labels';
import { paint, readColors, type Lit } from './paint';
import { kilometres, noGuess, SHORT } from './texts/index';
import { COUNTRIES } from './texts/countries.de';
import { STATES } from './texts/states.de';
import './map.css';

/** country: code of one that lights up as a whole */
export interface MapAnswer { lat: number; lon: number; name: string; country?: string }
/** Whoever did not guess has null in lat, lon and km */
export interface MapGuess {
  name: string; color: string; lat: number | null; lon: number | null; km: number | null;
  country?: string;
  /** Instead of the kilometres */
  far?: string;
}
/** The pins of everybody, then the right place, then the distances */
export type RevealStep = 'guesses' | 'answer' | 'distances';

interface Props {
  /** May still be null in the step "guesses", if the server does not tell it before */
  answer: MapAnswer | null;
  guesses: readonly MapGuess[];
  /** Left out: everything plays by itself, one after the other. */
  step?: RevealStep;
  /** The world if it is left out */
  map?: MapName;
  /** In somebody's hand: nothing has a name, who is who and what it is called stand somewhere else */
  close?: boolean;
}

const GLIDE = 2000, PIN = 900, PAUSE = 1000, ANSWER = 2500, GROW = 900;
const STEPS: readonly RevealStep[] = ['guesses', 'answer', 'distances'];
/** Milliseconds from the beginning until a step begins, and until everything is visible */
export const revealTimes = (guesses: number) => {
  const answer = GLIDE + guesses * PIN + PAUSE, distances = answer + ANSWER;
  return { guesses: 0, answer, distances, end: distances + GROW };
};

/** A hundredth of the height of the map, or of most of the TV if the map is only a part of it: names have to be readable from far away */
/** In the hand nothing gets smaller than what can be read */
const CLOSE = 5.6;
const unit = (size: Size, close: boolean): number => close ? CLOSE : Math.max(size.height, Math.min(window.innerHeight, window.innerWidth * 0.5625) * 0.85) / 100;

type Placed = MapGuess & { lat: number; lon: number };
const isPlaced = (guess: MapGuess): guess is Placed => guess.lat !== null && guess.lon !== null;

/** The map on the TV that shows who was how close, fills the element around it. */
export const MapReveal = ({ answer, guesses, step, map = 'world', close = false }: Props) => {
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState<Size | null>(null), [now, setNow] = useState(() => performance.now());
  const placed = guesses.filter(isPlaced), missing = guesses.filter(g => !isPlaced(g));
  const times = revealTimes(placed.length);

  // When every step has begun. Whoever comes in the middle sees at once what was before.
  const begun = useRef<Partial<Record<RevealStep, number>>>({}), mounted = useRef(now);
  if (step) STEPS.slice(0, STEPS.indexOf(step) + 1).forEach(s => {
    begun.current[s] ??= now === mounted.current && step !== 'guesses' ? -Infinity : performance.now();
  });
  const since = (s: RevealStep) => step ? now - (begun.current[s] ?? Infinity) : now - mounted.current - times[s];

  useEffect(() => watchSize(root.current!, setSize), []);

  const key = JSON.stringify([answer, guesses, size, map]);
  const scene = useMemo(() => size && arrange(map, size, answer, placed, missing.length > 0 && !close, root.current!, close), [key]);

  // Where the picture comes from and goes to
  const camera = useRef<{ from: View; to: View; start: number } | null>(null), seen = useRef<Size | null>(null);
  if (scene && size && camera.current?.to !== scene.view) {
    const turned = seen.current !== size, first = !camera.current;
    const from = first ? world(size, REGIONS[map]) : turned ? scene.view : viewAt(camera.current!, now);
    const late = first && step && step !== 'guesses';
    camera.current = { from: late ? scene.view : from, to: scene.view, start: first ? mounted.current : performance.now() };
    seen.current = size;
  }
  const moving = camera.current ? now - camera.current.start < GLIDE : true;
  const busy = moving || !step && since('distances') < GROW
    || !!step && (since('guesses') < GLIDE + placed.length * PIN || since(step) < GROW * 2);

  useEffect(() => {
    if (!busy) return;
    const frame = requestAnimationFrame(() => setNow(performance.now()));
    return () => cancelAnimationFrame(frame);
  });
  // A new step needs a first frame of its own
  useEffect(() => setNow(performance.now()), [step, key]);

  const appeared = (pin: Pin) => pin.answer ? ease(since('answer') / 500) : ease((since('guesses') - GLIDE - pin.turn * PIN) / 400);
  // The answer comes last, so it covers a guess that was right
  const lit: Lit[] = scene ? scene.pins.slice().reverse().flatMap(pin => {
    const strength = appeared(pin) * (pin.answer ? 1 : 0.6);
    return pin.country && strength ? [{ code: pin.country, color: pin.color, strength }] : [];
  }) : [];
  const view = camera.current && viewAt(camera.current, now);
  useEffect(() => {
    if (!view || !size || !scene) return;
    // A television is weak and far away, more than this many pixels only make it slow
    const ratio = Math.min(window.devicePixelRatio || 1, 1920 / size.width), u = unit(size, close);
    fillCanvas(canvas.current!, size, ratio);
    const ctx = canvas.current!.getContext('2d', { alpha: false })!;
    paint(ctx, map, view, size, ratio, scene.colors, u / 5, lit);
    ctx.globalAlpha = ease((now - camera.current!.start - GLIDE * 0.7) / (GLIDE * 0.3));
    ctx.font = scene.countryFont;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = u * 0.7;
    ctx.strokeStyle = scene.colors.land;
    ctx.fillStyle = scene.countryColor;
    for (const { name, at } of scene.countries) {
      const p = toScreen(at, view, size);
      ctx.strokeText(name, p.x, p.y);
      ctx.fillText(name, p.x, p.y);
    }
    ctx.globalAlpha = 1;
  }, [scene, view?.x, view?.y, view?.scale, moving, JSON.stringify(lit)]);

  const grown = ease(since('distances') / GROW);
  const u = size ? unit(size, close) : 0;
  return (
    <div class="map-reveal" ref={root} data-testid="map-reveal" data-busy={String(busy)} style={{ '--u': `${u}px` }}>
      <canvas ref={canvas} />
      {scene && view && size && <>
        <svg aria-hidden="true">
          {grown > 0 && scene.pins.map(pin => pin.answer || pin.country || !scene.target ? null : ways(pin.point, scene.target, view, size).map(([a, b]) => (
            <line x1={b.x + (a.x - b.x) * grown} y1={b.y + (a.y - b.y) * grown} x2={b.x} y2={b.y}
              stroke={pin.color} stroke-width={u * 0.8} stroke-dasharray={`${u * 1.8} ${u * 1.6}`} stroke-linecap="round" />
          )))}
          {scene.pins.map(pin => {
            const visible = appeared(pin);
            if (!visible) return null;
            const p = toScreen(pin.point, view, size), r = scene.dot * visible;
            return <g data-testid={pin.answer ? 'map-answer' : 'map-guess'}>
              <line x1={p.x} y1={p.y} x2={p.x + pin.dx * visible} y2={p.y + pin.dy * visible} stroke={pin.color} stroke-width={u * 0.5} />
              <circle cx={p.x} cy={p.y} r={pin.answer ? r * 1.9 : r} fill={pin.color} stroke="#fff" stroke-width={u * 0.5} />
              {pin.answer && <circle cx={p.x} cy={p.y} r={r * 0.8} fill="#fff" />}
            </g>;
          })}
        </svg>
        {scene.pins.map(pin => {
          const visible = close ? 0 : appeared(pin);
          if (!visible) return null;
          const p = toScreen(pin.point, view, size);
          return (
            <div class={pin.answer ? 'map-plate answer' : 'map-plate'} data-testid="map-plate" style={{
              '--color': pin.color, opacity: visible, maxWidth: `${pin.width}px`,
              transform: `translate(${p.x + pin.dx}px, ${p.y + pin.dy}px) translate(${pin.side}%, -50%)`,
            }}>
              <span>{pin.name}</span>
              {grown > 0 && pin.far && <b style={{ opacity: grown }}>{pin.far}</b>}
            </div>
          );
        })}
        {missing.length > 0 && !close && !moving && <div class="map-missing">{noGuess} {missing.map(g => g.name).join(', ')}</div>}
      </>}
    </div>
  );
};

const viewAt = ({ from, to, start }: { from: View; to: View; start: number }, now: number) => between(from, to, ease((now - start) / GLIDE));

interface Pin {
  answer: boolean; name: string; color: string; far: string; country?: string; point: Point;
  /** Which one appears when */
  turn: number;
  /** From the pin to the edge of the plate that is next to it, and where the plate goes from there */
  dx: number; dy: number; side: 0 | -50 | -100; width: number;
}

let pencil: CanvasRenderingContext2D | null = null;
const textWidth = (font: string, text: string) => {
  pencil ??= document.createElement('canvas').getContext('2d')!;
  pencil.font = font;
  return pencil.measureText(text).width;
};

const corners = (country: string): Point[] => { const b = countryBox(country); return [{ x: b.left, y: b.top }, { x: b.right, y: b.bottom }]; };

const NAMES = { world: COUNTRIES, germany: [...STATES, ...COUNTRIES.filter(([name]) => name !== 'Deutschland')] };

/** Where everything stands once the picture has stopped moving */
const arrange = (map: MapName, size: Size, answer: MapAnswer | null, guesses: readonly Placed[], strip: boolean, element: Element, close: boolean) => {
  const u = unit(size, close), dot = u * 1.7, style = getComputedStyle(element), family = style.fontFamily;
  const color = (name: string, otherwise: string) => style.getPropertyValue(`--map-${name}`).trim() || otherwise;
  const all = [
    ...(answer ? [{ ...answer, answer: true, color: color('answer', '#1d7a3e'), far: '', turn: 0 }] : []),
    ...guesses.map((g, turn) => ({ ...g, answer: false, far: g.far ?? (g.km === null ? '' : kilometres(g.km)), turn })),
  ].map(p => ({ ...p, point: project(p) }));
  const view = fit(all.flatMap(p => p.country ? [p.point, ...corners(p.country)] : [p.point]), size, { x: size.width * 0.17, y: size.height * 0.15 }, REGIONS[map].least, REGIONS[map]);

  const labels = (close ? [] : all).map(p => {
    const name = textWidth(`700 ${u * (p.answer ? 4.4 : 3.6)}px ${family}`, p.name) + u * 4.2;
    const wanted = name + (p.far ? textWidth(`700 ${u * 3.6}px ${family}`, p.far) + u * 1.8 : 0);
    return { at: toScreen(p.point, view, size), width: Math.min(wanted, size.width * (p.answer || p.country ? 0.85 : 0.36)), height: u * (p.answer ? 7 : 5.6) };
  });
  const bottom: Box[] = strip ? [{ left: 0, right: size.width, top: size.height - u * 9, bottom: size.height }] : [];
  const spots = placeLabels(labels, dot, size, bottom);
  const pins: Pin[] = all.map(({ answer, name, color, far, country, point, turn }, i) => {
    if (!labels[i]) return { answer, name, color, far, country, point, turn, width: 0, side: 0, dx: 0, dy: 0 };
    const { at, width } = labels[i]!, spot = spots[i]!, away = spot.x - at.x;
    // It gets wider with the distance, away from the pin
    const side = Math.abs(away) < width / 4 ? -50 : away > 0 ? 0 : -100;
    return { answer, name, color, far, country, point, turn, width, side, dx: away - (side === 0 ? width / 2 : side === -100 ? -width / 2 : 0), dy: spot.y - at.y };
  });

  const countryFont = `600 ${u * (close ? 3.6 : 3)}px ${family}`;
  const taken: Box[] = [...bottom, ...spots.map((s, i) => boxAt(s, labels[i]!.width, labels[i]!.height)), ...labels.map(l => boxAt(l.at, dot * 3, dot * 3))];
  const countries: { name: string; at: Point }[] = [];
  for (const [long, lat, lon, wide] of NAMES[map]) {
    const name = SHORT[long] ?? long, at = project({ lat, lon }), p = toScreen(at, view, size), width = textWidth(countryFont, name);
    const box = boxAt(p, width + u * 2, u * 4);
    const inside = box.left > 0 && box.top > 0 && box.right < size.width && box.bottom < size.height;
    if (!inside || wide / 360 * view.scale < width * 0.55 || taken.some(t => overlap(t, box))) continue;
    taken.push(box);
    countries.push({ name, at });
  }
  return { view, dot, pins, target: answer && project(answer), colors: readColors(element), countries, countryFont, countryColor: color('country', '#7a6a50') };
};
