/** @jsxImportSource preact */
/**
 * What the games look like on the big screen: boxes on shelves in one scrolling vertical list. This is the one file to exchange for
 * another look. It says how the games are divided into rows, draws all shelves, and keeps the focused row in view.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { LibraryGame, State } from './data';
import type { Fit } from '../../fits';
import { Picture, Wishes, nameOf, say, tagOf, wishesFor } from './parts';
import { sections, type Section, type Shelf } from './shelves';
import { Decor, Sign, type SignId } from './signs';
import { text } from './texts/index';

/** In rem, a hundredth of the width. The same numbers are in library.css. */
const ROOM = 37.1, HEADING = 2.6, BETWEEN = 1.35, PLANK = 2.6;
/** Dense step only when up to 8 games all fit without scrolling (e.g. 5 + 1 when setting up alone) */
const DENSE_LIMIT = 8, DENSE_HEADING = 2.3, DENSE_BETWEEN = 0.85, DENSE_PLANK = 2.0, DENSE_SHADOW = 0.35;
/** How much of a neighbouring row stays visible above and below the focused one, in rem */
const PEEK_TOP = 2.6, PEEK_BOTTOM = 3.8;
interface Size { columns: number; height: number; letters: number; dense?: true }
/**
 * From roomy to dense: 8.4 rem is only used for up to 8 games when everything then fits without scrolling (like 5 + 1 for a host
 * alone with today's six games). With more games boxes stay at 10.4 rem and the list scrolls.
 */
const SIZES: readonly Size[] = [
  { columns: 3, height: 12.3, letters: 2.3 },
  { columns: 3, height: 10.4, letters: 2.1 },
  { columns: 4, height: 10.4, letters: 1.75 },
  { columns: 4, height: 8.4, letters: 1.72, dense: true },
];
const USUAL = SIZES[2]!;

const heightOf = (list: readonly Section[], s: Size): number =>
  list.reduce((n, part) => n + (s.dense ? DENSE_HEADING : HEADING) + part.rows.length * (s.height + (s.dense ? DENSE_PLANK : PLANK)), 0)
  + Math.max(0, list.length - 1) * (s.dense ? DENSE_BETWEEN : BETWEEN)
  + (s.dense ? DENSE_SHADOW : 0);

export interface Arranged { sections: Section[]; size: Size }
/** less: so much of the height is needed for something else, in rem */
export function arrange(list: readonly Shelf[], less = 0): Arranged {
  const count = list.reduce((n, s) => n + s.entries.length, 0), room = ROOM - less;
  const size = SIZES.find((s) => (!s.dense || count <= DENSE_LIMIT) && heightOf(sections(list, s.columns), s) <= room + 0.001) ?? USUAL;
  return { size, sections: sections(list, size.columns) };
}

const SIGN: Readonly<Record<string, SignId>> = { apart: 'couch', input: 'phone', screen: 'laptop', device: 'own', few: 'people', many: 'people' };

interface BoxProps { game: LibraryGame; fit: Fit; state: State; focus: 'on' | 'open' | ''; mine: boolean; looking?: string; last: boolean; onPick(): void }
function Box({ game, fit, state, focus, mine, looking, last, onPick }: BoxProps) {
  const tag = mine ? text.yourWish : looking ? text.looks(looking) : last ? text.justPlayed : tagOf(state, fit);
  return (
    <button type="button" tabIndex={-1} class={`lb-box ${fit.fits.length ? '' : 'not'} ${focus} ${mine ? 'mine' : ''}`} data-game={game.description.id} aria-current={focus ? 'true' : undefined} onClick={onPick}>
      <span class="lb-window"><Picture game={game} />{tag && <span class="lb-tag">{tag}</span>}</span>
      <b>{nameOf(game)}</b>
      <Wishes of={wishesFor(state, game.description.id)} />
    </button>
  );
}

/** Where to scroll so that the focused row, its heading if it is first on its shelf, and a glimpse of the next or previous row are in view */
function targetScroll(el: HTMLElement, game: string): number {
  const box = Array.from(el.querySelectorAll<HTMLElement>('.lb-box')).find((e) => e.dataset.game === game);
  const row = box?.closest<HTMLElement>('.lb-row');
  if (!row) return el.scrollTop;
  const allRows = Array.from(el.querySelectorAll<HTMLElement>('.lb-row')), index = allRows.indexOf(row);
  if (index <= 0) return 0;
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 12.8;
  const shelf = row.closest<HTMLElement>('.lb-shelf'), firstInShelf = shelf?.querySelector('.lb-row') === row;
  const plank = row.nextElementSibling as HTMLElement | null;
  const base = el.getBoundingClientRect().top;
  const topOf = (node: HTMLElement) => el.scrollTop + node.getBoundingClientRect().top - base;
  const botOf = (node: HTMLElement) => el.scrollTop + node.getBoundingClientRect().bottom - base;
  const head = firstInShelf ? shelf?.querySelector<HTMLElement>('h2') : null;
  const needTop = topOf(head ?? row) - PEEK_TOP * rem;
  const needBot = index === allRows.length - 1 ? el.scrollHeight : botOf(plank ?? row) + (0.5 + PEEK_BOTTOM) * rem;
  const view = el.clientHeight, max = Math.max(0, el.scrollHeight - view), cur = el.scrollTop;
  const minS = needBot - view, maxS = needTop;
  const next = minS > maxS ? maxS : cur < minS ? minS : cur > maxS ? maxS : cur;
  return Math.max(0, Math.min(max, Math.round(next)));
}

