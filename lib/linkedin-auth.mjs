import { createCipheriv, createDecipheriv, createHash, createPublicKey, randomBytes, timingSafeEqual, verify } from 'node:crypto';

const ISSUER = 'https://www.linkedin.com';
const AUTH = ISSUER + '/oauth/v2/authorization';
const TOKEN = ISSUER + '/oauth/v2/accessToken';
const JWKS = ISSUER + '/oauth/openid/jwks';
const b64 = bytes => Buffer.from(bytes).toString('base64url');
const random = () => b64(randomBytes(32));
const same = (a, b) => {
  const x = createHash('sha256').update(String(a)).digest();
  const y = createHash('sha256').update(String(b)).digest();
  return timingSafeEqual(x, y);
};
export function configuration(env) {
  if (!env.LINKEDIN_CLIENT_ID || !env.LINKEDIN_CLIENT_SECRET ||
      !env.LINKEDIN_SESSION_SECRET || Buffer.byteLength(env.LINKEDIN_SESSION_SECRET) < 32)
    throw Error('LinkedIn is not configured.');
  const url = new URL(env.LINKEDIN_REDIRECT_URI || '');
  if ((url.protocol !== 'https:' && !(url.protocol === 'http:' && url.hostname === 'localhost')) ||
      url.pathname !== '/api/linkedin-auth' || url.search || url.hash || url.username || url.password)
    throw Error('Invalid LinkedIn redirect URI.');
  return { id: env.LINKEDIN_CLIENT_ID, secret: env.LINKEDIN_CLIENT_SECRET,
    key: createHash('sha256').update(env.LINKEDIN_SESSION_SECRET).digest(),
    redirect: url.href, origin: url.origin, secure: url.protocol === 'https:',
    owner: env.LINKEDIN_OWNER_SUB || '' };
}
export function seal(payload, key, purpose) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(Buffer.from(purpose));
  const data = Buffer.concat([cipher.update(JSON.stringify(payload), 'utf8'), cipher.final()]);
  return b64(Buffer.concat([iv, cipher.getAuthTag(), data]));
}
export function unseal(value, key, purpose, now = Date.now()) {
  try {
    if (!value || value.length > 3800 || !/^[A-Za-z0-9_-]+$/.test(value)) return null;
    const bytes = Buffer.from(value, 'base64url');
    if (bytes.length < 29) return null;
    const decipher = createDecipheriv('aes-256-gcm', key, bytes.subarray(0, 12));
    decipher.setAAD(Buffer.from(purpose));
    decipher.setAuthTag(bytes.subarray(12, 28));
    const json = Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]).toString('utf8');
    const data = JSON.parse(json);
    return Number.isFinite(data.exp) && data.exp > now ? data : null;
  } catch { return null; }
}
export function validateIdToken(token, keys, { clientId, nonce, now = Date.now() }) {
  if (typeof token !== 'string' || token.length > 16000) throw Error('Invalid token.');
  const parts = token.split('.');
  if (parts.length !== 3 || parts.some(p => !/^[A-Za-z0-9_-]+$/.test(p))) throw Error('Invalid token.');
  const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
  const claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
  if (header.alg !== 'RS256' || typeof header.kid !== 'string' || header.crit) throw Error('Invalid token.');
  const jwk = keys.find(k => k.kid === header.kid && k.kty === 'RSA' &&
    (!k.use || k.use === 'sig') && (!k.alg || k.alg === 'RS256'));
  if (!jwk || !verify('RSA-SHA256', Buffer.from(parts[0] + '.' + parts[1]),
    createPublicKey({ key: jwk, format: 'jwk' }), Buffer.from(parts[2], 'base64url'))) throw Error('Invalid signature.');
  const seconds = Math.floor(now / 1000);
  const audience = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (claims.iss !== ISSUER || !audience.includes(clientId) ||
      (audience.length > 1 && claims.azp !== clientId) ||
      !Number.isFinite(claims.exp) || claims.exp <= seconds ||
      !Number.isFinite(claims.iat) || claims.iat > seconds + 60 ||
      (claims.nbf !== undefined && (!Number.isFinite(claims.nbf) || claims.nbf > seconds + 60)) ||
      typeof claims.sub !== 'string' || !claims.sub || claims.sub.length > 255 ||
      typeof claims.nonce !== 'string' || !nonce || !same(claims.nonce, nonce))
    throw Error('Invalid claims.');
  return claims;
}
const cookieNames = config => config.secure
  ? { state: '__Host-li_state', session: '__Host-li_session' }
  : { state: 'li_state', session: 'li_session' };
