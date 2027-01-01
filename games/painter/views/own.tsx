/**
 * Everything on one page, for whoever has no TV in front of them: a phone, upright or lying, or a computer (#33). While painting the paper
 * has as much room as on a phone in front of a TV, then every picture is there with its numbers, and in the end all of them hang here.
 */
import type { ComponentChildren } from 'preact';
import { Go } from '../../../frame/client/go';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Figure } from '../../../frame/client/figures';
import { Button, COLORS } from '../../../frame/client/parts';
import { play } from '../../../frame/client/sound';
import { TimeLeft } from '../../../frame/client/time';
import { formatNumber, formatPoints, names, text as frame } from '../../../frame/texts/index';
import { Faces, Ranking, Rules, useArrows, useFit, useRoom } from '../../../sdk/rounds/client/own';
import { Picture } from '../../../sdk/rounds/client/picture';
import type { OwnProps } from '../../views';
import type { PhoneView, ScreenView } from '../rules';
import { TIME } from '../shared';
import { text } from '../texts/index';
import { Easel } from './easel';
import { Skip } from './phone';
import { useHanging, useSounds } from './screen';
import { Paper } from './show';

type Props = OwnProps<PhoneView, ScreenView>;

/** As names as long as they can be read in one breath */
const whom = (list: readonly string[]): string => (list.length > 3 ? text.own.people(list.length) : names(list));

/** How much room there is for something, and again whenever that changes */
function useSize(): { box: { current: HTMLDivElement | null }; width: number; height: number } {
  const box = useRef<HTMLDivElement>(null), [size, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const el = box.current!, measure = (): void => setSize({ width: el.clientWidth, height: el.clientHeight }), observer = new ResizeObserver(measure);
    measure();
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { box, ...size };
}

/** Who is done, and whom everybody is waiting for. The host may go on without them. short: one line and not more, so that nothing moves under the finger. */
function Foot({ session, view, picture, you, move, short }: Props & { short?: boolean }) {
  const { players } = session, others = players.filter((p) => p.id !== you && picture.waiting.includes(p.id)).map((p) => p.name), me = picture.done.includes(you);
  const line = (): string => {
    if (others.length) return me ? text.waiting(short && others.length > 1 ? text.own.people(others.length) : whom(others)) : '';
    return me ? text.ready : '';
  };
  return (
    <footer>
      <Faces players={players} done={picture.done} />
      {view.skip && others.length ? <Skip label={short ? text.skipOthers : text.skip(whom(others))} question={short ? text.skipOthersSure : text.skipSure(whom(others))} onYes={() => move({ t: 'skip' })} /> : <p class="mw-wait">{line()}</p>}
    </footer>
  );
}

/** Painting is over for whoever holds this */
function Sent(props: Props) {
  const { session, view, you, move } = props, me = session.players.find((p) => p.id === you)!, { page, room } = useRoom(`sent ${view.n}`);
  useArrows(page);
  return (
    <div ref={page} class={`phone own-page mw-own mw-sent room-${room}`}>
      <header><TimeLeft seconds={view.left} /><h1>{view.thing}</h1></header>
      <main>
        {room < 2 && <Figure look={me.look} color={me.color} mood="happy" />}
        <h2>{text.sent}</h2>
        <Button kind="second" onClick={() => move({ t: 'edit' })}>{text.edit}</Button>
      </main>
      <Foot {...props} />
    </div>
  );
}

function Rate(props: Props) {
  const { view, picture, move } = props, { box, width, height } = useSize(), side = `${Math.floor(Math.min(width, height))}px`, { page, room } = useRoom(`rate ${view.n} ${view.nth}`, 'main, header, footer');
  useArrows(page);
  const rate = (value: number): void => move({ t: 'rate', n: view.n, nth: view.nth, value }), latest = useRef(rate);
  latest.current = rate;
  // On a computer the digits do the same, 0 is the 10
  useEffect(() => {
    const key = (e: KeyboardEvent): void => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || !/^\d$/.test(e.key) || document.querySelector('.pic-dialog')) return;
      latest.current(Number(e.key) || 10);
      e.preventDefault();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  const words = view.rated === null ? text.worst : text.rated(view.rated);
  return (
    <div ref={page} class={`phone own-page mw-own mw-rating room-${room}`}>
      <header><TimeLeft seconds={view.left} /><h1>{view.thing}</h1>{room < 4 && <p>{text.picture(view.nth, picture.pictures)}</p>}</header>
      <div class="mw-seen" ref={box}><div style={{ width: side, height: side }}><Picture left={view.left} vector resetKey={`${view.n}-${view.nth}`}><Paper picture={view.picture!} /></Picture></div></div>
      <main>
        {room < 1 && <p>{text.rate}</p>}
        <p class="mw-said">{view.own ? text.yours : words}</p>
        <div class="mw-numbers">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => <button key={n} type="button" class={n === view.rated ? 'chosen' : ''} aria-pressed={n === view.rated} onClick={() => rate(n)}>{n}</button>)}
        </div>
      </main>
      <Foot {...props} short />
    </div>
  );
}

