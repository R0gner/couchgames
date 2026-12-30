import { Figure } from '../../../frame/client/figures';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { ScreenProps } from '../../views';
import { Backdrop } from '../../../frame/client/tv';
import { COLORS, tightRow, type Mood } from '../../../frame/client/parts';
import { TimeLeft } from '../../../frame/client/time';
import { play } from '../../../frame/client/sound';
import type { Seat } from '../../../frame/protocol';
import { formatNumber, formatPoints, names, text as frame } from '../../../frame/texts/index';
import type { QuestionView, ScreenView } from '../rules';
import { text } from '../texts/index';
import { viewsOf } from './kinds';
import { Fact } from './pictures';

type Props = ScreenProps<ScreenView>;

const FLY = 900, BETWEEN = 450, BEFORE = 500;

/** The points fly from where everybody has guessed to their name. Says who has got theirs. */
function useFlight(view: ScreenView): Set<string> {
  const flying = view.phase === 'show' && view.step === 2;
  const [landed, setLanded] = useState<Set<string>>(new Set());
  const mounted = useRef(true);
  useLayoutEffect(() => {
    const first = mounted.current;
    mounted.current = false;
    if (!flying) { setLanded(new Set()); return; }
    const land = (id: string) => setLanded((l) => new Set(l).add(id));
    // Came back in the middle, everything is there already
    if (first) { view.guesses.forEach((g) => land(g.id)); return; }
    const timers: number[] = [], flyers: HTMLElement[] = [];
    view.guesses.filter((g) => !g.points).forEach((g) => land(g.id));
    view.guesses.filter((g) => g.points).sort((a, b) => (a.points ?? 0) - (b.points ?? 0)).forEach((g, i) => {
      const at = BEFORE + i * BETWEEN;
      timers.push(window.setTimeout(() => {
        const to = document.querySelector(`[data-to="${g.id}"]`)?.getBoundingClientRect();
        const from = document.querySelector(`[data-from="${g.id}"]`)?.getBoundingClientRect() ?? { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
        if (!to) return;
        const el = document.createElement('div');
        el.className = 'flyer';
        el.textContent = `+${g.points ?? 0}`;
        document.body.appendChild(el);
        flyers.push(el);
        const place = (r: { left: number; top: number; width: number; height: number }, size: number) =>
          `translate(${r.left + r.width / 2}px, ${r.top + r.height / 2}px) translate(-50%, -50%) scale(${size})`;
        el.style.transform = place(to, 0.7);
        el.animate?.([{ transform: place(from, 0.3), opacity: 0 }, { transform: place(from, 1.25), opacity: 1, offset: 0.35 }, { transform: place(to, 0.7), opacity: 1 }], { duration: FLY, easing: 'ease-in-out' });
        timers.push(window.setTimeout(() => { el.remove(); land(g.id); play('point'); }, FLY));
      }, at));
    });
    return () => { timers.forEach((t) => window.clearTimeout(t)); flyers.forEach((f) => f.remove()); };
  }, [flying, view.n]);
  return landed;
}

/** Everybody at the bottom: who is done, and how many points they have */
function Row({ players, view }: { players: Seat[]; view: ScreenView }) {
  const landed = useFlight(view), showing = view.phase === 'show';
  const moods = (p: Seat): Mood => {
    if (!p.here) return 'sleep';
    if (showing) return 'happy';
    return view.done.includes(p.id) ? 'happy' : 'wait';
  };
  return (
    <div class={`row ${tightRow(players.map((p) => p.name)) ? 'many' : ''}`}>
      {players.map((p) => {
        const g = view.guesses.find((x) => x.id === p.id), got = landed.has(p.id);
        const total = (view.total[p.id] ?? 0) - (showing && view.step === 2 && g && !got ? g.points ?? 0 : 0);
        return (
          <div key={p.id} class={`row-seat ${view.done.includes(p.id) ? 'done' : ''} ${got ? 'got' : ''}`} data-player={p.name}>
            <Figure look={p.look} color={p.color} mood={moods(p)} />
            <div>
              <b style={{ color: COLORS[p.color] }}>{p.name}</b>
              {showing || view.n > 1 ? <span data-to={p.id}>{formatNumber(total)}{got && g?.points ? <em>+{g.points}</em> : null}</span> : null}
            </div>
            {view.phase === 'ask' && view.done.includes(p.id) && <svg class="tick" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#16834a" /><path d="M10 21l7 7 13-15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" /></svg>}
          </div>
        );
      })}
    </div>
  );
}

function Intro() {
  return (
    <div class="screen guess intro">
      <Backdrop />
      <h1>{text.name}</h1>
      <ol>{text.intro.map((line, i) => <li key={line} style={{ '--delay': `${700 + i * 2300}ms` }}><b>{i + 1}</b><span>{line}</span></li>)}</ol>
    </div>
  );
}

function End({ session, view }: Props) {
  const players = session.players.slice().sort((a, b) => (view.total[b.id] ?? 0) - (view.total[a.id] ?? 0)), count = players.length;
  const place = (p: Seat) => 1 + players.filter((o) => (view.total[o.id] ?? 0) > (view.total[p.id] ?? 0)).length;
  const most = Math.max(1, ...players.map((p) => view.total[p.id] ?? 0));
  useEffect(() => {
    const timers = players.map((_, i) => window.setTimeout(() => play(i === count - 1 ? 'win' : 'guess'), 900 + i * 1100));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);
  return (
    <div class="screen guess end">
      <Backdrop />
      <h1>{count > 1 ? text.result : text.resultAlone}</h1>
      <div class={`ranking ${count > 5 ? 'many' : ''}`}>
        {players.map((p, i) => {
          const total = view.total[p.id] ?? 0, first = place(p) === 1;
          return (
            <div key={p.id} class={`rank ${first ? 'first' : ''}`} style={{ '--delay': `${900 + (count - 1 - i) * 1100}ms` }}>
              <Figure look={p.look} color={p.color} mood="happy" crown={first} />
              <div class="rank-bar" style={{ width: `${30 + 52 * (total / most)}%`, background: COLORS[p.color] }}><b>{p.name}</b><span>{formatPoints(total)}</span></div>
            </div>
          );
        })}
      </div>
      {session.played > 1 && <p class="evening">{frame.evening}: {session.players.slice().sort((a, b) => b.points - a.points).map((p) => `${p.name} ${formatNumber(p.points)}`).join(', ')}</p>}
    </div>
  );
}

const nameOf = (players: Seat[], ids: string[]) => names(players.filter((p) => ids.includes(p.id)).map((p) => p.name));

/** What is heard during the questions, by whatever shows them */
export function useSounds({ phase, step, n, done }: ScreenView): void {
  const count = useRef(done.length);
  useEffect(() => { if (phase === 'ask') play('question'); }, [phase, n]);
  useEffect(() => { if (done.length > count.current) play('done'); count.current = done.length; }, [done.length]);
  useEffect(() => { if (phase === 'show' && step === 1) play('answer'); }, [phase, step, n]);
}

/** What to do now */
const hintOf = ({ kind, visible, show }: QuestionView): string => {
  if (visible === false) return text.gone[kind] ?? text.hint[kind] ?? '';
  return (visible && show === 'outline' ? text.outline : text.hint[kind]) ?? '';
};

export function Screen({ session, view }: Props) {
  const { phase, step, n, done } = view, players = session.players;
  useSounds(view);

  if (phase === 'intro') return <Intro />;
  if (phase === 'end') return <End session={session} view={view} />;
  const q = view.question;
  if (!q) return null;
  const { Ask, Reveal } = viewsOf(q.kind), showing = phase === 'show';
  const hint = hintOf(q);
  const someDone = done.length > 0;
  return (
    <div class={`screen guess kind-${q.kind} ${showing ? 'showing' : 'guessing'} step-${step}`}>
      <Backdrop />
      <header>
        <TimeLeft seconds={view.left} />
        <span class="count">{text.question(view.n, view.of)}</span>
        <h1 key={n} class={q.text.length > 55 ? 'long' : ''}>{q.text}</h1>
      </header>
      <main key={`${n}-${phase}`}>{showing ? <Reveal view={view} question={q} players={players} /> : <Ask question={q} again={view.again} />}</main>
      {!(showing && (q.kind === 'place' || q.kind === 'country')) && <p class="below" key={`${phase}-${step === 2}`}>
        {showing
          ? step === 2 && <Fact view={view} />
          : <span>{view.ready ? text.ready : someDone ? text.waiting(nameOf(players, view.waiting)) : hint}</span>}
      </p>}
      <Row players={players} view={view} />
    </div>
  );
}
