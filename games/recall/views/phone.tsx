import { useState } from 'preact/hooks';
import type { PhoneProps } from '../../views';
import { Figure } from '../../../frame/client/figures';
import { ForAll } from '../../../frame/client/hold';
import { Button, Message } from '../../../frame/client/parts';
import { LookAtTv } from '../../../frame/client/phone';
import { formatPoints, names } from '../../../frame/texts/index';
import { useRoom } from '../../../sdk/rounds/client/own';
import type { PhoneView } from '../rules';
import { text } from '../texts/index';
import { Easel } from './easel';
import { Compared } from './stage';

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

function Draw({ session, view, you, move }: Props) {
  const me = session.players.find((p) => p.id === you)!;
  if (!view.done) return <div class="phone fm-phone"><Easel key={view.n} view={view} move={move} /></div>;
  const others = names(session.players.filter((p) => view.waiting.includes(p.id) && p.id !== you).map((p) => p.name));
  return (
    <div class="phone centered fm-phone">
      <Message picture={<Figure look={me.look} color={me.color} mood="happy" />} title={view.passed ? text.passed : text.sent}>
        {view.passed && !view.skip && <p>{text.passedMore}</p>}
        <p>{others ? text.waiting(others) : text.ready}</p>
        <Button kind="second" onClick={() => move({ t: 'edit' })}>{view.passed ? text.tryIt : text.edit}</Button>
        {view.skip && others && <Skip label={text.skip(others)} question={text.skipSure(others)} onYes={() => move({ t: 'skip' })} />}
      </Message>
    </div>
  );
}

function Result({ view, move }: Props) {
  const r = view.result, { page, room } = useRoom(`result ${view.n}`, 'main, footer');
  return (
    <div ref={page} class={`phone fm-phone fm-result room-${room} ${view.paper ? 'flat' : ''}`}>
      <header>{r ? <><h1>{formatPoints(r.points)}</h1>{r.best && room < 3 && <p>{text.best}</p>}</> : <><h1>{text.nothing}</h1><p>{text.nothingMore}</p></>}</header>
      <Compared view={view} drawn={r} />
      <main>{view.solution?.fact && <p>{view.solution.fact}</p>}</main>
      <footer>{view.next ? <Button onClick={() => move({ t: 'next' })}>{view.n < view.of ? text.next : text.toEnd}</Button> : <p class="soft">{text.goesOn}</p>}</footer>
    </div>
  );
}

function End({ session, view, you, isHost, again, lobby, after }: Props) {
  const me = session.players.find((p) => p.id === you)!, host = session.players.find((p) => p.id === session.host);
  return (
    <div class="phone centered fm-phone">
      <Message picture={<Figure look={me.look} color={me.color} mood="happy" crown={view.rank === 1} />} title={session.players.length > 1 ? text.rank(view.rank) : text.alone}>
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
    case 'draw': return <Draw {...props} />;
    case 'show': return view.step === 3 ? <Result key={view.n} {...props} /> : <LookAtTv title={text.lookNow} />;
    case 'end': return <End {...props} />;
  }
}
