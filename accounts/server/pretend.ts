/** For tests: a pretended Google that signs tokens, and a browser that keeps cookies. tests/e2e/serve.mjs reads it as it is, so there is only what Node can leave out. */
import { createHmac, generateKeyPairSync, sign, type KeyObject } from 'node:crypto';

const part = (o: unknown): string => Buffer.from(JSON.stringify(o)).toString('base64url');

export class PretendedGoogle {
  static readonly client = 'pretended.apps.googleusercontent.com';
  readonly publicKey: KeyObject;
  readonly kid: string;
  private readonly privateKey: KeyObject;
  constructor(kid = 'one') { this.kid = kid; ({ publicKey: this.publicKey, privateKey: this.privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })); }

  /** As at https://www.googleapis.com/oauth2/v3/certs */
  get jwk(): object { return { ...this.publicKey.export({ format: 'jwk' }), kid: this.kid, alg: 'RS256', use: 'sig' }; }
  get certs(): string { return JSON.stringify({ keys: [this.jwk] }); }

  claims(nonce: string, now: number, more: object = {}): object {
    const iat = Math.floor(now / 1000);
    return { iss: 'https://accounts.google.com', aud: PretendedGoogle.client, azp: PretendedGoogle.client, sub: '110169484474386276334', nonce, iat, exp: iat + 3600, ...more };
  }
  token(claims: object, header: object = {}): string {
    const text = `${part({ alg: 'RS256', kid: this.kid, typ: 'JWT', ...header })}.${part(claims)}`;
    return `${text}.${sign('RSA-SHA256', Buffer.from(text), this.privateKey).toString('base64url')}`;
  }
  /** Signed by somebody who only has the public key */
  withSecret(claims: object, secret: string): string {
    const text = `${part({ alg: 'HS256', kid: this.kid, typ: 'JWT' })}.${part(claims)}`;
    return `${text}.${createHmac('sha256', secret).update(text).digest('base64url')}`;
  }
}

export class PretendedBrowser {
  readonly cookies = new Map<string, string>();
  /** What the last answer has set */
  set: string[] = [];
  private readonly address: string;
  private readonly headers: Record<string, string>;
  constructor(address: string, headers: Record<string, string> = {}) { this.address = address; this.headers = headers; }

  async ask(path: string, body?: unknown, headers: Record<string, string> = {}): Promise<{ status: number; body: Record<string, never> & { [name: string]: unknown } }> {
    const cookie = Array.from(this.cookies, ([k, v]) => `${k}=${v}`).join('; '), post = body !== undefined;
    const go = () => fetch(`${this.address}${path}`, {
      method: post ? 'POST' : 'GET', body: post ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
      headers: { ...(cookie ? { cookie } : {}), ...(post ? { origin: this.address, 'content-type': 'application/json' } : {}), ...this.headers, ...headers },
    });
    // A connection from before a restart is only noticed when it is used
    const res = await go().catch(go);
    this.set = res.headers.getSetCookie();
    for (const line of this.set) {
      const [, name, value] = /^([^=]+)=([^;]*)/.exec(line)!;
      if (/Max-Age=0;/.test(line)) this.cookies.delete(name!); else this.cookies.set(name!, value!);
    }
    return { status: res.status, body: await res.json() as never };
  }
  /** Until Google has sent them back: what the address of Google says */
  async start(): Promise<URLSearchParams> { return new URL(String((await this.ask('/account/start', {})).body.to)).searchParams; }
}
