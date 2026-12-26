// Pure, local simulations. No API calls or user-supplied code execution.
function randomGenerator(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

export function simulateLoad(config, seed = 42) {
  const { rps, replicas, workers, cachePercent, serviceMs, queueLimit, seconds = 20 } = config;
  if (![rps,replicas,workers,cachePercent,serviceMs,queueLimit,seconds].every(Number.isFinite) ||
      rps < 1 || rps > 500 || !Number.isInteger(replicas) || replicas < 1 || replicas > 10 ||
      !Number.isInteger(workers) || workers < 1 || workers > 8 ||
      cachePercent < 0 || cachePercent > 100 || serviceMs < 1 || serviceMs > 2000 ||
      !Number.isInteger(queueLimit) || queueLimit < 0 || queueLimit > 500 || seconds < 1 || seconds > 60) {
    throw new Error("Invalid simulation settings.");
  }
  const random = randomGenerator(seed);
  const workerCount = replicas * workers;
  const freeAt = Array(workerCount).fill(0);
  let inFlight = [], now = 0, offered = 0, rejected = 0, hits = 0, busyMs = 0, lastFinish = 0;
  const latencies = [];
  const horizon = seconds * 1000;
  while (true) {
    now += -Math.log(Math.max(1e-12, 1 - random())) * 1000 / rps;
    if (now >= horizon) break;
    // Draw for every arrival so scenarios share the same random traffic.
    const cacheRoll = random();
    const service = -Math.log(Math.max(1e-12, 1 - random())) * serviceMs;
    offered++;
    if (cacheRoll < cachePercent / 100) {
      hits++; latencies.push(12); lastFinish = Math.max(lastFinish, now + 12);
      continue;
    }
    inFlight = inFlight.filter(finish => finish > now);
    if (inFlight.length >= workerCount + queueLimit) { rejected++; continue; }
    let earliest = 0;
    for (let i = 1; i < freeAt.length; i++) if (freeAt[i] < freeAt[earliest]) earliest = i;
    const start = Math.max(now, freeAt[earliest]);
    const finish = start + service;
    freeAt[earliest] = finish;
    inFlight.push(finish);
    busyMs += service;
    lastFinish = Math.max(lastFinish, finish);
    latencies.push(finish - now);
  }
  latencies.sort((a,b) => a-b);
  const percentile = p => latencies.length ? latencies[Math.ceil(p * latencies.length) - 1] : null;
  return {
    offered, accepted: latencies.length, rejected, hits,
    p50: percentile(.5), p95: percentile(.95),
    rejectionPercent: offered ? 100 * rejected / offered : 0,
    utilization: 100 * busyMs / (workerCount * Math.max(horizon, lastFinish)),
    acceptedRps: latencies.length / seconds
  };
}

const tasks = {
  summary: {
    title: "Summarize sample sales",
    context: "Read the bundled sales rows and calculate the total and mean.",
    execute: () => {
      const rows = [120, 180, 90, 210];
      const total = rows.reduce((a,b) => a+b, 0);
      return { total, mean: total / rows.length, rows: rows.length };
    },
    valid: out => out && out.total === 600 && out.mean === 150 && out.rows === 4
  },
  page: {
    title: "Draft a landing page",
    context: "Use the bundled page requirements: a title, main region and heading.",
    execute: () => '<!doctype html><html><head><title>Demo</title></head><body><main><h1>Welcome</h1></main></body></html>',
    valid: out => typeof out === "string" && /<title>.+<\/title>/.test(out) && /<main>/.test(out) && /<h1>/.test(out)
  },
  plan: {
    title: "Plan a test checklist",
    context: "Prepare checks for input validation, success and failure.",
    execute: () => ["Validate input", "Check successful response", "Check failure response"],
    valid: out => Array.isArray(out) && out.length === 3 && out.every(x => typeof x === "string" && x.length > 0)
  }
};

export const AGENT_TASKS = Object.freeze(Object.fromEntries(
  Object.entries(tasks).map(([key, value]) => [key, value.title])
));

export function agentTrace(task = "summary", failOnce = false) {
  const spec = tasks[task];
  if (!spec) throw new Error("Unknown task.");
  const trace = [];
  const add = (stage, message, output = null) => trace.push({ stage, message, output });
  add("Plan", "Choose a bounded local task: " + spec.title + ".");
  add("Context", spec.context);
  let output;
  for (let attempt = 1; attempt <= 2; attempt++) {
    output = failOnce && attempt === 1 ? null : spec.execute();
    add("Tool", "Run the bundled tool, attempt " + attempt + ".", output);
    if (spec.valid(output)) {
      add("Validate", "The output passed the task checks.");
      add("Done", "Return the validated result.", output);
      return trace;
    }
    add("Validate", "The injected fault failed validation.");
    if (attempt < 2) add("Retry", "Retry once with the original requirements.");
  }
  add("Stopped", "The retry limit was reached.");
  return trace;
}

function windowBefore(values, k) {
  if (!Number.isInteger(k) || k < 1 || k > values.length) return null;
  let best = 0;
  for (let i = 0; i + k <= values.length; i++) {
    let sum = 0;
    for (let j = i; j < i + k; j++) sum += values[j];
    if (sum > best) best = sum;
  }
  return best;
}
function windowAfter(values, k) {
  if (!Number.isInteger(k) || k < 1 || k > values.length) return null;
  let sum = values.slice(0, k).reduce((a,b) => a+b, 0);
  let best = sum;
  for (let i = k; i < values.length; i++) {
    sum += values[i] - values[i-k];
    best = Math.max(best, sum);
  }
  return best;
}
function searchBefore(values, target) {
  let lo = 0, hi = values.length - 1;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (values[mid] === target) return mid;
    if (values[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}
function searchAfter(values, target) {
  let lo = 0, hi = values.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (values[mid] === target) return mid;
    if (values[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}
function meanBefore(values) {
  return values.reduce((a,b) => a+b, 0) / values.length;
}
function meanAfter(values) {
  if (!values.length) return null;
  return values.reduce((a,b) => a+b, 0) / values.length;
}
const reviews = {
  window: {
    title: "Maximum window sum",
    issue: "The first version returns 0 for an all-negative array and repeats the sum for each window.",
    fix: "Initialize from the first window and update the running sum in O(n) time.",
    before: windowBefore, after: windowAfter,
    cases: [
      { args: [[2,1,5,1], 2], expected: 6, label: "Mixed positive values" },
      { args: [[-8,-3,-6], 2], expected: -9, label: "All negative values" },
      { args: [[4], 1], expected: 4, label: "Single value" },
      { args: [[], 1], expected: null, label: "Invalid window" }
    ]
  },
  search: {
    title: "Binary search boundary",
    issue: "The first loop skips the final remaining candidate.",
    fix: "Include the equality case in the loop condition.",
    before: searchBefore, after: searchAfter,
    cases: [
      { args: [[1,3,5], 5], expected: 2, label: "Last element" },
      { args: [[7], 7], expected: 0, label: "Single element" },
      { args: [[1,3,5], 3], expected: 1, label: "Middle element" },
      { args: [[], 2], expected: -1, label: "Empty array" }
    ]
  },
  mean: {
    title: "Empty average",
    issue: "Dividing by an empty array length produces NaN.",
    fix: "Return null for an empty input, then calculate the mean for non-empty input.",
    before: meanBefore, after: meanAfter,
    cases: [
      { args: [[2,4,6]], expected: 4, label: "Three values" },
      { args: [[5]], expected: 5, label: "Single value" },
      { args: [[]], expected: null, label: "Empty input" }
    ]
  }
};
export const REVIEW_TITLES = Object.freeze(Object.fromEntries(
  Object.entries(reviews).map(([key, value]) => [key, value.title])
));
export function reviewDetails(id) {
  const r = reviews[id];
  if (!r) throw new Error("Unknown review.");
  return { title: r.title, issue: r.issue, fix: r.fix, before: r.before.toString(), after: r.after.toString() };
}
export function runReview(id, version) {
  const r = reviews[id];
  if (!r || !["before","after"].includes(version)) throw new Error("Invalid review selection.");
  return r.cases.map(test => {
    let actual;
    try { actual = r[version](...test.args); }
    catch (error) { actual = "Error: " + error.message; }
    return { label: test.label, expected: test.expected, actual, passed: Object.is(actual, test.expected) };
  });
}
