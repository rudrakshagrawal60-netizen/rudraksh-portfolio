import test from 'node:test';
import assert from 'node:assert/strict';
import { knowledge, retrieve, answerPortfolio, evaluate } from '../portfolio-knowledge.mjs';
import { createGroundedHandler } from '../lib/grounded-chat.mjs';

const env = { GEMINI_API_KEY: 'test-key', GEMINI_MODEL: 'test-model', PORTFOLIO_DEMO_CODE: 'x'.repeat(32) };
const request = question => ({
  method: 'POST',
  headers: { authorization: 'Bearer ' + env.PORTFOLIO_DEMO_CODE, 'content-type': 'application/json' },
  body: { question }
});
test('all evaluation cases pass and source IDs exist', () => {
  const rows = evaluate();
  assert.ok(rows.length >= 10);
  assert.ok(rows.every(row => row.passed), JSON.stringify(rows.filter(row => !row.passed)));
  assert.equal(new Set(knowledge.map(s => s.id)).size, knowledge.length);
  assert.deepEqual(retrieve('unrelated weather forecast'), []);
  assert.deepEqual(answerPortfolio('unrelated weather forecast').sourceIds, []);
});
test('rejects missing configuration, wrong access and invalid input', async () => {
  const handler = createGroundedHandler({ env });
  assert.equal((await createGroundedHandler({ env: {} })(request('skills'))).status, 503);
  assert.equal((await handler({ ...request('skills'), method: 'GET' })).status, 405);
  assert.equal((await handler({ ...request('skills'), headers: {} })).status, 401);
  assert.equal((await handler(request('x'.repeat(501)))).status, 400);
  assert.equal((await handler({ ...request('skills'), body: '{' })).status, 400);
});
test('live response accepts only retrieved IDs', async () => {
  const reply = ids => ({ ok: true, json: async () => ({
    candidates: [{ content: { parts: [{ text: JSON.stringify({ answer: 'Listed skills.', sourceIds: ids }) }] } }]
  }) });
  const handler = createGroundedHandler({ env, fetcher: async () => reply(['skills']) });
  const result = await handler(request('What skills?'));
  assert.equal(result.status, 200);
  assert.equal(result.body.mode, 'live');
  assert.deepEqual(result.body.sourceIds, ['skills']);
  const invalid = createGroundedHandler({ env, fetcher: async () => reply(['invented']) });
  assert.equal((await invalid(request('What skills?'))).status, 502);
});
test('unknown questions do not call the provider', async () => {
  let called = false;
  const handler = createGroundedHandler({ env, fetcher: async () => { called = true; } });
  const result = await handler(request('Weather on Mars'));
  assert.equal(result.status, 200);
  assert.deepEqual(result.body.sourceIds, []);
  assert.equal(called, false);
});
test('per-instance limit and provider failure are handled', async () => {
  let time = 100000;
  const handler = createGroundedHandler({ env, now: () => time, fetcher: async () => { throw Error('offline'); } });
  for (let i = 0; i < 12; i++) assert.equal((await handler(request('skills'))).status, 502);
  assert.equal((await handler(request('skills'))).status, 429);
  time += 60000;
  assert.equal((await handler(request('skills'))).status, 502);
});
