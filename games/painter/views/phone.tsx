import { createPortal } from 'preact/compat';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { PhoneProps } from '../../views';
import { Figure } from '../../../frame/client/figures';
import { ForAll } from '../../../frame/client/hold';
import { Button, COLORS, Message } from '../../../frame/client/parts';
import { LookAtTv } from '../../../frame/client/phone';
import { TimeLeft } from '../../../frame/client/time';
import type { Seat } from '../../../frame/protocol';
import { formatPoints, names } from '../../../frame/texts/index';
import { Picture, useHistoryClose } from '../../../sdk/rounds/client/picture';
import { text as roundsText } from '../../../sdk/rounds/texts/index';
import type { Hung, PhoneView } from '../rules';
import { text } from '../texts/index';
import { Easel } from './easel';
import { Paper } from './show';

type Props = PhoneProps<PhoneView>;

/** Goes on without the others, asked twice: nobody shall lose their turn by a wrong tap */
export function Skip({ label, question, onYes }: { label: string; question: string; onYes(): void }) {
  const [sure, setSure] = useState(false);
  if (!sure) return <Button kind="second" onClick={() => setSure(true)}>{label}</Button>;
  return (
    <div class="sure">
      <p>{question}</p>
      <div><Button kind="second" onClick={() => setSure(false)}>{text.no}</Button><Button onClick={onYes}>{text.yes}</Button></div>
    </div>
  );
}

function Paint({ session, view, you, move }: Props) {
  const me = session.players.find((p) => p.id === you)!;
  if (!view.done) return <div class={`phone ${view.left === null ? '' : 'timed'}`}><TimeLeft seconds={view.left} /><Easel key={view.n} view={view} move={move} /></div>;
  const others = names(session.players.filter((p) => view.waiting.includes(p.id) && p.id !== you).map((p) => p.name));
  return (
    <div class="phone centered">
      <Message picture={<Figure look={me.look} color={me.color} mood="happy" />} title={text.sent}>
        <p>{others ? text.waiting(others) : text.ready}</p>
        <Button kind="second" onClick={() => move({ t: 'edit' })}>{text.edit}</Button>
        {view.skip && others && <Skip label={text.skip(others)} question={text.skipSure(others)} onYes={() => move({ t: 'skip' })} />}
      </Message>
    </div>
  );
}

function Rate({ view, move }: Props) {
  const words = view.rated === null ? text.worst : text.rated(view.rated);
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(0);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = (): void => setSize(Math.floor(Math.min(el.clientWidth, el.clientHeight)));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const squareStyle = size > 0 ? { width: `${size}px`, height: `${size}px` } : undefined;
  return (
    <div class={`phone ${view.left === null ? '' : 'timed'}`}>
      <TimeLeft seconds={view.left} />
      <div class="mw-judge">
        <h1>{text.rate}</h1>
        <div class="mw-look" ref={box}>
          <div class="mw-look-square" style={squareStyle}>
            <Picture left={view.left} vector resetKey={`${view.n}-${view.nth}`}>
              <Paper picture={view.picture!} />
            </Picture>
          </div>
        </div>
        <p>{view.own ? text.yours : words}</p>
        <div class="mw-numbers">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <button key={n} type="button" class={n === view.rated ? 'chosen' : ''} aria-pressed={n === view.rated} onClick={() => move({ t: 'rate', n: view.n, nth: view.nth, value: n })}>{n}</button>
          ))}
        </div>
        {view.skip && <Skip label={text.skipOthers} question={text.skipOthersSure} onYes={() => move({ t: 'skip' })} />}
      </div>
    </div>
  );
}

