import { useEffect, useRef } from 'preact/hooks';
import type { ScreenProps } from '../../views';
import { Figure } from '../../../frame/client/figures';
import { COLORS, tightRow, type Mood } from '../../../frame/client/parts';
import { play } from '../../../frame/client/sound';
import { TimeLeft } from '../../../frame/client/time';
import { Backdrop } from '../../../frame/client/tv';
import type { Seat } from '../../../frame/protocol';
import { formatNumber, formatPoints, names, text as frame } from '../../../frame/texts/index';
import type { Drawn, ScreenView } from '../rules';
import { MOVE } from '../shared';
import { text } from '../texts/index';
import { Count, Stage, pageOf, ratioOf } from './stage';

type Props = ScreenProps<ScreenView>;

export const byTotal = (players: readonly Seat[], view: ScreenView): Seat[] => players.slice().sort((a, b) => (view.total[b.id] ?? 0) - (view.total[a.id] ?? 0));
/** The most points of this round. null: not known yet, nobody has any, or there is nothing to compare it with. */
export const bestOf = (drawn: readonly Drawn[]): number | null => (drawn.length > 1 && Math.max(0, ...drawn.map((d) => d.points ?? 0))) || null;

/** Names with their points, no line ends between the two */
export const standings = (players: readonly { name: string; points: number }[]): string => players.map((p) => `${p.name} ${formatNumber(p.points)}`.replace(/ /g, '\u00a0')).join(', ');

