/**
 * What the server of the accounts answers. It has no network, so signing in is a redirect of the whole page to Google, which sends
 * it back with a token that Google has signed: docs/accounts.md. Nothing of what is in a message or a file gets into the log.
 */
import { randomBytes } from 'node:crypto';
import type { IncomingMessage, RequestListener, ServerResponse } from 'node:http';
import { NOT_SAID, whoFrom } from '../../frame/who';
import { household, limited } from '../../sdk/net/limits';
import { daysOf, listFrom, markOf, today } from '../list';
import { SAYS_LIST, SAYS_SMALL, type Both, type Bring, type Done, type In, type Me, type Start } from '../protocol';
import { Allowance } from './allowance';
import { SESSION_DAYS, Store, StoreError, sha } from './store';
import { Keys, check } from './token';

export const GOOGLE = 'https://accounts.google.com/o/oauth2/v2/auth';
/** The page that Google sends people back to. It is with the other pages, not here. */
export const BACK = '/signin.html';
/**
 * __Host- and not __Secure- with Path=/account: other subdomains belong to other games. They count as the same site, and could set a
 * __Secure- cookie for all of maxkroner.de, so that somebody would be signed in to an account that is not theirs. Nobody but this very
 * address can set a __Host- one. For that it goes along with everything that is asked here, not only with /account.
 */
const SESSION = '__Host-couch', STARTED = '__Host-couch-start';
const START_SECONDS = 1800, DAY_SECONDS = 86_400;
/** So many messages from one address may be on their way at once. Otherwise one that sends them slowly takes every connection there is (main.ts). */
const MOST_COMING = 20;

export interface Options {
  folder: string;
  build: string;
  /** Google's id for this site. Empty: nobody can sign in, whoever is stays so. */
  client: string;
  /** File with Google's public keys */
  keys: string;
  /** Who is responsible for the site. Without it there is no page about the data, so nobody can sign in. */
  contact: string;
  /** Allowed page origins. Empty: only the address that was asked itself. */
  origins: readonly string[];
  /** Only for tests: a pretended Google */
  google?: string;
  most?: number;
  now?: () => number;
  log?: (text: string) => void;
}

class No extends Error { constructor(readonly status: number, readonly why: string) { super(why); } }

const cookie = (name: string, value: string, seconds: number): string => `${name}=${value}; Path=/; Max-Age=${seconds}; Secure; HttpOnly; SameSite=Lax`;
/**
 * Only spaces and tabs around a name are nothing. trim() would also take away a no-break space, and a browser lets every other subdomain set
 * a cookie with one in front of __Host-couch: to it that is another name, without the rules of __Host-.
 */
const bare = (text: string): string => text.replace(/^[ \t]+|[ \t]+$/g, '');
function cookieOf(req: IncomingMessage, name: string): string {
  for (const part of (req.headers.cookie ?? '').split(';')) {
    const at = part.indexOf('=');
    if (bare(part.slice(0, at)) === name) return bare(part.slice(at + 1));
  }
  return '';
}

/** What it says, as JSON, and not more than this */
function said(req: IncomingMessage, most: number): Promise<Record<string, unknown>> {
  return new Promise((done, failed) => {
    if (!/^application\/json\b/i.test(req.headers['content-type'] ?? '')) { failed(new No(415, 'type')); return; }
    if (Number(req.headers['content-length']) > most) { failed(new No(413, 'large')); return; }
    const parts: Buffer[] = [];
    let size = 0;
    req.on('data', (part: Buffer) => {
      size += part.length;
      if (size > most) { req.pause(); failed(new No(413, 'large')); return; }
      parts.push(part);
    });
    // Whoever has gone away in the middle of it is nothing for the log
    req.on('error', () => failed(new No(400, 'gone')));
    req.on('end', () => {
      try {
        const all: unknown = JSON.parse(Buffer.concat(parts).toString('utf8'));
        if (!all || typeof all !== 'object' || Array.isArray(all)) throw new Error();
        done(all as Record<string, unknown>);
      } catch { failed(new No(400, 'form')); }
    });
  });
}

type Answer = Me | Start | Both | Done;
interface Asked { req: IncomingMessage; res: ServerResponse; body: Record<string, unknown>; origin: string; day: number; session: string }

