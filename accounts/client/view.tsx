/** What can be seen of the account: the small way in, the view behind it, and what is said about the data */
import { useEffect, useState } from 'preact/hooks';
import { useBack } from '../../frame/client/back';
import { Button, Message } from '../../frame/client/parts';
import type { Me } from '../protocol';
import { text } from '../texts/index';
import { account } from './browser';
import google from './google.png';
import { leave, type Said } from './way';
import './account.css';

/** Nothing of it is shown where nobody could sign in. Whoever is signed in can always sign out. */
export const isShown = (me: Me): boolean => me.offer || me.in;

interface EntryProps { me: Me; onOpen(): void }
export const AccountEntry = ({ me, onOpen }: EntryProps) => <button type="button" class="account-entry" onClick={onOpen}>{me.in ? text.signedIn : text.signIn}</button>;
/** On the start page also the way to what is said about the data, as Google wants it there */
export const AccountStart = (props: EntryProps) => <><AccountEntry {...props} /><a class="account-entry" href="/privacy.html">{text.privacy}</a></>;
/** One of the buttons about oneself on the phone */
export const AccountButton = ({ me, onOpen }: EntryProps) => <Button kind="second" onClick={onOpen}>{me.in ? text.signedIn : text.signIn}</Button>;

/** One thing after the other, nothing to scroll */
export function DataPages({ contact, onBack, back }: { contact: string; onBack(): void; /** What the way out is called */ back: string }) {
  const pages = text.data(contact), [at, turn] = useState(0), { title, lines } = pages[at]!, last = at === pages.length - 1;
  const before = (): void => { if (at) turn(at - 1); else onBack(); };
  useBack(true, before);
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

type At = 'account' | 'data' | 'sure' | 'removed';
/** said: they have just come back from Google */
export function AccountPage({ me, said, onBack }: { me: Me; said: Said | null; onBack(): void }) {
  const [at, go] = useState<At>('account'), [busy, setBusy] = useState(false), [note, setNote] = useState(said && said !== 'in' ? text[said] : '');
  useBack(at !== 'data', () => { if (at === 'sure') go('account'); else onBack(); });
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
  const signIn = (): void => tries(async () => { const to = await account.start(); leave(); location.assign(to); });
  const signOut = (): void => tries(async () => { await account.signOut(); setBusy(false); onBack(); });
  const remove = (): void => tries(async () => { await account.remove(); setBusy(false); go('removed'); });
  const wrong = note && <p class="account-note" role="status">{note}</p>;

  if (at === 'data') return <DataPages contact={me.contact} back={text.back} onBack={() => go('account')} />;
  if (at === 'removed') return <div class="phone centered account"><Message title={text.removed}><p>{text.removedMeans}</p><Button onClick={onBack}>{text.goOn}</Button></Message></div>;
  if (at === 'sure') return (
    <div class="phone centered account"><Message title={text.sure}>
      <p>{text.sureMeans}</p>{wrong}
      <Button disabled={busy} onClick={remove}>{text.yesRemove}</Button><Button kind="second" onClick={() => { setNote(''); go('account'); }}>{text.no}</Button>
    </Message></div>
  );
  if (me.in) return (
    <div class="phone centered account"><Message title={text.youAreIn}>
      <p>{me.count > 0 && <b>{text.remembered(me.count)} </b>}{text.newOnesFirst}</p>{wrong}
      <Button onClick={onBack}>{text.goOn}</Button>
      <div class="pair"><Button kind="second" disabled={busy} onClick={signOut}>{text.signOut}</Button><Button kind="second" disabled={busy} onClick={() => { setNote(''); go('sure'); }}>{text.remove}</Button></div>
      <Button kind="quiet" onClick={() => go('data')}>{text.aboutData}</Button>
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
