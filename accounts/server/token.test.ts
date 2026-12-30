import { generateKeyPairSync } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { PretendedGoogle } from './pretend';
import { Keys, check, keysFrom } from './token';

const NOW = Date.UTC(2027, 0, 2, 20), google = new PretendedGoogle(), stranger = new PretendedGoogle(), keys = keysFrom(google.certs);
const expected = { client: PretendedGoogle.client, nonce: 'mine', now: NOW };
const says = (token: unknown, more: object = {}) => { const c = check(token, (kid) => keys.get(kid), { ...expected, ...more }); return 'no' in c ? c.no : c.sub; };
const claims = (more: object = {}) => google.claims('mine', NOW, more), seconds = NOW / 1000;

test('a token as Google makes it', () => {
  expect(says(google.token(claims()))).toBe('110169484474386276334');
  expect(says(google.token(claims({ iss: 'accounts.google.com', azp: undefined })))).toBe('110169484474386276334');
});

test('signed by somebody else, or changed afterwards', () => {
  expect(says(stranger.token(claims()))).toBe('signature');
  const [head, , signature] = google.token(claims()).split('.'), body = Buffer.from(JSON.stringify(claims({ sub: '1' }))).toString('base64url');
  expect(says(`${head}.${body}.${signature}`)).toBe('signature');
  expect(says(google.token(claims(), { kid: 'two' }))).toBe('key');
  expect(says(google.token(claims(), { kid: '__proto__' }))).toBe('key');
  expect(says(google.token(claims(), { kid: undefined }))).toBe('key');
});

test('the token does not say how it is checked', () => {
  const [, body] = google.token(claims()).split('.'), none = Buffer.from('{"alg":"none","kid":"one"}').toString('base64url');
  expect(says(`${none}.${body}.`)).toBe('form');
  expect(says(`${none}.${body}.AAAA`)).toBe('algorithm');
  // The public key is known to everybody, so it is no secret to sign with
  const pem = google.publicKey.export({ type: 'spki', format: 'pem' }).toString();
  for (const secret of [pem, pem.trim(), JSON.stringify(google.jwk), String((google.jwk as { n: string }).n)]) expect(says(google.withSecret(claims(), secret))).toBe('algorithm');
  for (const alg of ['RS512', 'PS256', 'rs256', '', null, ['RS256']]) expect(says(google.token(claims(), { alg }))).toBe('algorithm');
  expect(says(google.token(claims(), { crit: ['x'] }))).toBe('algorithm');
});

test('for another site, from somebody else, or for another start', () => {
  for (const aud of ['other.apps.googleusercontent.com', [PretendedGoogle.client], undefined, '']) expect(says(google.token(claims({ aud })))).toBe('audience');
  expect(says(google.token(claims({ azp: 'other' })))).toBe('audience');
  expect(says(google.token(claims({ aud: '' })), { client: '' })).toBe('audience');
  for (const iss of ['https://accounts.google.com.evil.example', 'http://accounts.google.com', undefined]) expect(says(google.token(claims({ iss })))).toBe('issuer');
  for (const nonce of ['theirs', undefined, '', ['mine']]) expect(says(google.token(claims({ nonce })))).toBe('nonce');
  expect(says(google.token(claims({ nonce: '' })), { nonce: '' })).toBe('nonce');
  for (const sub of [undefined, 5, '', 'x'.repeat(256), 'a b', '../../etc']) expect([sub, says(google.token(claims({ sub })))]).toEqual([sub, sub === '../../etc' ? sub : 'person']);
});

test('too old, or from the future, with a minute of tolerance', () => {
  const at = (iat: number, exp: number) => says(google.token(claims({ iat: seconds + iat, exp: seconds + exp })));
  expect([at(-30, -30), at(30, 3600), at(-590, 3000)]).toEqual(Array(3).fill('110169484474386276334'));
  expect([at(-300, -61), at(61, 3600), at(-601, 3000)]).toEqual(Array(3).fill('time'));
  for (const wrong of [{ exp: undefined }, { iat: undefined }, { exp: String(seconds + 100) }, { iat: null }]) expect(says(google.token(claims(wrong)))).toBe('time');
});

test('what is no token at all', () => {
  for (const x of [undefined, null, 5, {}, '', 'a.b', 'a.b.c', 'a.b.c.d', '..', 'x'.repeat(9000), 'bnVsbA.bnVsbA.AAAA', google.token(claims({ more: 'x'.repeat(9000) }))]) expect(says(x)).toBe('form');
});

test('the file with the keys: read again when it is another one, and without a usable one nobody can sign in', () => {
  const folder = mkdtempSync(join(tmpdir(), 'keys-')), file = join(folder, 'certs.json'), all = new Keys(file), two = new PretendedGoogle('two');
  expect(all.usable).toBe(false);
  writeFileSync(file, google.certs);
  expect([all.usable, !!all.of('one'), !!all.of('two')]).toEqual([true, true, false]);
  writeFileSync(file, JSON.stringify({ keys: [google.jwk, two.jwk, null, { kty: 'RSA', kid: 'broken' }] }));
  expect([!!all.of('one'), !!all.of('two'), !!all.of('broken')]).toEqual([true, true, false]);
  for (const broken of ['', '{"keys":', '[]', '{"keys":{}}']) { writeFileSync(file, broken); expect([broken, all.usable]).toEqual([broken, false]); }
  writeFileSync(file, two.certs);
  expect([!!all.of('one'), !!all.of('two')]).toEqual([false, true]);
  rmSync(folder, { recursive: true });
  expect(all.usable).toBe(false);
  expect(new Keys('').usable).toBe(false);
});

test('a key that is too short or for something else is none', () => {
  const short = generateKeyPairSync('rsa', { modulusLength: 1024 }).publicKey.export({ format: 'jwk' }), curve = generateKeyPairSync('ec', { namedCurve: 'P-256' }).publicKey.export({ format: 'jwk' });
  expect(keysFrom(JSON.stringify({ keys: [{ ...short, kid: 'a' }, { ...curve, kid: 'b' }, { ...google.jwk, use: 'enc' }, { ...google.jwk, alg: 'RS512' }, { kty: 'oct', k: 'AAAA', kid: 'c' }] })).size).toBe(0);
});
