/** The account of this browser, with everything around it that is real */
import { useEffect, useState } from 'preact/hooks';
import { known, replace } from '../../frame/client/known';
import { accountSays, myself, onMyself, useMyself } from '../../frame/client/myself';
import { forget, load, save } from '../../frame/client/store';
import type { Me } from '../protocol';
import { Account, type World } from './account';

const PATIENCE_MS = 15_000;
/** More does not go along with a page that is being left */
const MOST_LAST = 60_000;

const ask: World['ask'] = async <T>(path: string, body?: object, last?: boolean): Promise<T> => {
  const gives = new AbortController(), timer = setTimeout(() => gives.abort(), PATIENCE_MS), text = body && JSON.stringify(body);
  try {
    const res = await fetch(`/account/${path}`, {
      cache: 'no-store', credentials: 'same-origin', signal: gives.signal, keepalive: !!last && (text ?? '').length < MOST_LAST,
      ...(text ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: text } : {}),
    });
    if (!res.ok) throw new Error(String(res.status));
    return await res.json() as T;
  } finally { clearTimeout(timer); }
};
const UNSAID = 'unsaid';
const unsaid = (is?: boolean): boolean => {
  if (is === undefined) return load<boolean>(UNSAID) === true;
  if (is) save(UNSAID, true); else if (load<boolean>(UNSAID)) forget(UNSAID);
  return is;
};
export const account = new Account({ ask, known, replace, who: myself, become: accountSays, unsaid, now: Date.now });
onMyself((here) => { if (here) account.changedWho(); });

/** Nobody waits longer than this for an answer */
const WAITS_MS = 2000;
/** Whoever is signed in, and has a name, is not asked what they are called. null: not known yet. */
export function useNamed(me: Me): string | null {
  const { name } = useMyself(), [late, setLate] = useState(false);
  // Once they are asked it stays like that: an answer that comes later must not send off what somebody is just typing
  useEffect(() => { const timer = window.setTimeout(() => setLate(account.asks), WAITS_MS); return () => window.clearTimeout(timer); }, []);
  if (late) return '';
  if (me.in) return name;
  return account.asks ? null : '';
}

/** For as long as the page of the lobby is open */
export function useAccount(): Me {
  const [me, setMe] = useState(account.me);
  useEffect(() => {
    const off = account.listen(() => setMe(account.me));
    // Only comes from other pages: the game in its frame, or a second window
    const stored = (e: StorageEvent): void => { if (e.key === 'couch.known') account.changed(); };
    const seen = (): void => { if (document.visibilityState === 'hidden') account.leaves(); else account.woke(); };
    const online = (): void => account.woke();
    window.addEventListener('storage', stored);
    document.addEventListener('visibilitychange', seen);
    window.addEventListener('pageshow', seen);
    window.addEventListener('online', online);
    void account.look();
    return () => {
      off();
      window.removeEventListener('storage', stored);
      document.removeEventListener('visibilitychange', seen);
      window.removeEventListener('pageshow', seen);
      window.removeEventListener('online', online);
    };
  }, []);
  return me;
}
