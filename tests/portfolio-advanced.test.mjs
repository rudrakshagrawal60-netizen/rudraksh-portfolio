import test from "node:test";
import assert from "node:assert/strict";
import { simulateLoad, agentTrace, runReview, reviewDetails } from "../portfolio-advanced-core.mjs";

const config = { rps: 140, replicas: 2, workers: 2, cachePercent: 20, serviceMs: 100, queueLimit: 30, seconds: 20 };

test("load simulation is reproducible and accounts for every request", () => {
  const first = simulateLoad(config);
  assert.deepEqual(first, simulateLoad(config));
  assert.equal(first.offered, first.accepted + first.rejected);
  assert.ok(first.p95 >= first.p50);
  assert.ok(first.utilization >= 0 && first.utilization <= 100);
});
test("cache hits bypass the backend", () => {
  const result = simulateLoad({ ...config, cachePercent: 100 });
  assert.equal(result.rejected, 0);
  assert.equal(result.hits, result.offered);
  assert.equal(result.utilization, 0);
  assert.equal(result.p95, 12);
});
test("overloaded backend rejects requests when its queue is full", () => {
  const result = simulateLoad({ ...config, rps: 300, replicas: 1, workers: 1, cachePercent: 0, serviceMs: 300, queueLimit: 0 });
  assert.ok(result.rejected > 0);
});
test("invalid simulation settings are rejected", () => {
  assert.throws(() => simulateLoad({ ...config, replicas: 0 }));
});
test("agent validates the result and retries an injected failure", () => {
  const normal = agentTrace("summary");
  const retry = agentTrace("summary", true);
  assert.equal(normal.at(-1).stage, "Done");
  assert.equal(normal.at(-1).output.total, 600);
  assert.ok(retry.some(step => step.stage === "Retry"));
  assert.equal(retry.at(-1).stage, "Done");
});
test("all bundled agent tasks finish", () => {
  for (const task of ["summary", "page", "plan"]) {
    assert.equal(agentTrace(task, true).at(-1).stage, "Done");
  }
});
test("fixed review implementations pass their bundled tests", () => {
  for (const id of ["window", "search", "mean"]) {
    assert.ok(runReview(id, "after").every(result => result.passed));
    assert.ok(runReview(id, "before").some(result => !result.passed));
    assert.ok(reviewDetails(id).before.includes("function"));
  }
});
