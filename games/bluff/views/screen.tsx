import { useEffect, useRef, useState } from 'preact/hooks';
import { Figure } from '../../../frame/client/figures';
import { COLORS, tightRow, type Mood } from '../../../frame/client/parts';
import { play, type SoundName } from '../../../frame/client/sound';
import { TimeLeft } from '../../../frame/client/time';
import { Backdrop } from '../../../frame/client/tv';
import type { Seat } from '../../../frame/protocol';
import { formatNumber, formatPoints, names, text as frame } from '../../../frame/texts/index';
import type { ScreenProps } from '../../views';
import type { OptionView, ScreenView } from '../rules';
import { text } from '../texts/index';
import { SPEAKS_AT, cuesOf, useShow } from './show';

type Props = ScreenProps<ScreenView>;

export const seats = (players: readonly Seat[], ids: readonly string[] = []): Seat[] => players.filter((p) => ids.includes(p.id));
export const namesOf = (players: readonly Seat[], ids: readonly string[] = []): string[] => seats(players, ids).map((p) => p.name);

/** The sentence, with a gap that is easy to see. Once it is known, the truth is in it. */
export function Sentence({ sentence, truth }: { sentence: string; truth?: string }) {
  const [before, after] = sentence.split('...');
  return <h1 class={sentence.length > 60 ? 'long' : ''}>{before}{truth ? <b>{truth}</b> : <i class="bluff-gap" />}{after}</h1>;
}

export const Tick = () => <svg class="bluff-tick" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#16834a" /><path d="M10 21l7 7 13-15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" /></svg>;

/** Everybody at the bottom: who is done, and how many points they have */
function Row({ players, view }: { players: Seat[]; view: ScreenView }) {
  const scored = view.stage === 'points', many = tightRow(players.map((p) => p.name));
  const mood = (p: Seat): Mood => {
    if (!p.here) return 'sleep';
    return view.phase === 'reveal' || view.done.includes(p.id) ? 'happy' : 'wait';
  };
  return (
    <div class={`bluff-row ${many ? 'many' : ''}`}>
      {players.map((p) => {
        const done = view.done.includes(p.id), got = view.points[p.id] ?? 0;
        return (
          <div key={p.id} class={`bluff-seat ${done ? 'done' : ''} ${scored && got ? 'got' : ''}`} data-player={p.name}>
            <Figure look={p.look} color={p.color} mood={mood(p)} />
            <div>
              <b style={{ color: COLORS[p.color] }}>{p.name}</b>
              {(view.phase === 'reveal' || view.n > 1) && <span>{many && scored && got > 0 ? null : formatNumber(view.total[p.id] ?? 0)}{scored && got > 0 && <em>+{got}</em>}</span>}
            </div>
            {done && <Tick />}
          </div>
        );
      })}
    </div>
  );
}

/** many: the cards are flat then, and two lines only fit in the small letters */
function Card({ option: o, now, many, players }: { option: OptionView; now: boolean; many: boolean; players: Seat[] }) {
  const authors = seats(players, o.by), wrong = o.truth === false;
  return (
    <div class={`bluff-card ${now ? 'now' : ''} ${wrong ? 'lie' : ''} ${o.truth ? 'truth' : ''}`} data-option={o.id}>
      <p class={o.text.length > (many ? 18 : 24) ? 'long' : ''}>{o.text}</p>
      {(o.believed || wrong || o.truth) && (
        <div class="bluff-under">
          <span class="bluff-believers">{seats(players, o.believed).map((p, i) => <i key={p.id} style={{ '--delay': `${i * 130}ms` }}><Figure look={p.look} color={p.color} mood="happy" /></i>)}</span>
          {o.truth && <b class="bluff-tag">{text.truth}</b>}
          {wrong && (authors.length ? authors.slice(0, 2).map((p) => <b key={p.id} class="bluff-tag" style={{ background: COLORS[p.color] }}>{p.name}</b>) : <b class="bluff-tag">{text.game}</b>)}
        </div>
      )}
    </div>
  );
}

function Intro({ view }: { view: ScreenView }) {
  // Each line appears when the presenter gets to it
  const [cues] = useState(() => cuesOf(view.show?.say)), delay = (i: number): number => (cues ? SPEAKS_AT + cues[i]! * 1000 - 200 : 700 + i * 2300);
  return (
    <div class="screen bluff bluff-intro">
      <Backdrop />
      <h1>{text.name}</h1>
      <ol>{text.intro.map((line, i) => <li key={line} style={{ '--delay': `${delay(i)}ms` }}><b>{i + 1}</b><span>{line}</span></li>)}</ol>
    </div>
  );
}

