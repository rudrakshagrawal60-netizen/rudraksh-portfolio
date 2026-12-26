import { simulateLoad } from "./portfolio-advanced-core.mjs";

if (!document.getElementById("adv-system")) {
  const section = document.createElement("section");
  section.id = "adv-system";
  section.className = "adv-lab";
  section.innerHTML = '<div class="adv-wrap"><p class="adv-kicker">Advanced lab</p>' +
    '<h2>System Design Sandbox</h2><p>Compare a baseline with a configurable request-processing simulation.</p>' +
    '<div class="adv-card"><div id="adv-system-controls" class="adv-range-grid"></div>' +
    '<button type="button" id="adv-system-run">Run simulation</button>' +
    '<p id="adv-system-status" role="status" aria-live="polite"></p>' +
    '<div id="adv-system-results" class="adv-result-grid"></div>' +
    '<p>Illustrative 20-second workload with random arrivals, exponential service times, ' +
    'a bounded backend queue and a 12 ms cache-hit path. Results are simulated estimates.</p></div></div>';
  const contact = document.getElementById("contact");
  if (contact) contact.before(section);
  else (document.querySelector("main") || document.body).appendChild(section);

  const fields = [
    ["rps","Requests / second",20,300,10,140],
    ["replicas","Replicas",1,8,1,3],
    ["workers","Workers / replica",1,4,1,2],
    ["cachePercent","Cache hit rate (%)",0,90,5,50],
    ["serviceMs","Mean service time (ms)",30,300,10,100],
    ["queueLimit","Queue capacity",0,200,10,60]
  ];
  const controls = section.querySelector("#adv-system-controls");
  const inputs = {};
  for (const [key, label, min, max, step, value] of fields) {
    const wrap = document.createElement("label");
    const caption = document.createElement("span");
    const output = document.createElement("output");
    output.textContent = String(value);
    caption.textContent = label + " ";
    const input = document.createElement("input");
    input.type = "range"; input.min = min; input.max = max; input.step = step; input.value = value;
    input.addEventListener("input", () => { output.textContent = input.value; });
    caption.appendChild(output); wrap.append(caption, input); controls.appendChild(wrap);
    inputs[key] = input;
  }
  const results = section.querySelector("#adv-system-results");
  const status = section.querySelector("#adv-system-status");
  function show(title, result) {
    const card = document.createElement("article");
    card.className = "adv-metric-card";
    const heading = document.createElement("h3");
    heading.textContent = title; card.appendChild(heading);
    const metrics = [
      ["Accepted rate", result.acceptedRps.toFixed(1) + " req/s"],
      ["p50 latency", result.p50 === null ? "—" : result.p50.toFixed(1) + " ms"],
      ["p95 latency", result.p95 === null ? "—" : result.p95.toFixed(1) + " ms"],
      ["Rejected", result.rejectionPercent.toFixed(1) + "%"],
      ["Backend utilization", result.utilization.toFixed(1) + "%"],
      ["Cache hits", String(result.hits)]
    ];
    const dl = document.createElement("dl");
    for (const [label, value] of metrics) {
      const dt = document.createElement("dt"), dd = document.createElement("dd");
      dt.textContent = label; dd.textContent = value; dl.append(dt, dd);
    }
    card.appendChild(dl); results.appendChild(card);
  }
  function run() {
    const config = Object.fromEntries(Object.entries(inputs).map(([key, input]) => [key, Number(input.value)]));
    const baseline = { ...config, replicas:1, workers:2, cachePercent:0, queueLimit:30 };
    results.replaceChildren();
    show("Baseline · 1 replica, no cache", simulateLoad(baseline));
    show("Your configuration", simulateLoad(config));
    status.textContent = "Simulation complete. Both runs use the same arrival seed and service samples.";
  }
  section.querySelector("#adv-system-run").addEventListener("click", run);
  run();
}