/** The name below a picture, the gap between two, so large a picture is if there is room for it, and so small it may get */
const NAME = 32, GAP = 8, GOOD = 100, LEAST = 72;
/** So wide a name is at the most, and the figure beside it if the picture is large enough for one */
const PLATE = 136, FACE = 30, LARGE = 120, /** Between two of them */ BETWEEN = 4, /** Narrower than this nobody can read one */ NARROW = 90;
/** So many can hang beside each other at the most without that */
const abreast = (amount: number, width: number): number => Math.max(1, Math.min(amount, Math.floor(width / NARROW)));
/** As many beside each other as make the pictures the largest */
function hang(amount: number, width: number, height: number): { size: number; columns: number } {
  let best = { size: 0, columns: 1 };
  for (let columns = 1; columns <= abreast(amount, width); columns++) {
    const rows = Math.ceil(amount / columns), size = Math.floor(Math.min((width - (columns + 1) * GAP) / columns, height / rows - NAME - GAP));
    if (size > best.size) best = { size, columns };
  }
  return best;
}
/** So high the wall has to be that each of them is at least so large */
function heightFor(amount: number, width: number, size: number): number {
  const columns = Math.max(1, Math.min(abreast(amount, width), Math.floor((width - GAP) / (size + GAP))));
  return Math.ceil(amount / columns) * (size + NAME + GAP);
}

const Name = ({ of }: { of: string }) => <b ref={useFit(of)}>{of}</b>;