function End({ session, view }: Props) {
  const totalOf = (p: Seat) => view.total[p.id] ?? 0;
  const players = session.players.slice().sort((a, b) => totalOf(b) - totalOf(a)), count = players.length, most = Math.max(1, ...players.map(totalOf));
  useEffect(() => {
    const timers = players.map((_, i) => window.setTimeout(() => play(i === count - 1 ? 'win' : 'guess'), 900 + i * 1100));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);
  return (
    <div class="screen bluff bluff-end">
      <Backdrop />
      <h1>{text.result}</h1>
      <div class={`bluff-ranking ${count > 5 ? 'many' : ''}`}>
        {players.map((p, i) => {
          const first = totalOf(p) === totalOf(players[0]!);
          return (
            <div key={p.id} class={`bluff-rank ${first ? 'first' : ''}`} style={{ '--delay': `${900 + (count - 1 - i) * 1100}ms` }}>
              <Figure look={p.look} color={p.color} mood="happy" crown={first} />
              <div class="bluff-bar" style={{ width: `${40 + 46 * (totalOf(p) / most)}%`, background: COLORS[p.color] }}><b>{p.name}</b><span>{formatPoints(totalOf(p))}</span></div>
            </div>
          );
        })}
      </div>
      {session.played > 1 && <p class="bluff-evening">{frame.evening}: {session.players.slice().sort((a, b) => b.points - a.points).map((p) => `${p.name} ${formatNumber(p.points)}`).join(', ')}</p>}
    </div>
  );
}

const SOUNDS: Partial<Record<NonNullable<ScreenView['stage']>, SoundName>> = { who: 'suspense', liar: 'guess', drum: 'suspense', truth: 'answer', points: 'point' };

/** One line that says what is going on */
function lineOf(view: ScreenView, players: Seat[]): string {
  const about = view.options.find((o) => o.id === view.now), asked = view.phase === 'write' ? text.writeTv : text.chooseTv;
  switch (view.stage) {
    case 'who': return text.believes(namesOf(players, about?.believed));
    case 'liar': return text.liar(namesOf(players, about?.by));
    case 'rest': return text.rest;
    case 'drum': return text.drum(namesOf(players, about?.believed));
    case 'truth':
    case 'points': return view.fact;
    case null: break;
  }
  if (view.ready) return text.ready;
  return view.done.length ? text.waiting(names(namesOf(players, view.waiting))) : asked;
}

/** What happens on the picture can be heard as well */
export function useSounds({ phase, stage, now, n, done }: ScreenView): void {
  const count = useRef(done.length);
  useEffect(() => { if (phase === 'write' || phase === 'choose') play('question'); }, [phase, n]);
  useEffect(() => { if (done.length > count.current) play('done'); count.current = done.length; }, [done.length]);
  useEffect(() => { const sound = stage && SOUNDS[stage]; if (sound) play(sound); }, [stage, now, n]);
}

export function Screen({ session, view }: Props) {
  const { phase, stage, now, n, done, options } = view, players = session.players;
  useSounds(view);
  useShow(view);

  if (phase === 'intro') return <Intro view={view} />;
  if (phase === 'end') return <End session={session} view={view} />;
  const line = lineOf(view, players);
  return (
    <div class={`screen bluff bluff-round bluff-${phase}-tv ${stage ? `stage-${stage}` : ''}`}>
      <Backdrop />
      <header>
        <TimeLeft seconds={view.left} />
        <span class="bluff-count">{text.round(n, view.of)}</span>
        <Sentence key={n} sentence={view.text} truth={options.find((o) => o.truth)?.text} />
      </header>
      <main key={`${n}-${phase === 'write'}`}>
        {phase === 'write'
          ? <div class="bluff-thinking">{players.map((p, i) => <i key={p.id} class={done.includes(p.id) ? 'done' : ''} style={{ '--delay': `${i * -370}ms` }}><Figure look={p.look} color={p.color} mood={done.includes(p.id) ? 'happy' : 'wait'} /><u>{!done.includes(p.id) && <><s /><s /><s /></>}</u></i>)}</div>
          : <div class={`bluff-cards ${options.length > 6 ? 'nine' : ''} ${options.length === 4 ? 'four' : ''}`}>{options.map((o) => <Card key={o.id} option={o} now={o.id === now} many={options.length > 6} players={players} />)}</div>}
      </main>
      <p class={`bluff-below ${line.length > 90 ? 'long' : ''}`} key={`${phase}-${stage}-${now}`}>{line}</p>
      <Row players={players} view={view} />
    </div>
  );
}
