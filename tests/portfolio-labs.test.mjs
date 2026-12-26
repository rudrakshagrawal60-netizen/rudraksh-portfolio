import test from "node:test";
import assert from "node:assert/strict";
import { sortSteps, graphSteps, recursionSteps, trainLogistic, explainPrediction } from "../portfolio-labs-core.mjs";

for (const algorithm of ["bubble", "insertion"]) {
  test(algorithm + " sorts without mutating input", () => {
    const input = [4, 1, 3, 1];
    const steps = sortSteps(input, algorithm);
    assert.deepEqual(input, [4, 1, 3, 1]);
    assert.deepEqual(steps.at(-1).values, [1, 1, 3, 4]);
    assert.equal(steps[0].values[0], 4);
  });
}
test("BFS visits each graph node in breadth-first order", () => {
  assert.deepEqual(graphSteps("bfs").at(-1).visited, ["A","B","C","D","E","F"]);
});
test("DFS visits each graph node once", () => {
  assert.deepEqual(graphSteps("dfs").at(-1).visited, ["A","B","D","E","F","C"]);
});
test("factorial returns the expected value and clears its stack", () => {
  const final = recursionSteps(4).at(-1);
  assert.equal(final.result, 24);
  assert.deepEqual(final.stack, []);
  assert.equal(recursionSteps(0).at(-1).result, 1);
});
test("invalid algorithms and recursion depth are rejected", () => {
  assert.throws(() => sortSteps([1], "unknown"));
  assert.throws(() => graphSteps("unknown"));
  assert.throws(() => recursionSteps(9));
});
test("log-odds contributions add up to the model prediction", () => {
  const result = explainPrediction(trainLogistic(), 70, 65);
  assert.equal(result.terms.reduce((a,b) => a+b, 0), result.logOdds);
  assert.ok(result.probability > 0 && result.probability < 1);
  assert.ok(result.probability > explainPrediction(trainLogistic(), 20, 20).probability);
});
