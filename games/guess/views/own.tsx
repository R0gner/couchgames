/**
 * Everything on one page, for whoever has no TV in front of them: a phone, upright or lying, or a computer (#33). The question is there
 * once, its picture right below it, and the solution appears where the answer was given.
 */
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { Figure } from '../../../frame/client/figures';
import { Button, COLORS, Delete } from '../../../frame/client/parts';
import { play } from '../../../frame/client/sound';
import { TimeLeft } from '../../../frame/client/time';
import type { Seat } from '../../../frame/protocol';
import { formatNumber, formatPoints, names, text as frame } from '../../../frame/texts/index';
import { Faces, LEAST_ROOM, Ranking, Rules, useArrows, useFit, useRoom } from '../../../sdk/rounds/client/own';
import { Picture } from '../../../sdk/rounds/client/picture';
import type { OwnProps } from '../../views';
import type { Drawing } from '../draw/drawing';
import { DrawInput } from '../draw/input';
import { Card, DrawPicture } from '../draw/show';
import { CountryPicture } from '../flags/picture';
import type { Guess, LatLon } from '../kinds';
import { watchSize } from '../map/canvas';
import { countryName } from '../map/countries';
import { CountryReveal } from '../map/country-reveal';
import { CountryInput, MapInput } from '../map/input';
import { MapReveal } from '../map/reveal';
import { kilometres } from '../map/texts/index';
import type { PhoneView, QuestionView, ScreenView } from '../rules';
import { OrderInput } from '../order/input';
import { OrderSolved } from '../order/show';
import { SecondsInput } from '../seconds/input';
import { secondsText } from '../seconds/texts/index';
import { TIME } from '../shared';
import { text } from '../texts/index';
import { WordInput } from '../words/input';
import { beginning, quoted } from '../words/texts/index';
import { Near, Worth } from '../close/picture';
import { SoundAsk, useUnveil } from './choice';
import { useNumber } from './inputs';
import { viewsOf } from './kinds';
import { scale } from './line';
import { Photo, Scene } from './pictures';
import { closeness } from './phone';
import { useSounds } from './screen';
import { Skip } from './sure';

type Props = OwnProps<PhoneView, ScreenView>;
type Asked = Props & { q: QuestionView };

/** As names as long as they can be read in one breath */
const whom = (list: readonly string[]): string => (list.length > 3 ? text.own.people(list.length) : names(list));

/* ---- what there is to look at ---- */

/** What can be tapped to see it on the whole page, null if this question has nothing (any more) */
function pictureOf(q: QuestionView, picture: ScreenView): { small: ComponentChildren; vector: boolean } | null {
  if (q.crops) return { small: <Closeup key={picture.phase} q={q} picture={picture} />, vector: false };
  if (q.drawn) return { small: <Scene question={q} />, vector: true };
  if (q.kind === 'draw') return q.shape && q.visible ? { small: <DrawPicture shape={q.shape} />, vector: true } : null;
  if (q.kind === 'country') return q.show ? { small: <CountryPicture show={q.show} picture={q.picture ?? ''} />, vector: true } : null;
  return q.picture ? { small: <Photo question={q} />, vector: false } : null;
}

/** Everybody may hear it again, and all pages play it then. Not before it is over. */
const Listen = ({ q, picture, view, move }: Asked) => <><SoundAsk question={q} again={picture.again} /><Button kind="second" disabled={!view.hear} onClick={() => move({ t: 'hear' })}>{text.hear}</Button></>;

/** From very near: as near as the question says, and once everybody has guessed slowly back to the whole picture */
function Closeup({ q, picture }: { q: QuestionView; picture: ScreenView }) {
  const showing = picture.phase === 'show', late = useRef(showing && picture.step > 0), delay = useUnveil(picture);
  return <Near question={q} unveil={showing ? delay : undefined} whole={late.current} />;
}

/* ---- answering ---- */

interface Input { q: QuestionView; start: Guess | null; onSend(value: Guess): void; onDraft(value: Guess | null): void }