function readCookie(header, name) {
  return String(header || '').split(';').map(s => s.trim()).find(s => s.startsWith(name + '='))?.slice(name.length + 1);
}
function cookie(name, value, config, seconds) {
  return name + '=' + value + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + seconds +
    (config.secure ? '; Secure' : '');
}
const short = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';
export function createLinkedInHandler({ env = process.env, fetcher = globalThis.fetch, now = Date.now } = {}) {
  let cachedKeys = null, keysUntil = 0;
  async function getKeys(force = false) {
    if (!force && cachedKeys && now() < keysUntil) return cachedKeys;
    const r = await fetcher(JWKS, { signal: AbortSignal.timeout(10000), redirect: 'error' });
    if (!r.ok) throw Error('Key service unavailable.');
    const data = await r.json();
    if (!Array.isArray(data.keys)) throw Error('Invalid keys.');
    cachedKeys = data.keys; keysUntil = now() + 300000;
    return cachedKeys;
  }
  return async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Referrer-Policy', 'no-referrer');
    let config;
    try { config = configuration(env); }
    catch { return res.status(503).json({ error: 'LinkedIn is not configured.' }); }
    const names = cookieNames(config);
    const url = new URL(req.url || '/', config.origin);
    const get = name => readCookie(req.headers?.cookie, name);
    const session = unseal(get(names.session), config.key, 'session', now());
    const isOwner = s => Boolean(s?.sub && config.owner && same(s.sub, config.owner));
    const redirect = path => { res.setHeader('Location', path); return res.status(303).end(); };
    const clear = name => cookie(name, '', config, 0);
    const action = url.searchParams.get('action');
    if (req.method === 'GET' && action === 'session') {
      if (!session) return res.status(200).json({ authenticated: false });
      const owner = isOwner(session);
      return res.status(200).json({ authenticated: true, name: session.name, isOwner: owner,
        ...(session.mode === 'owner' && !config.owner ? { setupSubject: session.sub } : {}),
        ...(owner && session.mode === 'owner' ? { ownerProfile: { name: session.name, email: session.email || '' } } : {}) });
    }
    if (req.method === 'POST' && action === 'logout') {
      if (req.headers?.origin !== config.origin) return res.status(403).json({ error: 'Invalid origin.' });
      res.setHeader('Set-Cookie', [clear(names.session), clear(names.state)]);
      return res.status(200).json({ ok: true });
    }
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed.' });
    if (action === 'login') {
      const mode = url.searchParams.get('mode') === 'owner' ? 'owner' : 'recruiter';
      const state = random(), nonce = random();
      const auth = new URL(AUTH);
      auth.search = new URLSearchParams({ response_type: 'code', client_id: config.id,
        redirect_uri: config.redirect, scope: mode === 'owner' ? 'openid profile email' : 'openid profile',
        state, nonce }).toString();
      res.setHeader('Set-Cookie', cookie(names.state, seal({ state, nonce, mode, exp: now() + 600000 }, config.key, 'state'), config, 600));
      return redirect(auth.href);
    }
    if (url.searchParams.has('code') || url.searchParams.has('error')) {
      res.setHeader('Set-Cookie', clear(names.state));
      const pending = unseal(get(names.state), config.key, 'state', now());
      const state = url.searchParams.get('state');
      if (!pending || !state || !same(state, pending.state) || url.searchParams.has('error'))
        return redirect('/?linkedin=cancelled#linkedin-connect');
      const code = url.searchParams.get('code');
      if (!code || code.length > 4096) return redirect('/?linkedin=failed#linkedin-connect');
      try {
        const response = await fetcher(TOKEN, { method: 'POST', redirect: 'error',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: config.redirect,
            client_id: config.id, client_secret: config.secret }).toString(),
          signal: AbortSignal.timeout(10000) });
        if (!response.ok) throw Error('Token exchange failed.');
        const tokens = await response.json();
        let keys = await getKeys();
        try { validateIdToken(tokens.id_token, keys, { clientId: config.id, nonce: pending.nonce, now: now() }); }
        catch {
          keys = await getKeys(true);
        }
        const claims = validateIdToken(tokens.id_token, keys, { clientId: config.id, nonce: pending.nonce, now: now() });
        let profile = claims;
        if (typeof tokens.access_token === 'string' && tokens.access_token.length < 8192) {
          const info = await fetcher('https://api.linkedin.com/v2/userinfo', {
            headers: { Authorization: 'Bearer ' + tokens.access_token }, redirect: 'error',
            signal: AbortSignal.timeout(10000)
          });
          if (!info.ok) throw Error('Profile unavailable.');
          profile = await info.json();
          if (profile.sub !== claims.sub) throw Error('Profile subject mismatch.');
        }
        const name = short(profile.name, 120) || 'LinkedIn member';
        const data = { sub: claims.sub, name, mode: pending.mode, exp: now() + 7200000 };
        if (pending.mode === 'owner' && isOwner(data) && typeof profile.email === 'string')
          data.email = short(profile.email, 254);
        res.setHeader('Set-Cookie', [clear(names.state), cookie(names.session, seal(data, config.key, 'session'), config, 7200)]);
        return redirect('/?linkedin=connected#linkedin-connect');
      } catch { return redirect('/?linkedin=failed#linkedin-connect'); }
    }
    return res.status(400).json({ error: 'Unknown action.' });
  };
}
