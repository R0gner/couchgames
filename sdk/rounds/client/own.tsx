/** What the pages for whoever has only one device (#33) have in common: finding out how much fits, arrows on a computer, who is done, the ranking. */
import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Figure } from '../../../frame/client/figures';
import { ForAll } from '../../../frame/client/hold';
import { COLORS } from '../../../frame/client/parts';
import type { Seat } from '../../../frame/protocol';
import { formatNumber } from '../../../frame/texts/index';
import './own.css';

/** The last step of making room */
export const LEAST_ROOM = 4;
const tooHigh = (e: Element): boolean => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1;
/** What stands on a card, as high as it will be: figures that are still on their way into it do not count for the browser */
const tooFull = (e: Element): boolean => tooHigh(e) || Array.from(e.children).reduce((n, c) => n + (c as HTMLElement).offsetHeight, 0) > e.clientHeight - 2 * parseFloat(getComputedStyle(e).paddingTop);

/**
 * Nothing scrolls, so whatever does not fit is drawn with less: room goes from 0, where everything has its place, up to LEAST_ROOM.
 * what: what is shown; as long as it stays the same nothing grows again. parts: what else must not be cut off. cards: whose words have to fit as well.
 */
export function useRoom(what: string, parts = 'main', cards = ''): { page: { current: HTMLDivElement | null }; room: number } {
  const page = useRef<HTMLDivElement>(null), [size, setSize] = useState(''), [was, setWas] = useState({ key: '', room: 0 }), [, setTaps] = useState(0);
  const key = `${what} ${size}`, room = was.key === key ? was.room : 0;
  useEffect(() => {
    const resized = (): void => setSize(`${window.innerWidth}x${window.innerHeight}`);
    // A part of the page may ask something back, which needs more room, and only that part knows
    const tapped = (): void => { window.requestAnimationFrame(() => setTaps((n) => n + 1)); };
    window.addEventListener('resize', resized);
    window.addEventListener('click', tapped);
    return () => { window.removeEventListener('resize', resized); window.removeEventListener('click', tapped); };
  }, []);
  useLayoutEffect(() => {
    const e = page.current;
    if (!e || room >= LEAST_ROOM) return;
    const all = (which: string): Element[] => (which ? Array.from(e.querySelectorAll(which)) : []);
    if (tooHigh(e) || all(parts).some(tooHigh) || all(cards).some(tooFull)) setWas({ key, room: room + 1 });
  });
  return { page, room };
}

/** So small the letters of a name get, in pixels: only as much as it takes, and only where there is no room left beside it */
const SMALLEST = 14;
/** For one line, like a name: where it does not fit its letters get smaller. Whatever still has no room ends at the right edge, so that its beginning can be read. */
export function useFit(line: string): { current: HTMLElement | null } {
  const at = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const e = at.current!, fit = (): void => {
      // The room there is can only be seen with its usual letters
      e.style.fontSize = '';
      const room = e.clientWidth, needed = e.scrollWidth;
      if (room && needed > room) e.style.fontSize = `${Math.max(SMALLEST, Math.floor((parseFloat(getComputedStyle(e).fontSize) * room * 4) / needed) / 4)}px`;
    }, observer = new ResizeObserver(fit);
    fit();
    observer.observe(e);
    // With small letters it does not grow by itself when there is more room again
    observer.observe(e.parentElement!);
    return () => observer.disconnect();
  }, [line]);
  return at;
}

/** On a computer the arrows go through the buttons. Not while something is typed. */
export function useArrows(page: { current: HTMLDivElement | null }): void {
  useEffect(() => {
    const key = (e: KeyboardEvent): void => {
      const step = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key];
      if (!step || !page.current || document.activeElement instanceof HTMLInputElement) return;
      const all = Array.from(page.current.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')), at = all.indexOf(document.activeElement as HTMLButtonElement);
      all[at < 0 ? 0 : (at + step + all.length) % all.length]?.focus();
      e.preventDefault();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
}

const Tick = () => <svg class="own-tick" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#16834a" /><path d="M10 21l7 7 13-15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" /></svg>;

/** Everybody, and who is done */
export const Faces = ({ players, done }: { players: readonly Seat[]; done: readonly string[] }) => (
  <div class={`own-faces ${players.length > 5 ? 'full' : ''}`}>
    {players.map((p) => {
      const ready = done.includes(p.id);
      return <span key={p.id} class={ready ? 'done' : ''} data-player={p.name}><Figure look={p.look} color={p.color} mood={!p.here ? 'sleep' : ready ? 'happy' : 'wait'} />{ready && <Tick />}</span>;
    })}
  </div>
);

/** What the game is about, before the first question. onNext: only for the host. */
export function Rules({ title, lines, next, wait, onNext }: { title: string; lines: readonly string[]; next: string; wait: string; onNext?: (() => void) | undefined }) {
  const { page, room } = useRoom('intro');
  useArrows(page);
  return (
    <div ref={page} class={`phone own-page own-rules room-${room}`}>
      <h1>{title}</h1>
      <main><ol>{lines.map((line, i) => <li key={line}><b>{i + 1}</b><span>{line}</span></li>)}</ol></main>
      {onNext ? <ForAll onBegin={onNext}>{next}</ForAll> : <p>{wait}</p>}
    </div>
  );
}

/** The end: how everybody has done, whoever holds the device is called `me`. children: what comes after it. */
export function Ranking({ title, players, total, you, me, evening, children }: { title: string; players: readonly Seat[]; total: Readonly<Record<string, number>>; you: string; me: string; /** With room for it */ evening?: string; children?: ComponentChildren }) {
  const of = (p: Seat): number => total[p.id] ?? 0, sorted = players.slice().sort((a, b) => of(b) - of(a)), most = Math.max(1, ...sorted.map(of));
  const { page, room } = useRoom('end');
  useArrows(page);
  return (
    <div ref={page} class={`phone own-page own-end room-${Math.min(room, 3)}`}>
      <h1>{title}</h1>
      <main class={sorted.length > 5 ? 'full' : ''}>
        {sorted.map((p, i) => {
          const first = of(p) === of(sorted[0]!);
          return (
            <div key={p.id} class={`own-place ${first ? 'first' : ''}`} style={{ '--delay': `${i * 120}ms`, '--share': of(p) / most }}>
              <Figure look={p.look} color={p.color} mood="happy" crown={first} />
              <div style={{ background: COLORS[p.color] }}><b>{p.id === you ? me : p.name}</b><span>{formatNumber(of(p))}</span></div>
            </div>
          );
        })}
      </main>
      <footer>{room === 0 && evening && <p>{evening}</p>}{children}</footer>
    </div>
  );
}
