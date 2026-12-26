import test from 'node:test';
import assert from 'node:assert/strict';
import { createContactHandler } from '../lib/contact-delivery.mjs';
const env = { RESEND_API_KEY: 'test', CONTACT_FROM_EMAIL: 'sender@example.com', CONTACT_TO_EMAIL: 'owner@example.com' };
const body = { name: 'Test', email: 'visitor@example.com', message: 'Hello' };
async function run(handler, overrides = {}) {
  const req = { method: 'POST', headers: { host: 'example.com', origin: 'https://example.com', 'content-type': 'application/json' }, body, ...overrides };
  const res = { code: 200, setHeader() {}, status(n) { this.code = n; return this; }, json(v) { this.body = v; return this; } };
  await handler(req, res); return res;
}
test('unconfigured backend and invalid inputs are rejected', async () => {
  assert.equal((await run(createContactHandler({ env: {} }))).code, 503);
  assert.equal((await run(createContactHandler({ env }), { body: { ...body, email: 'bad' } })).code, 400);
  assert.equal((await run(createContactHandler({ env }), { headers: { host: 'example.com', origin: 'https://bad.test', 'content-type': 'application/json' } })).code, 403);
});
test('sends with visitor as reply-to and reports accepted only on provider ID', async () => {
  let payload;
  const handler = createContactHandler({ env, fetcher: async (_, opts) => {
    payload = JSON.parse(opts.body); return { ok: true, json: async () => ({ id: 'id' }) };
  } });
  assert.equal((await run(handler)).body.ok, true);
  assert.equal(payload.reply_to, body.email);
  assert.deepEqual(payload.to, [env.CONTACT_TO_EMAIL]);
  const failed = createContactHandler({ env, fetcher: async () => ({ ok: false }) });
  assert.equal((await run(failed)).code, 502);
});
