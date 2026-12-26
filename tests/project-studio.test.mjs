import test from 'node:test';
import assert from 'node:assert/strict';
import { cartTotal, temperatureRisk, reviewLocally, projects, questions } from '../portfolio-studio-core.mjs';
import { createInterviewHandler } from '../lib/studio-interview.mjs';

test('cart totals and bounds', () => {
  assert.deepEqual(cartTotal(2, 1, 10), { subtotal: 2497, savings: 249.7, total: 2247.3 });
  assert.equal(cartTotal(-1, 0, 100).total, 0);
  assert.equal(cartTotal(100, 0, 0).subtotal, 9980);
});
test('temperature boundaries and invalid ranges', () => {
  assert.equal(temperatureRisk(6, 2, 6).alert, false);
  assert.equal(temperatureRisk(8, 2, 6).status, 'Above range');
  assert.equal(temperatureRisk(1, 2, 6).status, 'Below range');
  assert.equal(temperatureRisk(4, 6, 2).valid, false);
});
test('content and local checklist are available', () => {
  assert.ok(projects.every(p => p.flow.length >= 3));
  assert.ok(Object.values(questions).every(q => q.length >= 3));
  assert.equal(reviewLocally('For example, cost is a limitation.').checks.filter(c => c[1]).length, 2);
});
const env = { GEMINI_API_KEY: 'test', GEMINI_MODEL: 'test-model', PORTFOLIO_DEMO_CODE: 'a'.repeat(32) };
const request = {
  method: 'POST', headers: { authorization: 'Bearer ' + env.PORTFOLIO_DEMO_CODE, 'content-type': 'application/json' },
  body: { role: 'AI / ML', index: 0, answer: 'I would compare precision and recall.' }
};
test('interview requires configuration, authorization and a valid question', async () => {
  const handler = createInterviewHandler({ env });
  assert.equal((await createInterviewHandler({ env: {} })(request)).status, 503);
  assert.equal((await handler({ ...request, headers: {} })).status, 401);
  assert.equal((await handler({ ...request, body: { ...request.body, role: {} } })).status, 400);
  assert.equal((await handler({ ...request, body: { ...request.body, index: 99 } })).status, 400);
});
test('interview returns validated provider feedback', async () => {
  const handler = createInterviewHandler({ env, fetcher: async () => ({
    ok: true, json: async () => ({ candidates: [{ content: { parts: [
      { text: JSON.stringify({ feedback: 'Good start.', suggestions: ['Discuss recall.'] }) }
    ] } }] })
  }) });
  assert.deepEqual((await handler(request)).body, { feedback: 'Good start.', suggestions: ['Discuss recall.'] });
});
test('invalid provider responses are handled', async () => {
  const handler = createInterviewHandler({ env, fetcher: async () => ({
    ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: '{}' }] } }] })
  }) });
  assert.equal((await handler(request)).status, 502);
});
