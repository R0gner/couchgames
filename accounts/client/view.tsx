/**
 * What can be seen of the account: the small way in, the view behind it, and what is said about the data. It belongs to Couchgames and not to
 * a game: who somebody is, and the way out. What the games remember is theirs, so nothing here speaks of a single one.
 */
import { useEffect, useState } from 'preact/hooks';
import { useBack } from '../../frame/client/back';
import { useButtons } from '../../frame/client/buttons';
import { Choose } from '../../frame/client/choose';
import { Figure, type FigureId } from '../../frame/client/figures';
import { NameForm } from '../../frame/client/join';
import { iAm, useMyself } from '../../frame/client/myself';
import { Button, Cushion, Message } from '../../frame/client/parts';
import type { Who } from '../../frame/who';
import type { Me } from '../protocol';
import { text } from '../texts/index';
import { account } from './browser';
import google from './google.png';
import { leave, type Said } from './way';
import './account.css';

/** Nothing of it is shown where nobody could sign in. Whoever is signed in can always sign out. */
export const isShown = (me: Me): boolean => me.offer || me.in;

interface EntryProps { me: Me; onOpen(): void }
/** Whoever is signed in sees themselves there */
export function AccountEntry({ me, onOpen }: EntryProps) {
  const { name, look } = useMyself();
  return <button type="button" class="account-entry" onClick={onOpen}>{me.in && look && <Figure look={look} color={0} mood="happy" />}<span>{me.in ? name || text.mine : text.signIn}</span></button>;
}
/** On the start page also the way to what is said about the data, as Google wants it there */
export const AccountStart = (props: EntryProps) => <><AccountEntry {...props} /><a class="account-entry" href="/privacy.html">{text.privacy}</a></>;
/** One of the buttons about oneself on the phone */
export const AccountButton = ({ me, onOpen }: EntryProps) => <Button kind="second" onClick={onOpen}>{accountWords(me)}</Button>;

/** The same for the lists on a big screen, which only take words */
export const accountWords = (me: Me): string => (me.in ? text.mine : text.signIn);

/** Whether this controller counts here. At a screen others have one in their hands as well. */
type Hands = (pad: number) => boolean;

/** One thing after the other, nothing to scroll */
export function DataPages({ contact, onBack, back, may }: { contact: string; onBack(): void; /** What the way out is called */ back: string; may?: Hands }) {
  const pages = text.data(contact), [at, turn] = useState(0), { title, lines } = pages[at]!, last = at === pages.length - 1;
  const before = (): void => { if (at) turn(at - 1); else onBack(); };
  useBack(true, before);
  useButtons('.account', before, may);
  return (
    <div class="phone account account-data">
      <div><small>{text.page(at + 1, pages.length)}</small><h1>{title}</h1>{lines.filter(Boolean).map((line) => <p key={line}>{line}</p>)}</div>
      <div class="pair">
        <Button kind="second" onClick={before}>{at ? text.back : back}</Button>
        <Button onClick={() => (last ? onBack() : turn(at + 1))}>{last ? text.done : text.goOn}</Button>
      </div>
    </div>
  );
}