/** Everybody at the bottom: who is done */
function Row({ players, view }: { players: Seat[]; view: ScreenView }) {
  const mood = (p: Seat): Mood => { if (!p.here) return 'sleep'; return view.done.includes(p.id) ? 'happy' : 'wait'; };
  return (
    <div class={`fm-row ${tightRow(players.map((p) => p.name)) ? 'many' : ''}`}>
      {players.map((p) => {
        const done = view.done.includes(p.id);
        return (
          <div key={p.id} class={`fm-seat ${done ? 'done' : ''}`} data-player={p.name}>
            <Figure look={p.look} color={p.color} mood={mood(p)} />
            <b style={{ color: COLORS[p.color] }}>{p.name}</b>
            {done && <svg class="fm-tick" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#16834a" /><path d="M10 21l7 7 13-15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" /></svg>}
          </div>
        );
      })}
    </div>
  );
}

/** Somebody tries to remember: a line that does not know yet where it goes, and a pencil */
const Pencil = () => (
  <svg viewBox="0 0 240 150" aria-hidden="true">
    <rect x="34" y="8" width="150" height="134" rx="9" fill="#fff" stroke="#37123f" stroke-width="6" transform="rotate(-4 109 75)" />
    <path d="M66 96Q58 48 96 42t42 32-30 38" fill="none" stroke="#d8372f" stroke-width="11" stroke-linecap="round" /><path d="M106 113q-10 4-22-1" fill="none" stroke="#d8372f" stroke-width="11" stroke-linecap="round" stroke-dasharray="1 19" />
    <g transform="translate(112 112) rotate(44)" stroke="#37123f" stroke-width="6" stroke-linejoin="round"><rect x="-13" y="-124" width="26" height="22" rx="7" fill="#ff9d84" /><rect x="-13" y="-104" width="26" height="80" fill="#ffc63f" /><path d="M-13 -24H13L0 6Z" fill="#fff" /></g>
  </svg>
);

function Intro() {
  return (
    <div class="screen fm fm-intro">
      <Backdrop />
      <h1>{text.name}</h1>
      <ol>{text.intro.map((line, i) => <li key={line} style={{ '--delay': `${700 + i * 2300}ms` }}><b>{i + 1}</b><span>{line}</span></li>)}</ol>
    </div>
  );
}

function Draw({ players, view }: { players: Seat[]; view: ScreenView }) {
  const waiting = names(players.filter((p) => view.waiting.includes(p.id)).map((p) => p.name));
  const status = (): string => { if (view.ready) return text.ready; return view.done.length ? text.waiting(waiting) : ''; };
  return (
    <div class="screen fm fm-draw">
      <Backdrop />
      <header><TimeLeft seconds={view.left} /><span class="fm-count">{text.round(view.n, view.of)}</span></header>
      <main key={view.n}><Pencil /><p>{text.drawThis}</p><h1 class={view.text.length > 26 ? 'long' : ''}>{view.text}</h1></main>
      <p class="fm-status">{status()}</p>
      <Row players={players} view={view} />
    </div>
  );
}

/** What everybody hears, wherever the picture for all is */
export function useSounds({ phase, step, n, done, drawn }: ScreenView): void {
  const count = useRef(done.length), before = useRef('');
  useEffect(() => { if (done.length > count.current) play('done'); count.current = done.length; }, [done.length]);
  useEffect(() => {
    // Whoever comes back in the middle has missed it
    const late = !before.current && step > 0;
    before.current = phase;
    if (late) return;
    if (phase === 'draw') play('question');
    if (phase === 'end') play('win');
    if (phase !== 'show') return;
    switch (step) {
      case 0: { const timers = drawn.map((_d, i) => window.setTimeout(() => play('guess'), 150 + i * 130)); return () => timers.forEach((t) => window.clearTimeout(t)); }
      case 1: play('answer'); return;
      case 2: { const timer = window.setTimeout(() => play('point'), MOVE.wait + MOVE.slide + MOVE.count); return () => window.clearTimeout(timer); }
      case 3: return;
    }
  }, [phase, step, n]);
}

/** What there is for the drawings once the original is beside them, and what a name takes below each of them. In hundredths of the picture, as in recall.css. */
const WIDE = 64, HIGH = 39.4, NAME = 6.2;
/** So many beside each other as make them the largest. flat: height to width. */
function columnsFor(amount: number, flat: number): number {
  const size = (columns: number): number => Math.min(WIDE / columns - 2, (HIGH / Math.ceil(amount / columns) - NAME) / flat);
  return [1, 2, 3, 4].reduce((best, n) => (n <= Math.max(1, amount) && size(n) > size(best) ? n : best), 1);
}

/** All drawings, then the original in the middle, then it moves to the left and lies down on each of them */
function Show({ session, view }: Props) {
  const { step, solution, paints, paper, drawn } = view, best = step >= 2 ? bestOf(drawn) : null, k = drawn.length > 3 ? 0.6 : 1;
  const seats = drawn.flatMap((d) => { const p = session.players.find((x) => x.id === d.id); return p ? [{ d, p }] : []; });
  const title = (): string => { if (!drawn.length) return text.nobody; return step === 0 ? text.yours : text.soItLooks; };
  // The original has to be known as a drawing would be: the same height for a flag that is wider
  const flat = ratioOf(paper), columns = columnsFor(drawn.length, flat);
  return (
    <div class={`screen fm fm-show step-${step} ${drawn.length ? '' : 'none'}`}>
      <Backdrop />
      <header><p>{title()}</p><h1>{view.text}</h1></header>
      <main>
        <div class={`fm-original ${solution?.fact ? '' : 'plain'}`} style={{ '--flat': flat }}>
          {solution && <div class="fm-card"><Stage paints={paints} paper={paper} solution={solution} /></div>}
          {step === 3 && solution?.fact && <p>{solution.fact}</p>}
        </div>
        <div class={`fm-wall ${columns > 3 ? 'narrow' : ''}`} style={{ '--columns': columns, '--rows': Math.ceil(drawn.length / columns), '--flat': flat }}>
          {seats.map(({ d, p }, i) => (
            <figure key={d.id} class={best !== null && d.points === best ? 'best' : ''} data-player={p.name} style={{ '--delay': `${150 + i * 130}ms` }}>
              <div class="fm-card"><Stage paints={paints} paper={paper} ops={d.ops} lay={d.lay} solution={step >= 2 ? solution : null} k={k} /></div>
              <figcaption>
                <Figure look={p.look} color={p.color} mood="happy" crown={best !== null && d.points === best} />
                <span><b style={{ color: COLORS[p.color] }}>{p.name}</b>{d.points !== null && <strong><Count to={d.points} moving={step === 2} /></strong>}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </main>
      <footer>
        {step === 3 && <p>{view.n > 1 ? `${text.total}: ${standings(byTotal(session.players, view).map((p) => ({ name: p.name, points: view.total[p.id] ?? 0 })))}` : text.why}</p>}
        {step === 3 && solution?.from && <small>{text.from(solution.from.licence, pageOf(solution.from.page), solution.from.author)}</small>}
      </footer>
    </div>
  );
}

function End({ session, view }: Props) {
  const players = byTotal(session.players, view), count = players.length, most = Math.max(1, ...players.map((p) => view.total[p.id] ?? 0));
  return (
    <div class={`screen fm fm-end ${count > 5 ? 'full' : ''}`}>
      <Backdrop />
      <h1>{text.result}</h1>
      <div class={`fm-ranking ${count > 5 ? 'many' : ''}`}>
        {players.map((p, i) => {
          const total = view.total[p.id] ?? 0, first = total === (view.total[players[0]!.id] ?? 0);
          return (
            <div key={p.id} class={`fm-rank ${first ? 'first' : ''}`} style={{ '--delay': `${400 + (count - 1 - i) * 500}ms` }}>
              <Figure look={p.look} color={p.color} mood="happy" crown={first} />
              <div style={{ width: `${30 + 52 * (total / most)}%`, background: COLORS[p.color] }}><b>{p.name}</b><span>{formatPoints(total)}</span></div>
            </div>
          );
        })}
      </div>
      <footer>
        {session.played > 1 && <p>{frame.evening}: {standings(session.players.slice().sort((a, b) => b.points - a.points))}</p>}
        <small>{text.marks}</small>
      </footer>
    </div>
  );
}

export function Screen({ session, view }: Props) {
  useSounds(view);
  switch (view.phase) {
    case 'intro': return <Intro />;
    case 'draw': return <Draw players={session.players} view={view} />;
    case 'show': return <Show key={view.n} session={session} view={view} />;
    case 'end': return <End session={session} view={view} />;
  }
}
