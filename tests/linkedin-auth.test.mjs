import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import { configuration, seal, unseal, validateIdToken, createLinkedInHandler } from '../lib/linkedin-auth.mjs';

const env = { LINKEDIN_CLIENT_ID: 'client', LINKEDIN_CLIENT_SECRET: 'secret',
  LINKEDIN_SESSION_SECRET: 'x'.repeat(32), LINKEDIN_REDIRECT_URI: 'https://example.com/api/linkedin-auth',
  LINKEDIN_OWNER_SUB: 'owner' };
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'test', alg: 'RS256', use: 'sig' };
const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
function token(nonce, changes = {}) {
  const now = Math.floor(Date.now() / 1000);
  const body = { iss: 'https://www.linkedin.com', aud: 'client', sub: 'owner', name: 'Rudraksh',
    iat: now, exp: now + 600, nonce, ...changes };
  const input = encode({ alg: 'RS256', kid: 'test' }) + '.' + encode(body);
  return input + '.' + sign('RSA-SHA256', Buffer.from(input), privateKey).toString('base64url');
}
function response() {
  return { headers: {}, code: 200, setHeader(k,v) { this.headers[k] = v; },
    status(n) { this.code = n; return this; }, json(data) { this.data = data; return this; },
    end() { return this; } };
}
test('encrypted cookies reject tampering, expiry and wrong purpose', () => {
  const { key } = configuration(env);
  const value = seal({ sub: 'owner', exp: 1000 }, key, 'session');
  assert.equal(unseal(value, key, 'session', 999).sub, 'owner');
  assert.equal(unseal(value, key, 'session', 1000), null);
  assert.equal(unseal(value, key, 'state', 999), null);
  assert.equal(unseal(value.slice(0, -4) + 'xxxx', key, 'session', 999), null);
});
test('ID token validates signature and claims', () => {
  assert.equal(validateIdToken(token('nonce'), [jwk], { clientId: 'client', nonce: 'nonce' }).sub, 'owner');
  for (const change of [{ aud: 'other' }, { iss: 'https://evil.example' }, { exp: 1 }, { nonce: 'wrong' }])
    assert.throws(() => validateIdToken(token('nonce', change), [jwk], { clientId: 'client', nonce: 'nonce' }));
  assert.throws(() => validateIdToken(token('nonce').slice(0, -8) + 'AAAAAAAA', [jwk], { clientId: 'client', nonce: 'nonce' }));
});
test('owner flow validates state and returns owner profile only after login', async () => {
  let nonce;
  const handler = createLinkedInHandler({ env, fetcher: async url => {
    if (url.endsWith('/accessToken')) return { ok: true, json: async () => ({ id_token: token(nonce), access_token: 'access' }) };
    if (url.endsWith('/jwks')) return { ok: true, json: async () => ({ keys: [jwk] }) };
    if (url.endsWith('/userinfo')) return { ok: true, json: async () => ({ sub: 'owner', name: 'Rudraksh', email: 'owner@example.com' }) };
    throw Error('Unexpected URL');
  } });
  const start = response();
  await handler({ method: 'GET', url: '/api/linkedin-auth?action=login&mode=owner', headers: {} }, start);
  const auth = new URL(start.headers.Location);
  nonce = auth.searchParams.get('nonce');
  const state = auth.searchParams.get('state');
  const cookie = start.headers['Set-Cookie'].split(';')[0];
  const bad = response();
  await handler({ method: 'GET', url: '/api/linkedin-auth?code=x&state=wrong', headers: { cookie } }, bad);
  assert.match(bad.headers.Location, /cancelled/);
  const callback = response();
  await handler({ method: 'GET', url: '/api/linkedin-auth?code=x&state=' + state, headers: { cookie } }, callback);
  assert.match(callback.headers.Location, /connected/);
  const sessionCookie = callback.headers['Set-Cookie'][1].split(';')[0];
  const session = response();
  await handler({ method: 'GET', url: '/api/linkedin-auth?action=session', headers: { cookie: sessionCookie } }, session);
  assert.equal(session.data.isOwner, true);
  assert.equal(session.data.ownerProfile.email, 'owner@example.com');
  const logout = response();
  await handler({ method: 'POST', url: '/api/linkedin-auth?action=logout', headers: { origin: 'https://evil.example' } }, logout);
  assert.equal(logout.code, 403);
});
test('recruiter session cannot access owner profile', async () => {
  const { key } = configuration(env);
  const value = seal({ sub: 'other', name: 'Recruiter', mode: 'recruiter', exp: Date.now() + 10000 }, key, 'session');
  const res = response();
  await createLinkedInHandler({ env })({ method: 'GET', url: '/api/linkedin-auth?action=session',
    headers: { cookie: '__Host-li_session=' + value } }, res);
  assert.equal(res.data.isOwner, false);
  assert.equal(res.data.ownerProfile, undefined);
});