export function accounts({ folder, build, client, keys: keyFile, contact, origins, google = GOOGLE, most = 2000, now = Date.now, log = console.log }: Options): { listener: RequestListener; store: Store; tidy(): Promise<void>; readonly offer: boolean } {
  const store = new Store(folder, most), keys = new Keys(keyFile), began = now();
  /** What was used once already, until it would be too old anyway */
  const used = new Map<string, number>();
  /** Everybody behind one router together: a party with eight phones says about 20 things in a minute */
  const all = new Allowance(300, 2), signing = new Allowance(30, 0.05);
  const coming = new Map<string, number>();
  const offers = (): boolean => !!client && !!contact && keys.usable;

  const clear = (res: ServerResponse, name: string): void => { res.appendHeader('set-cookie', cookie(name, '', 0)); };
  const stay = (res: ServerResponse, session: string): void => { res.appendHeader('set-cookie', cookie(SESSION, session, SESSION_DAYS * DAY_SECONDS)); };

  const me = ({ res, session, day }: Asked): Me => {
    const account = session ? store.accountOf(session, day) : null;
    if (session && !account) clear(res, SESSION);
    return { offer: offers(), in: !!account, who: account?.who ?? NOT_SAID, contact };
  };

  const start = ({ res, origin }: Asked): Start => {
    if (!offers()) throw new No(503, 'closed');
    // Only this browser has the secret. What Google gets and sends back is made from it, so nothing has to be remembered here.
    const secret = randomBytes(32).toString('base64url'), to = new URL(google);
    res.appendHeader('set-cookie', cookie(STARTED, secret, START_SECONDS));
    const ask = { client_id: client, response_type: 'id_token', scope: 'openid', redirect_uri: `${origin}${BACK}`, nonce: sha(`nonce ${secret}`), state: sha(`state ${secret}`), prompt: 'select_account' };
    for (const [name, value] of Object.entries(ask)) to.searchParams.set(name, value);
    return { to: to.href };
  };

  const comeIn = ({ req, res, body, session, day }: Asked): Both => {
    const secret = cookieOf(req, STARTED), { token, state } = body as Partial<In>;
    // One try for each start, whatever comes of it
    clear(res, STARTED);
    if (!offers()) throw new No(503, 'closed');
    if (!secret || state !== sha(`state ${secret}`)) { log('Signing in refused: state'); throw new No(400, 'refused'); }
    const found = check(token, keys.of, { client, nonce: sha(`nonce ${secret}`), now: now() });
    if ('no' in found || used.has(found.nonce)) { log(`Signing in refused: ${'no' in found ? found.no : 'used'}`); throw new No(400, 'refused'); }
    used.set(found.nonce, found.until);
    const next = store.signIn(found.sub, day);
    // Somebody else was signed in here before
    if (session) { try { store.signOut(session, day); } catch { /* theirs cannot be read, ours can */ } }
    stay(res, next);
    return { in: true, who: store.accountOf(next, day)!.who };
  };

  const list = ({ res, body, session, day }: Asked): Both => {
    const { mark, days, who } = body as Partial<Bring>, more = listFrom(days ?? {}, day);
    if (typeof mark !== 'string' || !more) throw new No(400, 'form');
    const both = store.bring(session, more, day, whoFrom(who));
    if (!both) { if (session) clear(res, SESSION); return { in: false, who: NOT_SAID }; }
    if (both.renew) stay(res, session);
    return { in: true, who: both.who, ...(mark === markOf(both.list) ? {} : { days: daysOf(both.list) }) };
  };

  const out = ({ res, session, day }: Asked): Done => {
    clear(res, SESSION);
    try { store.signOut(session, day); } catch (e) { if (!(e instanceof StoreError)) throw e; /* here they are signed out, whatever is with the file */ }
    return { in: false };
  };
  const remove = ({ res, session, day }: Asked): Done => { store.remove(session, day); clear(res, SESSION); return { in: false }; };

  const ways = new Map<string, { does(asked: Asked): Answer; most?: number; signs?: boolean }>(Object.entries({
    'GET /account/me': { does: me },
    'POST /account/start': { does: start, signs: true },
    'POST /account/in': { does: comeIn, signs: true },
    'POST /account/list': { does: list, most: SAYS_LIST },
    'POST /account/out': { does: out },
    'POST /account/delete': { does: remove },
  }));

  async function heard(req: IncomingMessage, address: string, most: number): Promise<Record<string, unknown>> {
    if (address && (coming.get(address) ?? 0) >= MOST_COMING) throw new No(429, 'often');
    coming.set(address, (coming.get(address) ?? 0) + 1);
    try { return await said(req, most); } finally {
      const left = coming.get(address)! - 1;
      if (left) coming.set(address, left); else coming.delete(address);
    }
  }

  async function answer(req: IncomingMessage, res: ServerResponse): Promise<object> {
    const name = `${req.method} ${req.url}`;
    if (name === 'GET /healthz') return { ok: true, build, playing: 0, accounts: store.size, keys: keys.usable, offer: offers(), uptime: Math.round((now() - began) / 1000) };
    const way = ways.get(name);
    if (!way) throw new No(404, 'nothing');
    const at = now(), address = limited(household(String(req.headers['x-forwarded-for'] ?? req.socket.remoteAddress).split(',')[0]!.trim()));
    if (address && !(all.take(address, at) && (!way.signs || signing.take(address, at)))) throw new No(429, 'often');
    const origin = req.headers.origin ?? '';
    // Pages of other subdomains count as the same site, so the cookie comes along with what they ask. Only this says who asks.
    if (req.method === 'POST' && !(origins.length ? origins.includes(origin) : /^https?:\/\/[^/]+$/.test(origin) && origin.replace(/^https?:\/\//, '') === req.headers.host)) throw new No(403, 'origin');
    const body = req.method === 'POST' ? await heard(req, address, way.most ?? SAYS_SMALL) : {};
    return way.does({ req, res, body, origin, day: today(at), session: cookieOf(req, SESSION) });
  }

  const listener: RequestListener = (req, res) => {
    const send = (status: number, what: object): void => {
      if (res.headersSent || res.destroyed) return;
      // Whatever is still coming is not read
      if (status !== 200 && !req.complete) { res.setHeader('connection', 'close'); res.on('finish', () => req.destroy()); }
      res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }).end(JSON.stringify(what));
    };
    answer(req, res).then((what) => send(200, what), (e: unknown) => {
      switch (true) {
        case e instanceof No: send(e.status, { error: e.why }); return;
        case e instanceof StoreError: log(`An account cannot be used: ${e.why}`); send(503, { error: e.why }); return;
        default: log(`A request has failed (${(e as NodeJS.ErrnoException).code ?? 'unknown'})`); send(500, { error: 'failed' });
      }
    });
  };

  async function tidy(): Promise<void> {
    const at = now();
    for (const [nonce, until] of used) if (until < at) used.delete(nonce);
    all.tidy(at);
    signing.tidy(at);
    const { gone, broken } = await store.tidy(today(at));
    if (gone) log(`${gone} accounts were not used for two years and are deleted`);
    if (broken) log(`${broken} accounts cannot be read, their files stay as they are`);
  }
  return { listener, store, tidy, get offer() { return offers(); } };
}