export interface ShelvesProps { arranged: Arranged; state: State; game: string; here: boolean; /** The wish of whoever sits at this guest screen */ wished?: string; /** Name of whoever chooses, if they are not here */ looking?: string; onPick(id: string): void }
/** game: the open one. here: the focus is on it, and not on something next to the shelves. */
export function Shelves({ arranged: { sections: all, size }, state, game, here, wished, looking, onPick }: ShelvesProps) {
  const box = useRef<HTMLDivElement>(null), anim = useRef(0), mounted = useRef(false), current = useRef(game);
  current.current = game;
  const [fade, setFade] = useState({ top: false, bottom: false });
  const stop = useCallback(() => { if (anim.current) { cancelAnimationFrame(anim.current); anim.current = 0; } }, []);
  const updateFade = useCallback(() => {
    const el = box.current;
    if (!el) return;
    const top = el.scrollTop > 2, bottom = el.scrollTop + el.clientHeight < el.scrollHeight - 2;
    setFade((was) => (was.top === top && was.bottom === bottom ? was : { top, bottom }));
  }, []);
  const reveal = useCallback((instant: boolean) => {
    const el = box.current;
    if (!el) return;
    stop();
    const to = targetScroll(el, current.current), from = el.scrollTop;
    if (Math.abs(to - from) < 1) { updateFade(); return; }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dur = instant || reduced ? 0 : (parseFloat(getComputedStyle(el).transitionDuration) || 0) * 1000;
    if (!dur) { el.scrollTop = to; updateFade(); return; }
    let t0 = 0;
    const tick = (now: number): void => {
      if ((parseFloat(getComputedStyle(el).transitionDuration) || 0) === 0) { el.scrollTop = to; anim.current = 0; updateFade(); return; }
      if (!t0) t0 = now;
      const p = Math.min(1, (now - t0) / dur), ease = 1 - (1 - p) ** 3;
      el.scrollTop = from + (to - from) * ease;
      updateFade();
      if (p < 1) anim.current = requestAnimationFrame(tick); else anim.current = 0;
    };
    anim.current = requestAnimationFrame(tick);
  }, [stop, updateFade]);

  useLayoutEffect(() => {
    reveal(!mounted.current);
    mounted.current = true;
  }, [all, size, game, here, reveal]);

  useEffect(() => stop, [stop]);

  useEffect(() => {
    const onResize = () => { reveal(true); };
    const onKey = (e: KeyboardEvent) => { if (here && /^Arrow/.test(e.key)) queueMicrotask(() => { if (!anim.current) reveal(false); }); };
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('resize', onResize); window.removeEventListener('keydown', onKey); };
  }, [here, reveal]);

  return (
    <div ref={box} class={`lb-shelves ${size.columns > 3 ? 'many' : ''} ${size.dense ? 'dense' : ''} ${fade.top ? 'fade-top' : ''} ${fade.bottom ? 'fade-bottom' : ''}`}
      style={{ '--n': size.columns, '--h': `${size.height}rem`, '--f': `${size.letters}rem` }}
      onScroll={updateFade} onWheel={stop} onTouchStart={stop} onPointerDown={stop}>
      {all.map((part, i) => (
        <section key={i} class="lb-shelf">
          <h2><Sign id={part.reason ? SIGN[part.reason.why]! : 'people'} /><span>{part.reason ? say(state, part.reason, 'shelf') : text.fits}</span></h2>
          {part.rows.map((row) => [
            <div key={row[0]!.id} class="lb-row">
              {row.map((e) => <Box key={e.id} game={e.game} fit={e.fit} state={state} last={e.id === state.last} mine={e.id === wished} looking={e.id === game ? looking : undefined} focus={e.id !== game ? '' : here ? 'on' : 'open'} onPick={() => onPick(e.id)} />)}
              {row.length < size.columns && <Decor places={size.columns - row.length} />}
            </div>,
            <div key={`${row[0]!.id}-plank`} class="lb-plank" />,
          ])}
        </section>
      ))}
    </div>
  );
}
