import { AGENT_TASKS, agentTrace } from "./portfolio-advanced-core.mjs";

if (!document.getElementById("adv-agent")) {
  const section = document.createElement("section");
  section.id = "adv-agent";
  section.className = "adv-lab";
  section.innerHTML = '<div class="adv-wrap"><p class="adv-kicker">Advanced lab</p>' +
    '<h2>AI Agent Workflow Simulator</h2>' +
    '<p>Explore a bounded local workflow with planning, a tool, validation and a retry.</p>' +
    '<div class="adv-card"><div class="adv-controls"><label>Task <select id="adv-agent-task"></select></label>' +
    '<label class="adv-check"><input id="adv-agent-fault" type="checkbox"> Inject one validation fault</label></div>' +
    '<div class="adv-controls"><button type="button" id="adv-agent-next">Next step</button>' +
    '<button type="button" id="adv-agent-run">Run all</button><button type="button" id="adv-agent-reset">Reset</button></div>' +
    '<p id="adv-agent-status" role="status" aria-live="polite"></p>' +
    '<ol id="adv-agent-log" class="adv-log"></ol><pre id="adv-agent-output" hidden></pre></div></div>';
  const contact = document.getElementById("contact");
  if (contact) contact.before(section);
  else (document.querySelector("main") || document.body).appendChild(section);

  const get = id => section.querySelector("#adv-agent-" + id);
  const task = get("task"), fault = get("fault");
  for (const [key, title] of Object.entries(AGENT_TASKS)) {
    const option = document.createElement("option");
    option.value = key; option.textContent = title; task.appendChild(option);
  }
  let trace = [], count = 0;
  function render() {
    const log = get("log"), output = get("output");
    log.replaceChildren();
    for (const step of trace.slice(0, count)) {
      const item = document.createElement("li");
      const stage = document.createElement("strong");
      stage.textContent = step.stage + " · ";
      item.append(stage, document.createTextNode(step.message));
      log.appendChild(item);
    }
    const current = trace[count - 1];
    const hasOutput = current && current.output !== null;
    output.hidden = !hasOutput;
    output.textContent = hasOutput ? JSON.stringify(current.output, null, 2) : "";
    get("status").textContent = "Step " + count + " / " + trace.length +
      (count === trace.length ? " · Complete" : "");
    get("next").disabled = count >= trace.length;
    get("run").disabled = count >= trace.length;
  }
  function reset() { trace = agentTrace(task.value, fault.checked); count = 0; render(); }
  task.addEventListener("change", reset);
  fault.addEventListener("change", reset);
  get("reset").addEventListener("click", reset);
  get("next").addEventListener("click", () => { count = Math.min(trace.length, count + 1); render(); });
  get("run").addEventListener("click", () => { count = trace.length; render(); });
  reset();
}
