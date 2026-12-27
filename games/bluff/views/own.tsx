/**
 * Everything on one page, for whoever has no TV in front of them: a phone, upright or lying, or a computer (#33). The sentence is
 * there once, and the solution appears on the same cards that were tapped.
 */
import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Figure } from '../../../frame/client/figures';
import { Button, COLORS } from '../../../frame/client/parts';
import { TimeLeft } from '../../../frame/client/time';
import type { Seat } from '../../../frame/protocol';
import { formatNumber, formatPoints, names, text as frame } from '../../../frame/texts/index';
import type { OwnProps } from '../../views';
import type { OptionView, PhoneView, ScreenView } from '../rules';
import { text } from '../texts/index';
import { Skip, withGap } from './phone';
import { Sentence, Tick, namesOf, seats, useSounds } from './screen';
import { Write } from './write';

type Props = OwnProps<PhoneView, ScreenView>;

/** As names as long as they can be read in one breath */
const whom = (list: readonly string[]): string => (list.length > 3 ? text.own.people(list.length) : names(list));

/** 0: everything has room. 1: closer together, without what is only nice to have. 2: as close as it can be read. 3: one card after the other, and in the end only those that are about whoever holds this. 4: not even those, and nothing that is said besides. */
const LEAST_ROOM = 4, ONE = 3;
const tooHigh = (e: Element): boolean => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1;
/** What stands on a card, as high as it will be: figures that are still on their way into it do not count for the browser */
const tooFull = (e: Element): boolean => tooHigh(e) || Array.from(e.children).reduce((n, c) => n + (c as HTMLElement).offsetHeight, 0) > e.clientHeight - 2 * parseFloat(getComputedStyle(e).paddingTop);
/** Nothing scrolls, so whatever does not fit is drawn with less. key: what is shown; as long as it stays the same nothing grows again. */
function useRoom(what: string): { page: { current: HTMLDivElement | null }; room: number } {
  const page = useRef<HTMLDivElement>(null), [size, setSize] = useState(''), [was, setWas] = useState({ key: '', room: 0 });
  const key = `${what} ${size}`, room = was.key === key ? was.room : 0;
  const [, setTaps] = useState(0);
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
    if (e && room < LEAST_ROOM && (tooHigh(e) || Array.from(e.querySelectorAll('main')).some(tooHigh) || Array.from(e.querySelectorAll('.bluff-answer')).some(tooFull))) setWas({ key, room: room + 1 });
  });
  return { page, room };
}