function Wall(props: Props) {
  const { session, view, picture, you } = props, { box, width, height } = useSize();
  const { page, room } = useRoom(`wall ${view.n}`, 'main, header, footer'), late = useRef(view.step > 0).current;
  useArrows(page);
  useHanging(picture);
  const items = picture.wall.flatMap((h) => { const seat = session.players.find((p) => p.id === h.id); return seat ? [{ ...h, seat }] : []; });
  const best = items[0]?.points, { size: side, columns } = hang(items.length, width, height), after = `${TIME.before + items.length * TIME.each}ms`;
  // On a phone the pictures leave room at both sides, and the names need it
  const plate = Math.max(side, Math.min(PLATE + (side > LARGE ? FACE : 0), Math.floor(width / columns) - BETWEEN));
  const totals = session.players.slice().sort((a, b) => (picture.total[b.id] ?? 0) - (picture.total[a.id] ?? 0)).map((p) => `${p.id === you ? text.own.you : p.name} ${formatNumber(picture.total[p.id] ?? 0)}`).join(', ');
  return (
    <div ref={page} class={`phone own-page mw-own mw-hanging room-${room} ${late ? 'mw-back' : ''}`}>
      <header><h1>{view.thing}</h1></header>
      <main ref={box} style={{ minHeight: `${width ? heightFor(items.length, width, room < 1 ? GOOD : LEAST) : 0}px` }}>
        <div style={{ width: `${columns * (plate + (plate > side ? BETWEEN : GAP))}px`, '--size': `${Math.max(0, side)}px`, '--plate': `${Math.max(0, plate)}px`, '--between': `${(plate > side ? BETWEEN : GAP) / 2}px` }}>
          {side > 0 && items.map((h, i) => {
            const name = h.id === you ? text.own.you : h.seat.name;
            return (
              <figure key={h.id} class={h.points === best ? 'best' : ''} data-player={h.seat.name} style={{ '--delay': `${TIME.before + (items.length - 1 - i) * TIME.each}ms` }}>
                <div><Picture vector label={`${name}: ${view.thing}`}><Paper picture={h.picture} /></Picture></div>
                <strong>+{h.points}</strong>
                <figcaption style={{ background: COLORS[h.seat.color] }}>{side > LARGE && <Figure look={h.seat.look} color={h.seat.color} mood="happy" />}<Name of={name} /></figcaption>
              </figure>
            );
          })}
        </div>
      </main>
      <footer style={{ '--delay': after }}>
        {room < 1 && <p class="mw-so-far">{view.n > 1 ? `${text.total}: ${totals}` : text.why}</p>}
        <Mine {...props} />
      </footer>
    </div>
  );
}

/** What the round has brought to whoever holds this. It is there from the beginning, only not seen, so that nothing moves when it appears. */
function Mine({ session, view, picture, you, move }: Props) {
  const me = session.players.find((p) => p.id === you)!, at = picture.wall.findIndex((h) => h.id === you), mine = picture.wall[at], open = view.step === 1;
  const place = mine ? 1 + picture.wall.filter((h) => h.points > mine.points).length : 0;
  return (
    <div class="mw-mine">
      <Figure look={me.look} color={me.color} mood={mine ? 'happy' : 'wait'} crown={place === 1} />
      <div><h2>{mine ? formatPoints(mine.points) : text.noPicture}</h2><p>{mine ? text.own.place(place, mine.average === null ? text.noRating : text.average(mine.average)) : text.noPictureMore}</p></div>
      {session.host === you
        ? <Go late class="mw-next" disabled={!open || !view.next} onGo={() => move({ t: 'next' })}>{view.n < view.of ? text.next : text.toEnd}</Go>
        : <p class="soft">{text.goesOn}</p>}
    </div>
  );
}

function End({ session, view, picture, you, after }: Props) {
  useEffect(() => play('win'), []);
  const evening = session.played > 1 ? `${frame.evening}: ${session.players.slice().sort((a, b) => b.points - a.points).map((p) => `${p.id === you ? text.own.you : p.name} ${formatNumber(p.points)}`).join(', ')}` : '';
  return <div class="mw-own"><Ranking title={text.rank(view.rank)} players={session.players} total={picture.total} you={you} me={text.own.you} evening={evening}>{after}</Ranking></div>;
}

export function Own(props: Props): ComponentChildren {
  const { session, view, picture, move } = props;
  useSounds(picture);
  switch (view.phase) {
    case 'intro': return <div class="mw-own"><Rules title={text.name} lines={text.own.intro} next={text.introNext} wait={text.own.soon} onNext={view.next ? () => move({ t: 'next' }) : undefined} /></div>;
    case 'paint': return view.done ? <Sent key={view.n} {...props} /> : (
      <div class="phone own-page mw-own mw-painting">
        <Easel key={view.n} view={view} move={move} own={{ time: <TimeLeft seconds={view.left} />, faces: <Faces players={session.players} done={picture.done} />, people: session.players.length, empty: text.own.empty }} />
      </div>
    );
    case 'rate': return <Rate key={`${view.n}-${view.nth}`} {...props} />;
    case 'show': return <Wall key={view.n} {...props} />;
    case 'end': return <End {...props} />;
  }
}
