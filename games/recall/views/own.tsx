/**
 * Everything on one page, for whoever has no TV in front of them: a phone, upright or lying, or a computer (#33). First all drawings,
 * then the original alone, then it lies down on each of them. The rules do not know about it.
 */
import type { ComponentChildren } from 'preact';
import { createPortal } from 'preact/compat';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Figure } from '../../../frame/client/figures';
import { Button, COLORS } from '../../../frame/client/parts';
import { TimeLeft } from '../../../frame/client/time';
import { formatPoints, names, text as frame } from '../../../frame/texts/index';
import { Faces, Ranking, Rules, useArrows, useFit, useRoom } from '../../../sdk/rounds/client/own';
import { useHistoryClose } from '../../../sdk/rounds/client/picture';
import { text as roundsText } from '../../../sdk/rounds/texts/index';
import type { OwnProps } from '../../views';
import type { Drawn, PhoneView, ScreenView } from '../rules';
import { text } from '../texts/index';
import { Easel } from './easel';
import { Skip } from './phone';
import { bestOf, byTotal, standings, useSounds } from './screen';
import { Compared, Count, Stage, pageOf, ratioOf, useSize } from './stage';

type Props = OwnProps<PhoneView, ScreenView>;

/** As names as long as they can be read in one breath */
const whom = (list: readonly string[]): string => (list.length > 3 ? text.own.people(list.length) : names(list));

/** Drawing is over for whoever holds this. They see who is done, and the host may go on without the others. */
function Sent({ session, view, picture, you, move }: Props) {
  const me = session.players.find((p) => p.id === you)!, others = session.players.filter((p) => p.id !== you && picture.waiting.includes(p.id)).map((p) => p.name), { page, room } = useRoom(`sent ${view.n}`);
  useArrows(page);
  return (
    <div ref={page} class={`phone own-page fm-own fm-sent room-${room}`}>
      <header><TimeLeft seconds={view.left} /><h1>{view.text}</h1></header>
      <main>
        {room < 2 && <Figure look={me.look} color={me.color} mood="happy" />}
        <h2>{view.passed ? text.passed : text.sent}</h2>
        {view.passed && room < 1 && <p>{text.passedMore}</p>}
        <Button kind="second" onClick={() => move({ t: 'edit' })}>{view.passed ? text.tryIt : text.edit}</Button>
      </main>
      <footer>
        {session.players.length > 1 && room < 3 && <Faces players={session.players} done={picture.done} />}
        {view.skip && others.length ? <Skip label={text.skip(whom(others))} question={text.skipSure(whom(others))} onYes={() => move({ t: 'skip' })} /> : <p>{others.length ? text.waiting(whom(others)) : text.ready}</p>}
      </footer>
    </div>
  );
}

/** The name below a drawing, the gap between two, so large a drawing should be, and so small it may get */
const NAME = 32, GAP = 10, GOOD = 96, LEAST = 70;
/** So wide a name is at the most, and narrower nobody can read one */
const PLATE = 136, NARROW = 80;
/** As many beside each other as make them the largest. flat: height to width. */
function hang(amount: number, width: number, height: number, flat: number): { size: number; columns: number } {
  let best = { size: 0, columns: 1 };
  for (let columns = 1; columns <= Math.max(1, Math.min(amount, Math.floor(width / NARROW))); columns++) {
    const size = Math.floor(Math.min(width / columns - GAP, (height / Math.ceil(amount / columns) - NAME - GAP) / flat));
    if (size > best.size) best = { size, columns };
  }
  return best;
}
/** So high all of them have to be that each is at least so large */
function heightFor(amount: number, width: number, size: number, flat: number): number {
  const columns = Math.max(1, Math.min(amount, Math.floor(width / Math.max(NARROW, size + GAP))));
  return Math.ceil(amount / columns) * (size * flat + NAME + GAP);
}
const Name = ({ of }: { of: string }) => <b ref={useFit(of)}>{of}</b>;

/** One of them on the whole page, with the original on top and beside it */
function Large({ view, drawn, name, onClose }: { view: PhoneView; drawn: Drawn; name: string; onClose(): void }) {
  const close = useRef<HTMLButtonElement>(null), latest = useRef(onClose);
  latest.current = onClose;
  useHistoryClose(true, onClose);
  useLayoutEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null, key = (e: KeyboardEvent): void => { if (e.key === 'Escape') { e.preventDefault(); latest.current(); } };
    close.current?.focus({ preventScroll: true });
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); if (opener?.isConnected) opener.focus({ preventScroll: true }); };
  }, []);
  return createPortal(
    <div class={`phone fm-own fm-large ${view.paper ? 'flat' : ''}`} role="dialog" aria-modal="true" aria-label={name}>
      <header>
        <h1>{name}: {formatPoints(drawn.points ?? 0)}</h1>
        <button ref={close} type="button" aria-label={roundsText.close} onClick={onClose}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" /></svg></button>
      </header>
      <Compared view={view} drawn={drawn} />
    </div>,
    document.body,
  );
}

