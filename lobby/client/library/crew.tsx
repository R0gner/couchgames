/** @jsxImportSource preact */
/** Who plays: everybody with what they have in their hands, for the big screen and the phone of the host. And the phone of somebody who sits out. */
import { useBack } from '../../../frame/client/back';
import { Button } from '../../../frame/client/parts';
import type { Member, Send, State } from './data';
import { moveIn } from './letters';
import { LeaveBar, Person, hostOf, withWhat } from './parts';
import { Sign } from './signs';
import type { Direction } from './steer';
import { text } from './texts/index';

const doesWhat = (p: Member): string => { if (p.rests) return text.pauses; return p.here ? text.plays : text.asleep; };

/** One of them: figure, name, signs, and whether they play. For both kinds of screens. */
export const Card = ({ of, on, onPick }: { of: Member; on?: boolean; onPick(): void }) => (
  <button type="button" tabIndex={-1} class={`lb-card ${of.rests ? 'resting' : ''} ${on ? 'on' : ''}`} data-person={of.id} onClick={onPick}>
    <span class="lb-card-top"><Person of={of} /><i>{withWhat(of).map((w) => <Sign key={w} id={w} />)}</i></span>
    <b>{of.name}</b>
    <span class="lb-card-does">{of.rests && <Sign id="cup" />}{doesWhat(of)}</span>
  </button>
);

/** So many of them are beside each other on the big screen: up to four, or two rows that are about the same */
export const beside = (people: number): number => (people === 5 || people === 6 ? 3 : 4);
/** Through the cards and to the button below them, which is the last one. on: how many come before it. */
export function moveOn(people: number, on: number, to: Direction, held: boolean): number {
  const n = beside(people), rows = [...Array.from({ length: Math.ceil(people / n) }, (_, i) => Math.min(n, people - i * n)), 1], last = rows.length - 1;
  const { row, column } = moveIn(rows, on >= people ? { row: last, column: 0 } : { row: Math.floor(on / n), column: on % n }, to, held);
  return row === last ? people : row * n + column;
}

// ---- on the phone

export type CrewAt = { at: 'who' } | { at: 'person'; person: string } | { at: 'remove'; person: string };
interface CrewProps { state: State; you: string; at: CrewAt; go(to: CrewAt): void; onShelf(): void; send: Send }

export function CrewPhone({ state, you, at, go, onShelf, send }: CrewProps) {
  const p = at.at === 'who' ? undefined : state.company.people.find((x) => x.id === at.person), toAll = (): void => go({ at: 'who' });
  if (!p || at.at === 'who') return (
    <div class="phone lb-whom">
      <h1>{text.whoPlays}</h1>
      <div class="lb-cards">{state.company.people.map((x) => <Card key={x.id} of={x} onPick={() => go({ at: 'person', person: x.id })} />)}</div>
      <Button kind="quiet" onClick={onShelf}>{text.back}</Button>
    </div>
  );
  const page = (title: string, words: string, buttons: preact.ComponentChildren) => (
    <div class={`phone centered ${p.rests ? 'lb-resting' : ''}`}>
      <div class="message"><div class="message-picture"><Person of={p} /></div><div class="message-words"><h1>{title}</h1>{words && <p>{words}</p>}{buttons}</div></div>
    </div>
  );
  if (at.at === 'remove') return page(text.removeAsk(p.name), text.removeMeans, <>
    <Button onClick={() => go({ at: 'person', person: p.id })}>{text.no}</Button>
    <Button kind="second" onClick={() => { toAll(); send({ t: 'free', person: p.id }); }}>{text.yesRemove}</Button>
  </>);
  const me = p.id === you, rest = <Button kind={p.rests ? 'main' : 'second'} onClick={() => { toAll(); send({ t: 'resting', person: p.id, on: !p.rests }); }}>{restWords(p, me)}</Button>;
  if (me) return page(p.name, '', <>{rest}<Button kind="second" onClick={() => send({ t: 'myself' })}>{text.aboutMe}</Button><Button kind="quiet" onClick={toAll}>{text.back}</Button></>);
  return page(titleOf(p), '', <>
    {mayChoose(p) && <Button kind="second" onClick={() => { onShelf(); send({ t: 'host', person: p.id }); }}>{text.letChoose(p.name)}</Button>}
    {rest}
    <Button kind="second" onClick={() => go({ at: 'remove', person: p.id })}>{text.remove}</Button>
    <Button kind="quiet" onClick={toAll}>{text.back}</Button>
  </>);
}

/** What a button does that lets somebody sit out or come back */
export const restWords = (p: Member, self: boolean): string => { if (self) return p.rests ? text.comeBack : text.rest; return p.rests ? text.playsAgain(p.name) : text.letRest(p.name); };
export const titleOf = (p: Member): string => { if (p.rests) return text.isResting(p.name); return p.here ? p.name : text.isAway(p.name); };
/** The choosing is handed only to somebody who would do it now */
export const mayChoose = (p: Member): boolean => p.here && !p.rests;

/** Instead of the games: they sit out, and come back with one tap */
export function RestPhone({ state, me, send }: { state: State; me: Member; send: Send }) {
  const host = hostOf(state), leave = (): void => send({ t: 'leave', person: me.id });
  useBack(true, leave);
  return (
    <div class="phone centered lb-resting lb-barred">
      <LeaveBar code={state.code} onLeave={leave} />
      <div class="message"><div class="message-picture"><Person of={me} /></div><div class="message-words">
        <h1>{text.youRest}</h1><p>{host && host !== me ? text.youRestMeans(host.name) : text.allRest}</p>
        <Button onClick={() => send({ t: 'rest', person: me.id, on: false })}>{text.comeBack}</Button>
        <Button kind="quiet" onClick={() => send({ t: 'myself' })}>{text.myselfShort}</Button>
      </div></div>
    </div>
  );
}
