/**
 * The ID token that a browser brings back from Google (https://developers.google.com/identity/openid-connect/openid-connect#validatinganidtoken).
 * It has come through the browser, so nothing in it counts before the signature was checked, and anything unexpected is a no.
 */
import { createPublicKey, verify, type KeyObject } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';

const MOST_TOKEN = 8000, MOST_KEYS = 100_000;
const PART = /^[\w-]+$/;
const ISSUERS = ['https://accounts.google.com', 'accounts.google.com'];
/** Seconds. Clocks differ a little. */
const TOLERANCE = 60;
/** Seconds. It comes here right after it was made. */
const OLDEST = 600;

export type KeyOf = (kid: string) => KeyObject | undefined;

/** Google's public keys, from a file that something outside renews. It is read again as soon as it is another one. */
export class Keys {
  private keys: ReadonlyMap<string, KeyObject> = new Map();
  private read = '';
  constructor(private readonly file: string) {}

  readonly of: KeyOf = (kid) => this.all().get(kid);
  get usable(): boolean { return this.all().size > 0; }

  private all(): ReadonlyMap<string, KeyObject> {
    if (!this.file) return this.keys;
    try {
      const { mtimeMs, size, ino } = statSync(this.file), now = `${mtimeMs} ${size} ${ino}`;
      if (now === this.read) return this.keys;
      this.read = now;
      if (size > MOST_KEYS) throw new Error();
      this.keys = keysFrom(readFileSync(this.file, 'utf8'));
    } catch { this.keys = new Map(); }
    return this.keys;
  }
}
/** Only what can check RS256. A key that is not one does not take the others with it. */
export function keysFrom(text: string): Map<string, KeyObject> {
  const { keys } = JSON.parse(text) as { keys?: unknown }, all = new Map<string, KeyObject>();
  if (!Array.isArray(keys)) return all;
  for (const jwk of keys as (Record<string, unknown> | null)[]) {
    if (!jwk || jwk.kty !== 'RSA' || typeof jwk.kid !== 'string' || (jwk.alg ?? 'RS256') !== 'RS256' || (jwk.use ?? 'sig') !== 'sig') continue;
    try {
      const key = createPublicKey({ key: { kty: 'RSA', n: jwk.n as string, e: jwk.e as string }, format: 'jwk' });
      if ((key.asymmetricKeyDetails?.modulusLength ?? 0) >= 2048) all.set(jwk.kid, key);
    } catch { /* not a key */ }
  }
  return all;
}

function objectIn(part: string): Record<string, unknown> {
  const o: unknown = JSON.parse(Buffer.from(part, 'base64url').toString('utf8'));
  if (!o || typeof o !== 'object' || Array.isArray(o)) throw new Error();
  return o as Record<string, unknown>;
}

export interface Expected { client: string; nonce: string; /** In milliseconds */ now: number }
/** no: why it does not count, one word without anything of what was in it */
export type Checked = { sub: string; nonce: string; /** From then on it would be refused anyway, in milliseconds */ until: number } | { no: 'form' | 'algorithm' | 'key' | 'signature' | 'issuer' | 'audience' | 'time' | 'nonce' | 'person' };

export function check(token: unknown, keyOf: KeyOf, expected: Expected): Checked {
  if (typeof token !== 'string' || token.length > MOST_TOKEN) return { no: 'form' };
  const parts = token.split('.');
  if (parts.length !== 3 || !parts.every((p) => PART.test(p))) return { no: 'form' };
  const [head, body, signature] = parts as [string, string, string];
  try {
    const header = objectIn(head);
    // Never what the header asks for: with "none" or HS256 and the public key anybody could write a token
    if (header.alg !== 'RS256' || 'crit' in header) return { no: 'algorithm' };
    const key = typeof header.kid === 'string' ? keyOf(header.kid) : undefined;
    if (!key) return { no: 'key' };
    if (!verify('RSA-SHA256', Buffer.from(`${head}.${body}`), key, Buffer.from(signature, 'base64url'))) return { no: 'signature' };
    const { iss, aud, azp, iat, exp, nonce, sub } = objectIn(body), now = expected.now / 1000;
    if (!ISSUERS.includes(iss as string)) return { no: 'issuer' };
    if (!expected.client || aud !== expected.client || (azp !== undefined && azp !== expected.client)) return { no: 'audience' };
    if (typeof iat !== 'number' || typeof exp !== 'number' || !(iat <= now + TOLERANCE && iat >= now - OLDEST && exp > now - TOLERANCE)) return { no: 'time' };
    if (!expected.nonce || nonce !== expected.nonce) return { no: 'nonce' };
    if (typeof sub !== 'string' || !/^[\x21-\x7e]{1,255}$/.test(sub)) return { no: 'person' };
    return { sub, nonce, until: (Math.min(exp, iat + OLDEST) + TOLERANCE) * 1000 };
  } catch { return { no: 'form' }; }
}
