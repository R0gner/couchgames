import { useState } from 'preact/hooks';
import { Figure } from '../../../frame/client/figures';
import { ForAll } from '../../../frame/client/hold';
import { Button, Message } from '../../../frame/client/parts';
import { LookAtTv } from '../../../frame/client/phone';
import { TimeLeft } from '../../../frame/client/time';
import { formatPoints, names } from '../../../frame/texts/index';
import type { PhoneProps } from '../../views';
import type { PhoneView } from '../rules';
import { text } from '../texts/index';
import { Write } from './write';

type Props = PhoneProps<PhoneView>;

export const withGap = (question: string): string => question.replace('...', text.gap);
const namesOf = ({ session }: Props, ids: readonly string[]): string[] => session.players.filter((p) => ids.includes(p.id)).map((p) => p.name);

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

/** What was sent, and whom everybody is waiting for */
function Sent(props: Props) {
  const { session, view, you, move } = props, me = session.players.find((p) => p.id === you)!;
  const others = names(namesOf(props, view.waiting.filter((id) => id !== you)));
  const title = (): string => {
    if (view.phase === 'choose') return text.sentChoice;
    return view.given ? text.givenLie : text.sentLie;
  };
  return (
    <div class="phone centered">
      <Message picture={<Figure look={me.look} color={me.color} mood="happy" />} title={title()}>
        <p class={`big-value ${view.mine!.length > 14 ? 'bluff-long' : ''}`}>{view.mine}</p>
        <p>{others ? text.waiting(others) : text.ready}</p>
        <Button kind="second" onClick={() => move({ t: 'edit' })}>{text.change}</Button>
        {view.skip && others && <Skip who={others} onYes={() => move({ t: 'skip' })} />}
      </Message>
    </div>
  );
}

function Ask(props: Props) {
  const { view, move } = props;
  if (view.mine !== null && !view.editing) return <Sent key={view.phase} {...props} />;
  if (view.left === 0) return <LookAtTv title={text.timeOver} />;
  const time = view.left === null ? null : <TimeLeft seconds={view.left} />;
  if (view.phase === 'write') {
    return (
      <div class="phone">
        <Write key={view.n} question={withGap(view.text)} start={view.draft ?? (view.given ? '' : view.mine ?? '')} close={view.close} time={time}
          onSend={(typed) => move({ t: 'lie', text: typed })} onNoIdea={() => move({ t: 'noIdea' })} onDraft={(typed) => { if (view.limit) move({ t: 'draft', text: typed }); }} />
      </div>
    );
  }
  return (
    <div class={`phone bluff-choose ${time ? 'timed' : ''}`}>
      {time}
      <h1>{withGap(view.text)}</h1>
      <div class={`bluff-options ${view.options.length > 4 ? 'many' : ''}`}>
        {view.options.map((o) => <Button key={o.id} kind="second" class={o.text === view.mine ? 'bluff-chosen' : ''} onClick={() => move({ t: 'choose', id: o.id })}>{o.text}</Button>)}
      </div>
    </div>
  );
}

function Result(props: Props) {
  const { session, view, you, move } = props, r = view.result!, me = session.players.find((p) => p.id === you)!;
  const chosen = (): string => {
    if (r.found) return text.found;
    return r.missed ? text.missed : text.fooledBy(namesOf(props, r.fooledBy));
  };
  return (
    <div class="phone centered">
      <Message picture={<Figure look={me.look} color={me.color} mood={r.points ? 'happy' : 'wait'} />} title={formatPoints(r.points)}>
        <p>{chosen()}</p>
        {r.fooled.length > 0 && <p>{text.fooled(namesOf(props, r.fooled))}</p>}
        {!r.found && <p>{text.right} <b class="bluff-word">{r.truth}</b></p>}
        {view.next ? <Button onClick={() => move({ t: 'next' })}>{view.n < view.of ? text.next : text.toEnd}</Button> : <p class="soft">{text.goesOn}</p>}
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

export function Phone(props: Props) {
  const { view, move } = props;
  switch (view.phase) {
    case 'intro': return <LookAtTv title={text.lookNow}><p>{text.introPhone}</p>{props.session.players.length < 3 && <p>{text.better}</p>}{view.next && <ForAll onBegin={() => move({ t: 'next' })}>{text.introNext}</ForAll>}</LookAtTv>;
    case 'write':
    case 'choose': return <Ask {...props} />;
    case 'reveal': return view.result ? <Result {...props} /> : <LookAtTv title={text.lookNow} />;
    case 'end': return <End {...props} />;
  }
}
