export const GRAPH = Object.freeze({
  A: ["B", "C"], B: ["A", "D", "E"], C: ["A", "F"],
  D: ["B"], E: ["B", "F"], F: ["C", "E"]
});

export function sortSteps(input, algorithm = "bubble") {
  const values = Array.from(input, Number);
  if (!values.length || values.length > 12 || values.some(v => !Number.isFinite(v))) {
    throw new Error("Provide 1–12 finite numbers.");
  }
  if (!["bubble", "insertion"].includes(algorithm)) throw new Error("Unknown sorting algorithm.");
  const steps = [];
  const take = (note, active = [], sorted = []) =>
    steps.push({ kind: "array", values: [...values], active: [...active], sorted: [...sorted], note });
  take("Start with the input array.");
  if (algorithm === "bubble") {
    for (let end = values.length - 1; end > 0; end--) {
      const sorted = Array.from({length: values.length - end - 1}, (_, i) => end + 1 + i);
      for (let j = 0; j < end; j++) {
        take("Compare adjacent values.", [j, j + 1], sorted);
        if (values[j] > values[j + 1]) {
          [values[j], values[j + 1]] = [values[j + 1], values[j]];
          take("Swap the values.", [j, j + 1], sorted);
        }
      }
      take("The last value in this pass is in place.", [end],
        Array.from({length: values.length - end}, (_, i) => end + i));
    }
  } else {
    for (let i = 1; i < values.length; i++) {
      let j = i;
      while (j > 0) {
        take("Compare with the previous value.", [j - 1, j]);
        if (values[j - 1] <= values[j]) break;
        [values[j - 1], values[j]] = [values[j], values[j - 1]];
        take("Move the value left.", [j - 1, j]);
        j--;
      }
      take("The prefix is sorted.", [], Array.from({length: i + 1}, (_, k) => k));
    }
  }
  take("Sorting complete.", [], values.map((_, i) => i));
  return steps;
}

export function graphSteps(algorithm = "bfs") {
  if (!["bfs", "dfs"].includes(algorithm)) throw new Error("Unknown graph algorithm.");
  const steps = [], visited = [], pending = [];
  const take = (note, current = null) =>
    steps.push({ kind: "graph", current, visited: [...visited], pending: [...pending], note });
  if (algorithm === "bfs") {
    const discovered = new Set(["A"]);
    pending.push("A");
    take("Enqueue the starting node A.");
    while (pending.length) {
      const node = pending.shift();
      visited.push(node);
      take("Visit " + node + ".", node);
      for (const next of GRAPH[node]) {
        if (!discovered.has(next)) {
          discovered.add(next); pending.push(next);
          take("Enqueue " + next + ".", node);
        }
      }
    }
  } else {
    function visit(node) {
      visited.push(node); pending.push(node);
      take("Visit " + node + " and enter its neighbors.", node);
      for (const next of GRAPH[node]) if (!visited.includes(next)) visit(next);
      pending.pop();
      take("Return from " + node + ".", pending.at(-1) || null);
    }
    visit("A");
  }
  take("Traversal complete.");
  return steps;
}

export function recursionSteps(n = 4) {
  if (!Number.isInteger(n) || n < 0 || n > 6) throw new Error("Use an integer from 0 to 6.");
  const steps = [], stack = [];
  const take = (note, result = null) => steps.push({ kind: "stack", stack: [...stack], note, result });
  function factorial(k) {
    stack.push(k); take("Enter factorial(" + k + ").");
    const result = k <= 1 ? 1 : k * factorial(k - 1);
    stack.pop(); take("Return " + result + " from factorial(" + k + ").", result);
    return result;
  }
  factorial(n);
  return steps;
}

export const SAMPLES = [
  [12,22,0],[22,18,0],[26,38,0],[35,24,0],[38,44,0],
  [44,32,0],[18,48,0],[47,45,0],[28,53,0],
  [52,58,1],[62,48,1],[64,69,1],[74,56,1],[78,80,1],
  [86,68,1],[90,86,1],[67,88,1],[55,72,1]
];
const norm = x => (Number(x) - 50) / 25;
const sigmoid = x => 1 / (1 + Math.exp(-Math.max(-35, Math.min(35, x))));

export function trainLogistic(penalty = 0.05) {
  if (!Number.isFinite(penalty) || penalty < 0 || penalty > 1) throw new Error("Invalid penalty.");
  const w = [0, 0, 0];
  for (let step = 0; step < 600; step++) {
    const g = [0, 0, 0];
    for (const [x, y, label] of SAMPLES) {
      const error = sigmoid(w[0] + w[1] * norm(x) + w[2] * norm(y)) - label;
      g[0] += error; g[1] += error * norm(x); g[2] += error * norm(y);
    }
    w[0] -= .15 * g[0] / SAMPLES.length;
    w[1] -= .15 * (g[1] / SAMPLES.length + penalty * w[1]);
    w[2] -= .15 * (g[2] / SAMPLES.length + penalty * w[2]);
  }
  return w;
}

export function explainPrediction(weights, x, y) {
  const terms = [weights[0], weights[1] * norm(x), weights[2] * norm(y)];
  const logOdds = terms.reduce((a, b) => a + b, 0);
  return { terms, logOdds, probability: sigmoid(logOdds) };
}