/** On a computer the arrows go through the buttons. Not while something is typed. */
function useArrows(page: { current: HTMLDivElement | null }): void {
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

/** Everybody, and who is done. With points: what this round has brought. */
function Faces({ players, done, points }: { players: readonly Seat[]; done: readonly string[]; points?: Record<string, number> }) {
  return (
    <div class={`bluff-faces ${players.length > 5 ? 'many' : ''}`}>
      {players.map((p) => {
        const ready = done.includes(p.id);
        return <span key={p.id} class={ready || points ? 'done' : ''} data-player={p.name}><Figure look={p.look} color={p.color} mood={!p.here ? 'sleep' : ready || points ? 'happy' : 'wait'} />{ready && <Tick />}{points && <b>+{points[p.id] ?? 0}</b>}</span>;
      })}
    </div>
  );
}

/** Below what is asked: who is done, and whom everybody is waiting for. The host may go on without them. */
function Foot({ session, view, picture, you, move, first }: Props & { /** What is said until this one is done */ first?: string }) {
  const { players } = session, others = namesOf(players, view.waiting.filter((id) => id !== you));
  const line = (): string => {
    if (view.left === 0) return text.timeOver;
    if (view.mine === null || view.editing) return first ?? (picture.done.length && others.length ? text.waiting(whom(others)) : '');
    return others.length ? text.waiting(whom(others)) : text.ready;
  };
  return (
    <footer>
      <Faces players={players} done={picture.done} />
      {view.skip && others.length ? <Skip who={whom(others)} onYes={() => move({ t: 'skip' })} /> : <p>{line()}</p>}
    </footer>
  );
}

function Answer({ option: o, now, mine, chosen, players, you, plain, onChoose }: { option: OptionView; now: boolean; /** Made up by whoever holds this */ mine: boolean; chosen: boolean; players: Seat[]; you: string; /** Only what it says */ plain: boolean; onChoose?(): void }) {
  const wrong = o.truth === false, open = !plain && (!!o.believed || o.truth !== undefined), authors = seats(players, o.by);
  const looks = [now && 'now', wrong && 'lie', o.truth && 'truth', mine && !open && 'mine', chosen && 'chosen', onChoose && 'can'].filter(Boolean).join(' ');
  return (
    <button type="button" class={`bluff-answer ${looks}`} data-option={o.id} aria-pressed={chosen} disabled={!onChoose} onClick={onChoose}>
      <span>{o.text}</span>
      {mine && !open && <small>{text.own.yours}</small>}
      {open && (
        <em>
          {seats(players, o.believed).map((p, i) => <i key={p.id} style={{ '--delay': `${i * 130}ms` }}><Figure look={p.look} color={p.color} mood="happy" /></i>)}
          {o.truth && <b>{text.truth}</b>}
          {wrong && (authors.length ? authors.slice(0, 2).map((p) => <b key={p.id} style={{ background: COLORS[p.color] }}>{p.id === you ? text.own.yours : p.name}</b>) : <b>{text.game}</b>)}
        </em>
      )}
    </button>
  );
}

/** What this card is about, in words for whoever is meant */
function lineOf({ picture, session, you }: Props): string {
  const { stage, now, options, fact } = picture, about = options.find((o) => o.id === now);
  const say = (who: readonly string[] = [], all: (n: readonly string[]) => string, me: (n: readonly string[]) => string): string => {
    const others = namesOf(session.players, who.filter((id) => id !== you));
    return who.includes(you) ? me(others) : all(others);
  };
  switch (stage) {
    case 'who': return say(about?.believed, text.believes, text.own.believes);
    case 'liar': return say(about?.by, text.liar, text.own.liar);
    case 'rest': return text.rest;
    case 'drum': return say(about?.believed, text.drum, text.own.drum);
    case 'truth': case 'points': return fact;
    case null: return '';
  }
}

/** What the round has brought to whoever holds this */
function Mine({ session, view, you, move }: Props) {
  const r = view.result!, me = session.players.find((p) => p.id === you)!, nameOf = (ids: readonly string[]) => namesOf(session.players, ids);
  const chosen = (): string => {
    if (r.found) return text.found;
    return r.missed ? text.missed : text.fooledBy(nameOf(r.fooledBy));
  };
  return (
    <div class="bluff-result">
      <Figure look={me.look} color={me.color} mood={r.points ? 'happy' : 'wait'} />
      <div><h2>{formatPoints(r.points)}</h2><p>{chosen()}{r.fooled.length > 0 && ` ${text.fooled(nameOf(r.fooled))}`}</p></div>
      {view.next ? <Button class="bluff-next" onClick={() => move({ t: 'next' })}>{view.n < view.of ? text.next : text.toEnd}</Button> : <p class="soft">{text.goesOn}</p>}
    </div>
  );
}

/** Choosing and the solution: the same cards, in the same places */
function Cards(props: Props) {
  const { session, view, picture, you, move } = props, { players } = session, { phase, stage, now, n, options } = picture, scored = stage === 'points' && !!view.result;
  const { page, room } = useRoom(`${n} ${scored}`);
  // Nobody has to look at the others any more, and the button of the host needs room
  const settled = phase === 'choose' && view.skip && !view.editing, one = room >= ONE && (phase === 'reveal' || settled);
  useArrows(page);
  /** Without their own: it was offered to everybody else */
  const [others, setOthers] = useState<{ n: number; ids: number[] } | null>(null);
  useEffect(() => { if (phase === 'choose') setOthers({ n, ids: view.options.map((o) => o.id) }); }, [phase, n]);
  const isMine = (o: OptionView): boolean => (phase === 'choose' ? !view.options.some((x) => x.id === o.id) : others?.n === n && !others.ids.includes(o.id));
  // The card that was tapped stays marked until it is its turn
  const tapped = useRef<number | null>(null);
  if (phase === 'choose') tapped.current = view.options.find((o) => o.text === view.mine)?.id ?? null;
  const shown = (): readonly OptionView[] => {
    if (!one) return options;
    if (settled) return options.filter((o) => o.id === tapped.current);
    if (scored) return room > ONE ? [] : options.filter((o) => o.truth || isMine(o) || o.id === tapped.current);
    return stage === 'rest' ? options.filter((o) => o.truth === false && !o.believed) : options.filter((o) => o.id === now);
  };
  const list = shown(), time = view.left === null ? null : <TimeLeft seconds={view.left} />;
  return (
    <div ref={page} class={`phone bluff-own bluff-cards-own room-${Math.min(room, ONE)} ${room > ONE ? 'least' : ''} ${one ? 'one' : ''} ${scored ? 'scored' : ''} ${settled ? 'settled' : ''}`}>
      <header>{time}<Sentence sentence={picture.text} truth={options.find((o) => o.truth)?.text} /></header>
      <main class={`of-${list.length} ${list.length > 5 ? 'many' : ''}`}>
        {list.map((o) => (
          <Answer key={o.id} option={o} now={phase === 'reveal' && !scored && o.id === now && !one} mine={isMine(o)} chosen={o.id === tapped.current && o.truth === undefined} players={players} you={you} plain={one && stage === 'rest'}
            onChoose={phase === 'choose' && !one && !isMine(o) && view.left !== 0 ? () => move({ t: 'choose', id: o.id }) : undefined} />
        ))}
        {phase === 'choose' && one && <Button kind="second" class="bluff-again" onClick={() => move({ t: 'edit' })}>{text.change}</Button>}
      </main>
      {phase === 'choose' ? <Foot {...props} first={text.own.choose} /> : (
        <footer>
          <p key={`${stage} ${now}`} class="bluff-says">{lineOf(props)}</p>
          {scored && room === 0 && players.length > 1 && <Faces players={players} done={[]} points={picture.points} />}
          {scored && <Mine {...props} />}
        </footer>
      )}
    </div>
  );
}

function Invent(props: Props) {
  const { view, picture, move } = props, { page, room } = useRoom(`${view.n} ${view.mine} ${view.skip}`);
  useArrows(page);
  if (view.mine === null || view.editing) {
    if (view.left === 0) return <div class="phone bluff-own bluff-sent" ref={page}><header><Sentence sentence={picture.text} /></header><main><h2>{text.timeOver}</h2></main><Foot {...props} /></div>;
    return (
      <div class="phone bluff-own bluff-inventing">
        <Write key={view.n} question={withGap(view.text)} start={view.draft ?? (view.given ? '' : view.mine ?? '')} close={view.close} time={view.left === null ? null : <TimeLeft seconds={view.left} />} focus={!('ontouchstart' in window)}
          onSend={(typed) => move({ t: 'lie', text: typed })} onNoIdea={() => move({ t: 'noIdea' })} onDraft={(typed) => { if (view.limit) move({ t: 'draft', text: typed }); }} foot={<Foot {...props} />} />
      </div>
    );
  }
  return (
    <div ref={page} class={`phone bluff-own bluff-sent room-${room}`}>
      <header>{view.left !== null && <TimeLeft seconds={view.left} />}<Sentence sentence={picture.text} /></header>
      <main><p>{view.given ? text.givenLie : text.sentLie}</p><h2>{view.mine}</h2><Button kind="second" onClick={() => move({ t: 'edit' })}>{text.change}</Button></main>
      <Foot {...props} />
    </div>
  );
}

function Intro({ view, move }: Props) {
  const { page, room } = useRoom('intro');
  useArrows(page);
  return (
    <div ref={page} class={`phone bluff-own bluff-rules room-${room}`}>
      <h1>{text.name}</h1>
      <ol>{text.intro.map((line, i) => <li key={line}><b>{i + 1}</b><span>{line}</span></li>)}</ol>
      {view.next ? <Button onClick={() => move({ t: 'next' })}>{text.introNext}</Button> : <p>{text.own.soon}</p>}
    </div>
  );
}

function End({ session, view, picture, you, after }: Props & { after?: ComponentChildren }) {
  const totalOf = (p: Seat): number => picture.total[p.id] ?? 0, players = session.players.slice().sort((a, b) => totalOf(b) - totalOf(a)), most = Math.max(1, ...players.map(totalOf));
  const { page, room } = useRoom('end');
  useArrows(page);
  return (
    <div ref={page} class={`phone bluff-own bluff-over room-${Math.min(room, ONE)}`}>
      <h1>{text.rank(view.rank, players.length)}</h1>
      <main class={players.length > 5 ? 'many' : ''}>
        {players.map((p, i) => {
          const first = totalOf(p) === totalOf(players[0]!);
          return (
            <div key={p.id} class={`bluff-place ${first ? 'first' : ''}`} style={{ '--delay': `${i * 120}ms`, '--share': totalOf(p) / most }}>
              <Figure look={p.look} color={p.color} mood="happy" crown={first} />
              <div style={{ background: COLORS[p.color] }}><b>{p.id === you ? text.own.you : p.name}</b><span>{formatNumber(totalOf(p))}</span></div>
            </div>
          );
        })}
      </main>
      <footer>
        {session.played > 1 && room === 0 && players.length > 1 && <p>{frame.evening}: {session.players.slice().sort((a, b) => b.points - a.points).map((p) => `${p.id === you ? text.own.you : p.name} ${formatNumber(p.points)}`).join(', ')}</p>}
        {after}
      </footer>
    </div>
  );
}

export function Own(props: Props) {
  useSounds(props.picture);
  switch (props.picture.phase) {
    case 'intro': return <Intro {...props} />;
    case 'write': return <Invent {...props} />;
    case 'choose': case 'reveal': return <Cards key={props.picture.n} {...props} />;
    case 'end': return <End {...props} />;
  }
}