/** All paintings of the round on the phone, each tappable to open full screen with zoom. */
function Gallery({ wall, players, thing, onClose }: { wall: Hung[]; players: Seat[]; thing: string; onClose(): void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useHistoryClose(true, onClose);

  useLayoutEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent): void => {
      if (e.key !== 'Escape' || document.querySelector('.pic-dialog')) return;
      e.preventDefault();
      onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  const items = wall.map((h) => ({ h, p: players.find((x) => x.id === h.id) })).filter((x): x is { h: Hung; p: Seat } => !!x.p);
  const best = items[0]?.h.points;

  return createPortal(
    <div class="mw-gallery" role="dialog" aria-modal="true" aria-label={text.gallery}>
      <header class="mw-gallery-top">
        <h1>{thing}</h1>
        <button ref={closeRef} type="button" class="mw-gallery-close" aria-label={roundsText.close} onClick={onClose}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6L18 18M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" />
          </svg>
        </button>
      </header>
      <div class={`mw-gallery-grid mw-gallery-of-${items.length}`}>
        {items.map(({ h, p }) => (
          <div key={h.id} class={`mw-gallery-card ${h.points === best ? 'best' : ''}`}>
            <div class="mw-gallery-pic">
              <Picture vector label={`${p.name}: ${thing}`}>
                <Paper picture={h.picture} />
              </Picture>
            </div>
            <div class="mw-gallery-cap">
              <b style={{ color: COLORS[p.color] }}>{p.name}</b>
              <span>{h.points}</span>
            </div>
          </div>
        ))}
      </div>
    </div>,
    document.body,
  );
}

function Result({ session, view, you, move }: Props) {
  const me = session.players.find((p) => p.id === you)!, r = view.result;
  const [gallery, setGallery] = useState(false);
  const hasWall = view.wall.length > 0;
  return (
    <>
      <div class="phone centered">
        <Message picture={<Figure look={me.look} color={me.color} mood={r ? 'happy' : 'wait'} crown={r?.place === 1} />} title={r ? text.place(r.place) : text.noPicture}>
          {r ? <><p class="big-value">{formatPoints(r.points)}</p><p>{r.average === null ? text.noRating : text.average(r.average)}</p></> : <p>{text.noPictureMore}</p>}
          {!view.next && <p class="soft">{text.goesOn}</p>}
          <div class={hasWall && view.next ? 'pair' : ''}>
            {hasWall && <Button kind="second" onClick={() => setGallery(true)}>{text.gallery}</Button>}
            {view.next && <Button onClick={() => move({ t: 'next' })}>{view.n < view.of ? text.next : text.toEnd}</Button>}
          </div>
        </Message>
      </div>
      {gallery && hasWall && <Gallery wall={view.wall} players={session.players} thing={view.thing} onClose={() => setGallery(false)} />}
    </>
  );
}

function End({ session, view, you, isHost, again, lobby, after }: Props) {
  const me = session.players.find((p) => p.id === you)!, host = session.players.find((p) => p.id === session.host);
  return (
    <div class="phone centered">
      <Message picture={<Figure look={me.look} color={me.color} mood="happy" crown={view.rank === 1} />} title={text.rank(view.rank)}>
        <p class="big-value">{formatPoints(view.total)}</p>
        {after ?? (isHost
          ? <><Button onClick={again}>{text.again}</Button><Button kind="second" onClick={lobby}>{text.other}</Button></>
          : <p>{text.hostDecides(host?.name ?? '')}</p>)}
      </Message>
    </div>
  );
}

export function Phone(props: Props) {
  const { view, move } = props;
  switch (view.phase) {
    case 'intro': return <LookAtTv title={text.lookNow}><p>{text.introPhone}</p>{view.next && <ForAll onBegin={() => move({ t: 'next' })}>{text.introNext}</ForAll>}</LookAtTv>;
    case 'paint': return <Paint {...props} />;
    case 'rate': return <Rate key={`${view.n}-${view.nth}`} {...props} />;
    case 'show': return view.step === 1 ? <Result key={view.n} {...props} /> : <LookAtTv title={text.lookNow} />;
    case 'end': return <End {...props} />;
  }
}
