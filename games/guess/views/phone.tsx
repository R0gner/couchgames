import { Figure } from '../../../frame/client/figures';
import { useState } from 'preact/hooks';
import type { PhoneProps } from '../../views';
import { Button, Message } from '../../../frame/client/parts';
import { LookAtTv } from '../../../frame/client/phone';
import { TimeLeft } from '../../../frame/client/time';
import { formatPoints, names } from '../../../frame/texts/index';
import type { PhoneView } from '../rules';
import { text } from '../texts/index';
import { viewsOf } from './kinds';
import { Look, hasLook } from './look';

type Props = PhoneProps<PhoneView>;

/** Goes on without the others, asked twice: nobody shall lose their turn by a wrong tap */
export function Skip({ who, onYes }: { who: string; onYes(): void }) {
  const [sure, setSure] = useState(false);
  if (!sure) return <Button kind="second" onClick={() => setSure(true)}>{text.skip(who)}</Button>;
  return (
    <div class="sure">
      <p>{text.skipSure(who)}</p>
      <div><Button kind="second" onClick={() => setSure(false)}>{text.no}</Button><Button onClick={onYes}>{text.yes}</Button></div>
    </div>
  );
}

/** onLook: shows the picture of the question, if there is one */
type WithLook = Props & { onLook?: () => void };

function Ask({ session, view, you, move, onLook }: WithLook) {
  const q = view.question!, kind = viewsOf(q.kind), me = session.players.find((p) => p.id === you)!;
  if (view.mine !== null && !view.editing) {
    const said = kind.say(view.mine, q);
    const others = names(session.players.filter((p) => view.waiting.includes(p.id) && p.id !== you).map((p) => p.name));
    return (
      <div class="phone centered">
        <Message picture={<Figure look={me.look} color={me.color} mood="happy" />} title={text.sent}>
          <p class={`big-value ${said.length > 24 ? 'long' : ''}`}>{said}</p>
          <p>{others ? text.waiting(others) : text.ready}</p>
          <div class={onLook && view.change ? 'pair' : ''}>
            {onLook && <Button kind="second" onClick={onLook}>{text.look}</Button>}
            {view.change && <Button kind="second" onClick={() => move({ t: 'edit' })}>{text.change}</Button>}
          </div>
          {view.hear && <Button kind="second" onClick={() => move({ t: 'hear' })}>{text.hear}</Button>}
          {view.skip && others && <Skip who={others} onYes={() => move({ t: 'skip' })} />}
        </Message>
      </div>
    );
  }
  if (q.visible) return <LookAtTv title={q.kind === 'draw' ? text.remember : text.lookNow}><p>{q.kind === 'draw' ? text.drawSoon : text.counting}</p>{onLook && <Button onClick={onLook}>{text.lookHere}</Button>}</LookAtTv>;
  if (view.left === 0) return <LookAtTv title={text.timeOver}><p>{text.allCounts}</p></LookAtTv>;
  const time = view.left === null ? null : <TimeLeft seconds={view.left} />;
  return (
    <div class={`phone ${view.hear ? 'with-hear' : ''} ${view.limit && q.kind !== 'word' ? 'timed' : ''}`}>
      {q.kind !== 'word' && time}
      <kind.Input key={view.n} question={q} start={view.draft ?? view.mine} time={time} onLook={onLook} onSend={(value) => move({ t: 'guess', value })} onDraft={(value) => { if (view.limit) move({ t: 'draft', value }); }} />
      {view.hear && <Button kind="quiet" onClick={() => move({ t: 'hear' })}>{text.hear}</Button>}
    </div>
  );
}

function Result({ session, view, you, move, onLook }: WithLook) {
  const q = view.question!, me = session.players.find((p) => p.id === you)!, r = view.result, right = r && viewsOf(q.kind).answer?.(r.answer, q);
  const words = r && (r.off === undefined ? closeness(q.kind, r.points, !!right) : r.off === 0 ? text.exact : text.off(q.kind, r.off));
  return (
    <div class="phone centered">
      <Message picture={<Figure look={me.look} color={me.color} mood={r ? 'happy' : 'wait'} />} title={r ? formatPoints(r.points) : view.limit ? text.tooLate : text.noGuess}>
        {r ? words && <p>{words}</p> : <p>{view.limit ? text.tooLateMore : text.noGuessMore}</p>}
        {r && right && words !== text.exact && <p>{text.right} <b>{right}</b></p>}
        {!view.next && <p class="soft">{text.goesOn}</p>}
        <div class={onLook && view.next ? 'pair' : ''}>
          {onLook && <Button kind="second" onClick={onLook}>{text.look}</Button>}
          {view.next && <Button onClick={() => move({ t: 'next' })}>{view.n < view.of ? text.next : text.toEnd}</Button>}
        </div>
      </Message>
    </div>
  );
}

function End({ session, view, you, isHost, again, lobby, after }: Props) {
  const me = session.players.find((p) => p.id === you)!, host = session.players.find((p) => p.id === session.host);
  return (
    <div class="phone centered">
      <Message picture={<Figure look={me.look} color={me.color} mood="happy" crown={view.rank === 1} />} title={text.rank(view.rank, session.players.length)}>
        <p class="big-value">{formatPoints(view.total)}</p>
        {after ?? (isHost
          ? <><Button onClick={again}>{text.again}</Button><Button kind="second" onClick={lobby}>{text.other}</Button></>
          : <p>{text.hostDecides(host?.name ?? '')}</p>)}
      </Message>
    </div>
  );
}

/** For the kinds that do not say how far away: right, or nearly, or nothing */
export const closeness = (kind: string, points: number, known: boolean): string => {
  if (points === 100 && known) return text.exact;
  if (kind === 'country' && points === 60) return text.neighbour;
  return kind === 'word' && points > 0 ? text.almost : '';
};

export function Phone(props: Props) {
  const { view } = props, q = view.question;
  /** The picture belongs to this question only, and what is there for some seconds is gone for the phone as well */
  const now = `${view.n} ${view.phase} ${q?.visible ?? ''}`, [looking, setLooking] = useState('');
  const onLook = q && hasLook(q) ? () => setLooking(now) : undefined;
  // Above the rest, which stays as it is: what was typed, the pin, the part of the map
  return (
    <>
      <Page {...props} onLook={onLook} />
      {q && onLook && looking === now && <Look question={q} left={view.left} onBack={() => setLooking('')} />}
    </>
  );
}

function Page(props: WithLook) {
  const { view, move } = props;
  switch (view.phase) {
    case 'intro': return <LookAtTv title={text.lookNow}><p>{text.introPhone}</p>{view.next && <Button onClick={() => move({ t: 'next' })}>{text.introNext}</Button>}</LookAtTv>;
    case 'ask': return <Ask {...props} />;
    case 'show': return view.step === 2 ? <Result {...props} /> : <LookAtTv title={text.lookNow} />;
    case 'end': return <End {...props} />;
  }
}