type At = 'account' | 'name' | 'figure' | 'data' | 'sure' | 'removed';
interface PageProps {
  me: Me;
  /** They have just come back from Google */
  said: Said | null;
  /** If they sit in a round: their colour there, and the figures of the others */
  color?: number;
  taken?: readonly FigureId[];
  /** They are called something else from now on, or look different: the round they sit in should know it as well */
  onChange(who: Partial<Who>): void;
  /** They go to Google now */
  onSignIn?(): void;
  may?: Hands;
  onBack(): void;
}
export function AccountPage({ me, said, color = 0, taken = [], onChange, onSignIn, may, onBack }: PageProps) {
  const who = useMyself(), nameless = !who.name;
  // An account without anybody in it: first who they are
  const [at, go] = useState<At>(said === 'in' && me.in && nameless ? 'name' : 'account'), [busy, setBusy] = useState(false), [note, setNote] = useState(said && said !== 'in' ? text[said] : '');
  const back = (): void => { if (at === 'account' || at === 'removed') onBack(); else go('account'); };
  useBack(at !== 'data', back);
  useButtons(at === 'data' ? null : '.account', back, may);
  useEffect(() => {
    // Back from Google with the back gesture: the page may be the same one as before
    const again = (): void => setBusy(false);
    window.addEventListener('pageshow', again);
    return () => window.removeEventListener('pageshow', again);
  }, []);
  const tries = (does: () => Promise<void>): void => {
    setBusy(true);
    setNote('');
    does().catch(() => { setBusy(false); setNote(text.notNow); });
  };
  const signIn = (): void => tries(async () => { const to = await account.start(); onSignIn?.(); leave(); location.assign(to); });
  const signOut = (): void => tries(async () => { await account.signOut(); setBusy(false); onBack(); });
  const remove = (): void => tries(async () => { await account.remove(); setBusy(false); go('removed'); });
  const wrong = note && <p class="account-note" role="status">{note}</p>;

  const change = (more: Partial<Who>): void => { iAm(more); onChange(more); };

  if (at === 'name') return <div class="account"><NameForm go={nameless ? text.goOn : text.save} onName={(name) => { change({ name }); go(who.look ? 'account' : 'figure'); }}><Button kind="quiet" onClick={() => go('account')}>{nameless ? text.later : text.back}</Button></NameForm></div>;
  if (at === 'figure') return <div class="account"><Choose mine={who.look} color={color} taken={taken} onChoose={(look) => { change({ look }); go('account'); }} /></div>;
  if (at === 'data') return <DataPages contact={me.contact} back={text.back} may={may} onBack={() => go('account')} />;
  if (at === 'removed') return <div class="phone centered account"><Message title={text.removed}><p>{text.removedMeans}</p><Button onClick={onBack}>{text.goOn}</Button></Message></div>;
  if (at === 'sure') return (
    <div class="phone centered account"><Message title={text.sure}>
      <p>{text.sureMeans}</p>{wrong}
      {/* The first one has the focus: whoever presses twice has not deleted anything */}
      <Button onClick={() => { setNote(''); go('account'); }}>{text.no}</Button><Button kind="second" disabled={busy} onClick={remove}>{text.yesRemove}</Button>
    </Message></div>
  );
  if (me.in) return (
    <div class="phone centered account"><Message picture={who.look ? <Figure look={who.look} color={color} mood="happy" /> : <Cushion color={color} mood="happy" />} title={who.name || text.youAreIn}>
      {wrong || (who.name && <p>{text.youAreIn}</p>)}
      <Button onClick={onBack}>{said === 'in' ? text.goOn : text.done}</Button>
      <div class="account-ways">
        <Button kind="second" onClick={() => go('name')}>{text.changeName}</Button><Button kind="second" onClick={() => go('figure')}>{text.changeLook}</Button>
        <Button kind="second" disabled={busy} onClick={signOut}>{text.signOut}</Button><Button kind="second" disabled={busy} onClick={() => { setNote(''); go('sure'); }}>{text.remove}</Button>
        <Button kind="quiet" onClick={() => go('data')}>{text.aboutData}</Button>
      </div>
    </Message></div>
  );
  return (
    <div class="phone centered account"><Message title={text.title}>
      {wrong || <p>{text.why}</p>}
      {/* Colours, letters and the G as Google wants them: https://developers.google.com/identity/branding-guidelines */}
      <button type="button" class="google" disabled={busy || !me.offer} onClick={signIn}><img src={google} alt="" /><span>{text.google}</span></button>
      <p>{text.nobodyNeedsIt}</p>
      <div class="pair"><Button kind="second" onClick={onBack}>{text.back}</Button><Button kind="second" onClick={() => go('data')}>{text.aboutData}</Button></div>
    </Message></div>
  );
}