function Wall(props: Props) {
  const { session, view, picture, you, move } = props, { step, solution, paints, paper } = view, { box, width, height } = useSize(), flat = ratioOf(paper);
  const { page, room } = useRoom(`wall ${view.n} ${step === 0}`, 'main, header, footer'), [large, setLarge] = useState<string | null>(null);
  useArrows(page);
  const items = picture.drawn.flatMap((d) => { const seat = session.players.find((p) => p.id === d.id); return seat ? [{ ...d, seat, name: d.id === you ? text.own.you : seat.name }] : []; });
  const best = step >= 2 ? bestOf(items) : null, only = items.length === 1 ? items[0]! : null, opened = items.find((d) => d.id === large);
  // The original hangs among them if that does not make the others too small
  const more = step > 0 && hang(items.length + 1, width, height, flat).size >= LEAST ? 1 : 0, { size, columns } = hang(items.length + more, width, height, flat), plate = Math.min(Math.max(size, PLATE), Math.floor(width / columns) - GAP);
  const least = items.length > 1 ? heightFor(items.length, width, room < 1 ? GOOD : LEAST, flat) : 180, title = (): string => { if (step === 0) return session.players.length > 1 ? text.yours : text.own.yours; return items.length ? '' : text.nobody; };
  // Until they have found their new size they must not count as too high, so they have a box around them
  const cards = (
    <div class="fm-box"><div class="fm-cards" style={{ width: `${columns * (plate + GAP)}px`, '--size': `${size}px`, '--plate': `${plate}px`, '--gap': `${GAP / 2}px` }}>
      {more > 0 && <figure class="original"><div class="fm-card"><Stage paints={paints} paper={paper} solution={solution} /></div><figcaption><Name of={text.original} /></figcaption></figure>}
      {size > 0 && items.map((d, i) => (
        <figure key={d.id} class={best !== null && d.points === best ? 'best' : ''} data-player={d.seat.name} style={{ '--delay': `${150 + i * 130}ms` }}>
          <button type="button" class="fm-card" disabled={step < 3} aria-label={d.name} onClick={() => setLarge(d.id)}><Stage paints={paints} paper={paper} ops={d.ops} lay={d.lay} solution={step >= 2 ? solution : null} k={size > 200 ? 1 : 0.6} /></button>
          {d.points !== null && <strong><Count to={d.points} moving={step === 2} /></strong>}
          <figcaption style={{ background: COLORS[d.seat.color] }}><Name of={d.name} /></figcaption>
        </figure>
      ))}
    </div></div>
  );
  const middle = (): ComponentChildren => {
    if (!items.length) return <Compared view={view} drawn={null} />;
    return only && step >= 2 ? <Compared view={view} drawn={only} moving={step === 2} /> : cards;
  };
  return (
    <div ref={page} class={`phone own-page fm-own fm-hanging step-${step} room-${room} ${paper ? 'flat' : ''} ${items.length ? '' : 'nobody'}`}>
      <header><h1>{view.text}</h1>{title() && <p>{title()}</p>}{only && only.points !== null && <h2>{only.id !== you && `${only.name}: `}<Count to={only.points} moving={step === 2} say={formatPoints} /></h2>}</header>
      <main ref={box} style={{ minHeight: `${width ? least : 0}px` }}>
        {middle()}
      </main>
      {/* For a moment nothing but the original, on the whole page. What comes next is below it already. */}
      {step === 1 && items.length > 0 && <div class="fm-alone"><h1>{view.text}</h1><p>{text.soItLooks}</p><Compared view={view} drawn={null} /></div>}
      {/* There from the second step on, only not seen, so that nothing moves when it appears */}
      {step > 0 && (
        <footer class={step < 3 ? 'later' : ''}>
          {solution?.fact && <p class="fm-fact">{solution.fact}</p>}
          {room < 1 && view.n > 1 && session.players.length > 1 && <p>{text.total}: {standings(byTotal(session.players, picture).map((p) => ({ name: p.id === you ? text.own.you : p.name, points: picture.total[p.id] ?? 0 })))}</p>}
          {session.host === you ? <Button class="fm-next" disabled={!view.next} onClick={() => move({ t: 'next' })}>{view.n < view.of ? text.next : text.toEnd}</Button> : <p class="soft">{text.goesOn}</p>}
          {room < 2 && solution && <small>{text.from(solution.from.licence, pageOf(solution.from.page), solution.from.author)}</small>}
        </footer>
      )}
      {opened && step === 3 && <Large view={view} drawn={opened} name={opened.name} onClose={() => setLarge(null)} />}
    </div>
  );
}

function End({ session, view, picture, you, after }: Props) {
  const evening = session.played > 1 && session.players.length > 1 ? `${frame.evening}: ${standings(session.players.slice().sort((a, b) => b.points - a.points).map((p) => ({ name: p.id === you ? text.own.you : p.name, points: p.points })))}` : text.marks;
  return <div class="fm-own"><Ranking title={session.players.length > 1 ? text.rank(view.rank) : text.alone} players={session.players} total={picture.total} you={you} me={text.own.you} evening={evening}>{after}</Ranking></div>;
}

export function Own(props: Props): ComponentChildren {
  const { session, view, picture, move } = props;
  useSounds(picture);
  switch (view.phase) {
    case 'intro': return <div class="fm-own"><Rules title={text.name} lines={text.own.intro} next={text.introNext} wait={text.own.soon} onNext={view.next ? () => move({ t: 'next' }) : undefined} /></div>;
    case 'draw': return view.done ? <Sent key={view.n} {...props} /> : (
      <div class="phone own-page fm-own fm-drawing">
        <Easel key={view.n} view={view} move={move} own={{ faces: session.players.length > 1 ? <Faces players={session.players} done={picture.done} /> : null, people: session.players.length }} />
      </div>
    );
    case 'show': return <Wall key={view.n} {...props} />;
    case 'end': return <End {...props} />;
  }
}
