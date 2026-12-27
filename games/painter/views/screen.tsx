import { useEffect, useRef } from 'preact/hooks';
import type { ScreenProps } from '../../views';
import { Figure } from '../../../frame/client/figures';
import { COLORS, type Mood } from '../../../frame/client/parts';
import { play } from '../../../frame/client/sound';
import { TimeLeft } from '../../../frame/client/time';
import { Backdrop } from '../../../frame/client/tv';
import type { Seat } from '../../../frame/protocol';
import { formatNumber, formatPoints, names, text as frame } from '../../../frame/texts/index';
import type { ScreenView } from '../rules';
import { TIME } from '../shared';
import { text } from '../texts/index';
import { Paper } from './show';

type Props = ScreenProps<ScreenView>;

const byTotal = (players: Seat[], view: ScreenView) => players.slice().sort((a, b) => (view.total[b.id] ?? 0) - (view.total[a.id] ?? 0));

/** Everybody at the bottom: who is done */
function Row({ players, view }: { players: Seat[]; view: ScreenView }) {
  const mood = (p: Seat): Mood => { if (!p.here) return 'sleep'; return view.done.includes(p.id) ? 'happy' : 'wait'; };
  return (
    <div class={`mw-row ${players.length > 5 ? 'many' : ''}`}>
      {players.map((p) => {
        const done = view.done.includes(p.id);
        return (
          <div key={p.id} class={`mw-seat ${done ? 'done' : ''}`} data-player={p.name}>
            <Figure look={p.look} color={p.color} mood={mood(p)} />
            <b style={{ color: COLORS[p.color] }}>{p.name}</b>
            {done && <svg class="mw-tick" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#16834a" /><path d="M10 21l7 7 13-15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" /></svg>}
          </div>
        );
      })}
    </div>
  );
}

const Palette = () => (
  <svg viewBox="0 0 200 150" aria-hidden="true">
    <path d="M98 8C44 8 8 38 8 78s38 64 88 64c17 0 21-10 15-21-7-13 1-25 17-25h30c22 0 34-11 34-30C192 33 152 8 98 8Z" fill="#fff" stroke="#37123f" stroke-width="7" stroke-linejoin="round" />
    <circle cx="52" cy="62" r="13" fill="#df2a22" /><circle cx="86" cy="38" r="13" fill="#f5c400" /><circle cx="126" cy="38" r="13" fill="#1f62e6" /><circle cx="157" cy="62" r="13" fill="#1f9a43" /><circle cx="55" cy="99" r="13" fill="#ff6fb1" />
  </svg>
);

function Intro() {
  return (
    <div class="screen mw mw-intro">
      <Backdrop />
      <h1>{text.name}</h1>
      <ol>{text.intro.map((line, i) => <li key={line} style={{ '--delay': `${700 + i * 2300}ms` }}><b>{i + 1}</b><span>{line}</span></li>)}</ol>
    </div>
  );
}

/** One sound for each picture that is hung up */
export function useHanging(view: ScreenView): void {
  const count = view.wall.length;
  useEffect(() => {
    // Came back later, everything hangs there already
    if (view.step) return;
    const timers = view.wall.map((_, i) => window.setTimeout(() => play(i === count - 1 ? 'answer' : 'guess'), TIME.before + i * TIME.each));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);
}

/** From the last place to the first. The best one hangs in gold. */
function Wall({ session, view }: Props) {
  const count = view.wall.length, best = view.wall[0]?.points;
  useHanging(view);
  const seats = view.wall.map((h) => ({ h, p: session.players.find((x) => x.id === h.id) })).filter((x) => x.p);
  return (
    <div class="screen mw mw-hall">
      <Backdrop />
      <header><h1>{view.thing}</h1></header>
      <div class={`mw-wall mw-${count > 4 ? 'two' : 'one'} mw-of-${count}`}>
        {seats.map(({ h, p }, i) => (
          <figure key={h.id} class={h.points === best ? 'best' : ''} style={{ '--delay': `${TIME.before + (count - 1 - i) * TIME.each}ms` }}>
            <div class="mw-frame"><Paper picture={h.picture} />{h.points === best && <strong>{text.best}</strong>}</div>
            <figcaption>
              <Figure look={p!.look} color={p!.color} mood="happy" crown={h.points === best} />
              <span><b style={{ color: COLORS[p!.color] }}>{p!.name}</b><span>{formatPoints(h.points)}</span><small>{h.average === null ? text.noRating : text.average(h.average)}</small></span>
            </figcaption>
          </figure>
        ))}
      </div>
      <p class="mw-totals" style={{ '--delay': `${TIME.before + count * TIME.each}ms` }}>
        {view.n > 1 ? `${text.total}: ${byTotal(session.players, view).map((p) => `${p.name} ${formatNumber(view.total[p.id] ?? 0)}`).join(', ')}` : text.why}
      </p>
    </div>
  );
}

function End({ session, view }: Props) {
  const players = byTotal(session.players, view), count = players.length;
  const most = Math.max(1, ...players.map((p) => view.total[p.id] ?? 0));
  useEffect(() => {
    const timers = players.map((_, i) => window.setTimeout(() => play(i === count - 1 ? 'win' : 'guess'), 900 + i * 1100));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);
  return (
    <div class="screen mw mw-end">
      <Backdrop />
      <h1>{text.result}</h1>
      <div class={`mw-ranking ${count > 5 ? 'many' : ''}`}>
        {players.map((p, i) => {
          const total = view.total[p.id] ?? 0, first = total === (view.total[players[0]!.id] ?? 0);
          return (
            <div key={p.id} class={`mw-rank ${first ? 'first' : ''}`} style={{ '--delay': `${900 + (count - 1 - i) * 1100}ms` }}>
              <Figure look={p.look} color={p.color} mood="happy" crown={first} />
              <div style={{ width: `${30 + 52 * (total / most)}%`, background: COLORS[p.color] }}><b>{p.name}</b><span>{formatPoints(total)}</span></div>
            </div>
          );
        })}
      </div>
      {session.played > 1 && <p>{frame.evening}: {session.players.slice().sort((a, b) => b.points - a.points).map((p) => `${p.name} ${formatNumber(p.points)}`).join(', ')}</p>}
    </div>
  );
}

/** What everybody hears, wherever the picture for all is */
export function useSounds({ phase, n, nth, done }: ScreenView): void {
  const count = useRef(done.length);
  useEffect(() => { if (phase === 'paint') play('question'); if (phase === 'rate') play('guess'); }, [phase, n, nth]);
  useEffect(() => { if (done.length > count.current) play('done'); count.current = done.length; }, [done.length]);
}

export function Screen({ session, view }: Props) {
  const { phase, n, nth, done } = view, players = session.players;
  useSounds(view);
  switch (phase) {
    case 'intro': return <Intro />;
    case 'show': return <Wall key={n} session={session} view={view} />;
    case 'end': return <End session={session} view={view} />;
  }
  const rating = phase === 'rate', waiting = names(players.filter((p) => view.waiting.includes(p.id)).map((p) => p.name));
  const hint = rating ? text.rateTv : '';
  const status = done.length ? text.waiting(waiting) : hint;
  return (
    <div class={`screen mw mw-${phase}`}>
      <Backdrop />
      <header>
        <TimeLeft seconds={view.left} />
        <span class="mw-count">{rating ? text.picture(nth, view.pictures) : text.round(n, view.of)}</span>
      </header>
      {rating
        ? <main key={`${n}-${nth}`} class="mw-single"><h1>{view.thing}</h1><div class="mw-frame"><Paper picture={view.picture!} /></div></main>
        : <main key={n} class="mw-task"><Palette /><p>{text.paintThis}</p><h1>{view.thing}</h1></main>}
      <p class="mw-status">{view.ready ? text.ready : status}</p>
      <Row players={players} view={view} />
    </div>
  );
}
