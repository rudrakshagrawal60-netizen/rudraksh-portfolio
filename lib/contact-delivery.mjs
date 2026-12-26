const validEmail = s => typeof s === 'string' && s.length <= 254 && /^[^\s@<>\r\n]+@[^\s@<>\r\n]+\.[^\s@<>\r\n]+$/.test(s);
export function createContactHandler({ env = process.env, fetcher = globalThis.fetch } = {}) {
  let start = 0, count = 0;
  return async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const fail = (status, error) => res.status(status).json({ ok: false, error });
    if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return fail(405, 'method'); }
    if (!String(req.headers?.['content-type'] || '').toLowerCase().startsWith('application/json')) return fail(415, 'content_type');
    if (Number(req.headers?.['content-length'] || 0) > 16000) return fail(413, 'too_large');
    if (req.headers?.origin) {
      try { if (new URL(req.headers.origin).host !== req.headers.host) return fail(403, 'origin'); }
      catch { return fail(403, 'origin'); }
    }
    let body;
    try {
      body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (Buffer.byteLength(JSON.stringify(body || {})) > 16000) return fail(413, 'too_large');
    } catch { return fail(400, 'invalid'); }
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const email = typeof body?.email === 'string' ? body.email.trim() : '';
    const message = typeof body?.message === 'string' ? body.message.trim() : '';
    if (body?.website || !name || name.length > 100 || /[\r\n]/.test(name) ||
        !validEmail(email) || !message || message.length > 4000) return fail(400, 'invalid');
    const key = env.RESEND_API_KEY, from = env.CONTACT_FROM_EMAIL, to = env.CONTACT_TO_EMAIL;
    if (!key || !validEmail(from) || !validEmail(to)) return fail(503, 'not_configured');
    const now = Date.now();
    if (now - start >= 60000 || now < start) { start = now; count = 0; }
    if (++count > 10) return fail(429, 'rate_limited');
    try {
      const result = await fetcher('https://api.resend.com/emails', {
        method: 'POST', redirect: 'error',
        headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, to: [to], reply_to: email, subject: 'Portfolio inquiry',
          text: 'Name: ' + name + '\nEmail: ' + email + '\n\n' + message }),
        signal: AbortSignal.timeout(10000)
      });
      if (!result.ok) return fail(502, 'delivery_unconfirmed');
      const data = await result.json();
      if (!data.id) return fail(502, 'delivery_unconfirmed');
      return res.status(200).json({ ok: true });
    } catch { return fail(502, 'delivery_unconfirmed'); }
  };
}