/** Two rows of digits, so that the picture has room above them. On a computer the keys do the same. */
function Numbers({ q, start, onSend, onDraft }: Input) {
  const { typed, digits, hint, unit, problem, year, ready, change } = useNumber({ question: q, start, onDraft });
  const add = (d: string): void => { if (typed.length < digits && !(d === '0' && !typed)) change(typed + d); }, remove = (): void => change(typed.slice(0, -1)), send = (): void => { if (ready) onSend(Number(typed)); };
  const latest = useRef({ add, remove, send });
  latest.current = { add, remove, send };
  useEffect(() => {
    const key = (e: KeyboardEvent): void => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.pic-dialog')) return;
      const at = document.activeElement, does = latest.current;
      switch (e.key) {
        case 'Backspace': does.remove(); break;
        case 'Enter':
          // Unless it is meant for a button that was chosen with the arrows
          if (at instanceof HTMLButtonElement && !at.closest('.own-digits')) return;
          does.send();
          break;
        default:
          if (!/^\d$/.test(e.key)) return;
          does.add(e.key);
      }
      e.preventDefault();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  return (
    <div class="own-number">
      <output class={typed || unit ? '' : 'empty'}>
        {typed ? <b>{year ? typed : formatNumber(Number(typed))}</b> : unit ? <b class="blank" /> : <span>{hint}</span>}
        {unit && <span class={unit.length > 13 ? 'long' : ''}>{unit}</span>}
        <button type="button" aria-label={frame.delete} disabled={!typed} onClick={remove}><Delete /></button>
      </output>
      <div class="own-digits">{Array.from('1234567890').map((d) => <button type="button" key={d} onClick={() => add(d)}>{d}</button>)}</div>
      <Button class={`own-send ${problem ? 'why' : ''}`} disabled={!ready} onClick={send}>{problem || (typed || !unit ? text.send : hint)}</Button>
    </div>
  );
}

function Spot({ q, start, onSend, onDraft }: Input) {
  const [place, setPlace] = useState<LatLon | null>(start && typeof start === 'object' && 'lat' in start ? start : null);
  return (
    <div class="own-map">
      <div><MapInput map={q.map} value={place} onChange={(p) => { setPlace(p); onDraft(p); }} /></div>
      <Button class="own-send" disabled={!place} onClick={() => place && onSend(place)}>{place ? text.send : text.tapMap}</Button>
    </div>
  );
}

function Country({ start, onSend, onDraft }: Input) {
  const [code, setCode] = useState(typeof start === 'string' ? start : null);
  return (
    <div class="own-map">
      <div><CountryInput value={code} onChange={(c) => { setCode(c); onDraft(c); }} /></div>
      <Button class="own-send" disabled={!code} onClick={() => code && onSend(code)}>{code ? text.thisCountry(countryName(code)) : text.tapCountry}</Button>
    </div>
  );
}

const Choice = ({ q, start, onSend }: Input) => (
  <div class="own-choices">
    {q.kind === 'zoom' && <Worth question={q} />}
    {q.options?.map((o) => <Button key={o} kind="second" class={o === start ? 'chosen' : ''} onClick={() => onSend(o)}>{o}</Button>)}
  </div>
);

function InputOf(props: Input) {
  const { q, start, onSend, onDraft } = props;
  switch (q.kind) {
    case 'place': return <Spot {...props} />;
    case 'country': return <Country {...props} />;
    case 'sound': case 'close': case 'zoom': case 'who': return <Choice {...props} />;
    case 'order': return <div class="own-order"><OrderInput options={q.options!} ends={q.ends!} start={start} onSend={onSend} onDraft={onDraft} /></div>;
    case 'draw': return <DrawInput question={q} start={start as Drawing | null} onSend={onSend} onDraft={onDraft} />;
    case 'seconds': return <SecondsInput question={q} onSend={onSend} />;
    default: return <Numbers {...props} />;
  }
}
/** These bring the question with them, and need the whole page */
const ALONE: readonly string[] = ['draw', 'seconds'];

/** Who is done, and whom everybody is waiting for. The host may go on without them. */
function Foot({ session, view, picture, you, move }: Props) {
  const { players } = session, others = players.filter((p) => p.id !== you && view.waiting.includes(p.id)).map((p) => p.name), open = view.mine === null || view.editing;
  const line = (): string => {
    if (others.length) return open && !picture.done.length ? '' : text.waiting(whom(others));
    return open ? '' : text.ready;
  };
  return (
    <>
      <Faces players={players} done={picture.done} />
      {view.skip && others.length ? <Skip who={whom(others)} onYes={() => move({ t: 'skip' })} /> : <p>{line()}</p>}
    </>
  );
}

/** What was sent, in words */
function Sent({ q, view, move }: Asked) {
  const said = viewsOf(q.kind).say(view.mine!, q);
  return (
    <div class="own-sent">
      <p>{text.sent}</p>
      <h2 class={said.length > 24 ? 'long' : ''}>{said}</h2>
      {view.worth !== null && <p>{text.close.sent(view.worth)}</p>}
      {view.change && <Button kind="second" onClick={() => move({ t: 'edit' })}>{text.change}</Button>}
    </div>
  );
}

/* ---- the solution ---- */

/** One of those who have guessed */
interface One { seat: Seat; name: string; value: Guess; points: number | null; off: number | null; best: boolean; /** When it appears */ delay: string }
function everybody({ picture, session, you }: Props, late: boolean): One[] {
  const best = Math.max(1, ...picture.guesses.map((g) => g.points ?? 0));
  return picture.guesses.flatMap((g, i) => {
    const seat = session.players.find((p) => p.id === g.id);
    return seat ? [{ seat, name: g.id === you ? text.own.you : seat.name, value: g.value, points: picture.step > 1 ? g.points ?? 0 : null, off: g.off ?? null, best: picture.step > 1 && picture.guesses.length > 1 && g.points === best, delay: `${late ? 0 : TIME.beforeGuesses + i * TIME.perGuess}ms` }] : [];
  });
}

/** Figure, name or what was said, and the points. what: takes the room that is left. */
const Row = ({ one, what, value }: { one: One; what: string; value?: string }) => (
  <div class={`own-one ${one.best ? 'best' : ''}`} data-player={one.seat.name} style={{ '--color': COLORS[one.seat.color], '--delay': one.delay }}>
    <Figure look={one.seat.look} color={one.seat.color} mood="happy" /><span ref={useFit(what)}>{what}</span>{value && <b>{value}</b>}{one.points !== null && <em>+{one.points}</em>}
  </div>
);

/** So high a row is at least and at most */
const LOW = 29, HIGH = 46, /** Around all of them, for the ring of the best one */ EDGE = 4;
/** Everybody's number along a line from top to bottom, and the answer among them. Rows keep their distance, their strings show where they belong. */
function Line({ all, q, picture }: { all: One[]; q: QuestionView; picture: ScreenView }) {
  const box = useRef<HTMLDivElement>(null), [height, setHeight] = useState(0);
  useEffect(() => watchSize(box.current!, (s) => setHeight(Math.max(0, s.height - 2 * EDGE))), []);
  const answer = picture.answer ? picture.answer.value as number : null, say = { year: String, seconds: secondsText.value }[q.kind as string] ?? formatNumber;
  const rows: { value: number; one: One | null }[] = all.map((one) => ({ value: one.value as number, one })), many = rows.length + 1;
  if (answer !== null) rows.push({ value: answer, one: null });
  const sorted = rows.slice().sort((a, b) => a.value - b.value), at = rows.length ? scale(rows.map((r) => r.value), q.kind !== 'year') : () => 0.5;
  const row = Math.max(LOW, Math.min(HIGH, height / many)), spot = (v: number): number => EDGE + row / 2 + at(v) * (height - row);
  const places = sorted.map((r) => spot(r.value));
  places.forEach((y, i) => { if (i) places[i] = Math.max(y, places[i - 1]! + row); });
  for (let i = places.length - 1, low = EDGE + height - row / 2; i >= 0; i--, low -= row) places[i] = Math.min(places[i]!, low);
  return (
    <div ref={box} class="own-line" style={{ minHeight: `${many * LOW + 2 * EDGE}px`, '--row': `${row}px` }}>
      {/* Cut off at its edges: what still stands where there was more room before must not count as too much */}
      {height > 0 && <div>
        <svg aria-hidden="true"><path d={`M14 ${EDGE + row / 2}V${EDGE + height - row / 2}`} stroke="#37123f" stroke-width="6" stroke-linecap="round" />
          {sorted.map((r, i) => { const color = r.one ? COLORS[r.one.seat.color] : '#37123f'; return <g key={r.one?.seat.id ?? 'answer'} style={{ '--delay': r.one?.delay ?? '0ms' }}><path d={`M14 ${spot(r.value)}L40 ${places[i]}`} stroke={color} stroke-width="4" /><circle cx="14" cy={spot(r.value)} r="8" fill={color} stroke="#fff" stroke-width="3" /></g>; })}
        </svg>
        {sorted.map((r, i) => (
          <div key={r.one?.seat.id ?? 'answer'} class={`own-at ${r.one ? '' : 'answer'}`} style={{ transform: `translateY(${places[i]! - row / 2}px)` }}>
            {r.one ? <Row one={r.one} what={r.one.name} value={say(r.value)} /> : <strong class="own-right">{viewsOf(q.kind).answer?.(picture.answer!, q)}</strong>}
          </div>
        ))}
      </div>}
    </div>
  );
}

/** What is right, below what was said. A name keeps to one line. */
const Right = ({ line }: { line: string }) => <strong class="own-right" ref={useFit(line)}>{line}</strong>;

function Words({ all, q, picture, room }: { all: One[]; q: QuestionView; picture: ScreenView; room: number }) {
  const answer = (): string => {
    if (!picture.answer) return '...';
    const right = picture.answer.value as string;
    return q.kind === 'word' ? `${room > 1 ? '...' : beginning(q.text)} ${right}` : right;
  };
  return (
    <div class={`own-words ${q.kind === 'who' ? 'names' : ''}`}>
      {all.map((one) => <Row key={one.seat.id} one={one} what={quoted(one.value as string, q.kind === 'word' ? q.text : '')} />)}
      <Right line={answer()} />
    </div>
  );
}

function Choices({ all, q, picture }: { all: One[]; q: QuestionView; picture: ScreenView }) {
  const right = picture.answer?.value;
  return (
    <div class="own-choices solved">
      {q.options?.map((o) => (
        <div key={o} class={right === undefined ? '' : right === o ? 'right' : 'other'}>
          <b>{o}</b>
          <span>{all.filter((one) => one.value === o).map((one) => <i key={one.seat.id} data-player={one.seat.name} style={{ '--delay': one.delay }}><Figure look={one.seat.look} color={one.seat.color} mood={right === o ? 'happy' : 'wait'} /></i>)}</span>
        </div>
      ))}
    </div>
  );
}

const Drawings = ({ all, q, picture }: { all: One[]; q: QuestionView; picture: ScreenView }) => (
  <div class={`own-drawings of-${all.length}`}>
    {all.map((one) => (
      <Card key={one.seat.id} shape={q.shape ?? ''} step={picture.step} delay={parseInt(one.delay)} best={one.best} picture={<Figure look={one.seat.look} color={one.seat.color} mood="happy" />}
        guess={{ id: one.seat.id, name: one.name, color: COLORS[one.seat.color]!, value: one.value as Drawing, points: one.points ?? 0 }} />
    ))}
  </div>
);

const STEPS = ['guesses', 'answer', 'distances'] as const;
/** The pins have the colours of the rows below. Names on the map would be too small, or cover it. */
function MapOf({ all, q, picture }: { all: One[]; q: QuestionView; picture: ScreenView }) {
  const country = q.kind === 'country', { answer } = picture, step = STEPS[picture.step], pins = all.map((one) => ({ name: one.name, color: COLORS[one.seat.color]!, value: one.value }));
  const said = (one: One): string => {
    if (country) return countryName(one.value as string);
    return one.off === null ? one.name : kilometres(one.off);
  };
  return (
    <div class="own-solved-map">
      <div>
        {country
          ? <CountryReveal close step={step} answer={answer && { country: answer.value as string, name: answer.name ?? '' }} guesses={pins.map((p) => ({ ...p, country: p.value as string }))} />
          : <MapReveal close step={step} map={q.map} answer={answer && { ...(answer.value as LatLon), name: answer.name ?? '' }} guesses={pins.map((p) => ({ ...p, ...(p.value as LatLon), km: null }))} />}
      </div>
      {answer && <strong class="own-right">{answer.name}</strong>}
      <div class={`own-two ${all.length > 1 ? '' : 'one'}`}>{all.map((one) => <Row key={one.seat.id} one={one} what={said(one)} />)}</div>
    </div>
  );
}

function Solution(props: Asked & { room: number }) {
  const { q, picture } = props;
  // Came back in the middle: do not play what is over
  const late = useRef(picture.step > 0), all = everybody(props, late.current), amount = all.length, given = { all, q, picture };
  const line = !['word', 'who', 'sound', 'close', 'zoom', 'order', 'draw', 'place', 'country'].includes(q.kind);
  useEffect(() => {
    if (late.current || !line) return;
    const timers = Array.from({ length: amount }, (_, i) => window.setTimeout(() => play('guess'), TIME.beforeGuesses + i * TIME.perGuess));
    timers.push(window.setTimeout(() => play('suspense'), TIME.beforeGuesses + amount * TIME.perGuess));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [amount]);
  switch (q.kind) {
    case 'word': return <Words {...given} room={props.room} />;
    case 'who': return q.options ? <Choices {...given} /> : <Words {...given} room={props.room} />;
    case 'sound': case 'close': case 'zoom': return <Choices {...given} />;
    case 'order': return (
      <OrderSolved options={q.options!} ends={q.ends!} answer={picture.answer && { value: picture.answer.value as string, shown: picture.answer.shown! }}
        guesses={all.map(({ seat, value }) => ({ seat, value: value as string }))} mine={props.view.mine as string | null} />
    );
    case 'draw': return <Drawings {...given} />;
    case 'place': case 'country': return <MapOf {...given} />;
    default: return <Line {...given} />;
  }
}

/** What the question has brought to whoever holds this */
function Mine({ session, view, you, move, q }: Asked) {
  const r = view.result, me = session.players.find((p) => p.id === you)!;
  const words = (): string => {
    if (!r) return view.limit ? text.tooLateMore : text.noGuessMore;
    if (r.off === undefined) return closeness(q.kind, r.points, !!viewsOf(q.kind).answer?.(r.answer, q));
    return r.off === 0 ? text.exact : text.off(q.kind, r.off);
  };
  return (
    <div class="own-result">
      <Figure look={me.look} color={me.color} mood={r ? 'happy' : 'wait'} />
      <div><h2>{r ? formatPoints(r.points) : view.limit ? text.tooLate : text.noGuess}</h2>{words() && <p>{words()}</p>}</div>
      {view.next ? <Button class="own-next" onClick={() => move({ t: 'next' })}>{view.n < view.of ? text.next : text.toEnd}</Button> : <p class="soft">{text.goesOn}</p>}
    </div>
  );
}

const Fact = ({ picture, room }: { picture: ScreenView; room: number }) => (
  <>
    {room < LEAST_ROOM && picture.answer?.fact && <p class="own-fact">{picture.answer.fact}</p>}
    {picture.credit && <small class="own-credit">{(picture.question?.sound ? text.recording : text.photo)(picture.credit.author, picture.credit.license)}</small>}
  </>
);

/* ---- the page ---- */

function Question(props: Asked) {
  const { view, picture, move, q } = props, showing = view.phase === 'show', scored = showing && view.step === 2;
  const open = !showing && (view.mine === null || view.editing), looking = open && !!q.visible, over = open && !looking && view.left === 0, asking = open && !looking && !over;
  const { page, room } = useRoom(`${view.n} ${showing ? `show ${scored}` : asking}`, '.own-body, header, footer, .listens > .own-pic');
  useArrows(page);
  const time = view.left === null ? null : <TimeLeft seconds={view.left} />, foot = <Foot {...props} />;
  const input = { q, start: view.draft ?? view.mine, onSend: (value: Guess) => move({ t: 'guess', value }), onDraft: (value: Guess | null) => { if (view.limit) move({ t: 'draft', value }); } };
  if (asking && (q.kind === 'word' || (q.kind === 'who' && !q.options))) {
    const photo = q.picture && <Picture resetKey={view.n} left={view.left} label={text.look}><Photo question={q} /></Picture>;
    return (
      <div class={`phone own-page kind-${q.kind} own-typing`}>
        <WordInput key={view.n} text={q.text} picture={photo} value={input.start as string | null} onSend={input.onSend} onDraft={input.onDraft} time={time} foot={<footer>{foot}</footer>} />
      </div>
    );
  }
  const alone = asking && ALONE.includes(q.kind), shown = pictureOf(q, picture), sound = !!q.sound && !showing, seen = !alone && (sound || !!shown) && !(scored && room > 1) && !(!open && !showing && room > 2);
  const body = (): ComponentChildren => {
    if (showing) return <Solution {...props} room={room} />;
    if (looking) return <p class="own-hint">{text.own.look[q.kind]}</p>;
    if (over) return <div class="own-sent"><h2>{text.timeOver}</h2><p>{text.allCounts}</p></div>;
    return asking ? <InputOf key={view.n} {...input} /> : <Sent {...props} />;
  };
  const looks = [alone && 'alone', sound && 'listens', seen ? 'seen' : 'unseen', q.options && q.picture && 'pictured', looking && 'looking', showing && 'solved', scored && 'scored', asking && 'answers'].filter(Boolean).join(' ');
  return (
    <div ref={page} class={`phone own-page guess-own kind-${q.kind} ${looks} room-${room}`}>
      <header>{time}{!alone && <h1 class={q.text.length > 80 ? 'longest' : ''}>{q.text}</h1>}{asking && q.kind === 'order' && <p>{text.order.how}</p>}</header>
      {seen && <div class="own-pic">{sound ? <Listen key={view.n} {...props} /> : <Picture resetKey={`${view.n} ${view.phase} ${q.visible ?? ''}`} left={view.left} vector={shown!.vector} label={text.look}>{shown!.small}</Picture>}</div>}
      <main class="own-body" key={showing ? 'show' : 'ask'}>{body()}</main>
      <footer>{showing ? scored && <><Fact picture={picture} room={room} /><Mine {...props} /></> : foot}</footer>
    </div>
  );
}

function End({ session, view, picture, you, after }: Props) {
  useEffect(() => play('win'), []);
  const evening = session.played > 1 && session.players.length > 1 ? `${frame.evening}: ${session.players.slice().sort((a, b) => b.points - a.points).map((p) => `${p.id === you ? text.own.you : p.name} ${formatNumber(p.points)}`).join(', ')}` : '';
  return <Ranking title={text.rank(view.rank, session.players.length)} players={session.players} total={picture.total} you={you} me={text.own.you} evening={evening}>{after}</Ranking>;
}

export function Own(props: Props) {
  const { view, picture, move } = props;
  useSounds(picture);
  switch (view.phase) {
    case 'intro': return <Rules title={text.name} lines={text.own.intro} next={text.introNext} wait={text.own.soon} onNext={view.next ? () => move({ t: 'next' }) : undefined} />;
    case 'end': return <End {...props} />;
    case 'ask': case 'show': return picture.question && <Question key={view.n} {...props} q={picture.question} />;
  }
}
