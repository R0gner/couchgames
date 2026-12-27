import { useState } from 'preact/hooks';
import type { PhoneProps } from '../../views';
import { Figure } from '../../../frame/client/figures';
import { Button, Message } from '../../../frame/client/parts';
import { LookAtTv } from '../../../frame/client/phone';
import { TimeLeft } from '../../../frame/client/time';
import { formatPoints, names } from '../../../frame/texts/index';
import type { PhoneView } from '../rules';
import { text } from '../texts/index';
import { Easel } from './easel';
import { Paper } from './show';

type Props = PhoneProps<PhoneView>;

/** Goes on without the others, asked twice: nobody shall lose their turn by a wrong tap */
function Skip({ label, question, onYes }: { label: string; question: string; onYes(): void }) {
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
  return (
    <div class={`phone ${view.left === null ? '' : 'timed'}`}>
      <TimeLeft seconds={view.left} />
      <div class="mw-judge">
        <h1>{text.rate}</h1>
        <div class="mw-look"><Paper picture={view.picture!} /></div>
        <p>{view.own ? text.own : words}</p>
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

function Result({ session, view, you, move }: Props) {
  const me = session.players.find((p) => p.id === you)!, r = view.result;
  return (
    <div class="phone centered">
      <Message picture={<Figure look={me.look} color={me.color} mood={r ? 'happy' : 'wait'} crown={r?.place === 1} />} title={r ? text.place(r.place) : text.noPicture}>
        {r ? <><p class="big-value">{formatPoints(r.points)}</p><p>{r.average === null ? text.noRating : text.average(r.average)}</p></> : <p>{text.noPictureMore}</p>}
        {view.next ? <Button onClick={() => move({ t: 'next' })}>{view.n < view.of ? text.next : text.toEnd}</Button> : <p class="soft">{text.goesOn}</p>}
      </Message>
    </div>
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
    case 'intro': return <LookAtTv title={text.lookNow}><p>{text.introPhone}</p>{view.next && <Button onClick={() => move({ t: 'next' })}>{text.introNext}</Button>}</LookAtTv>;
    case 'paint': return <Paint {...props} />;
    case 'rate': return <Rate key={`${view.n}-${view.nth}`} {...props} />;
    case 'show': return view.step === 1 ? <Result {...props} /> : <LookAtTv title={text.lookNow} />;
    case 'end': return <End {...props} />;
  }
}
