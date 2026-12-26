import { GRAPH, sortSteps, graphSteps, recursionSteps } from "./portfolio-labs-core.mjs";

if (!document.getElementById("plab-dsa")) {
  const section = document.createElement("section");
  section.id = "plab-dsa";
  section.className = "plab";
  section.innerHTML = '<div class="plab-wrap"><p class="plab-kicker">Interactive labs</p>' +
    '<h2>DSA Visualizer</h2><p>Step through sorting, graph traversal and recursion.</p>' +
    '<div class="plab-card"><div class="plab-controls">' +
    '<label>Algorithm <select id="plab-algorithm">' +
    '<option value="bubble">Bubble sort</option><option value="insertion">Insertion sort</option>' +
    '<option value="bfs">Breadth-first search</option><option value="dfs">Depth-first search</option>' +
    '<option value="factorial">Factorial recursion</option></select></label>' +
    '<button type="button" id="plab-random">Randomize array</button>' +
    '<label id="plab-depth-label" hidden>Factorial n <input id="plab-depth" type="number" min="0" max="6" value="4"></label>' +
    '</div><div id="plab-visual" class="plab-visual"></div>' +
    '<div class="plab-controls"><button type="button" id="plab-prev">Previous</button>' +
    '<button type="button" id="plab-play">Play</button><button type="button" id="plab-next">Next</button>' +
    '<button type="button" id="plab-reset">Reset</button></div>' +
    '<label class="plab-step-label">Step <input type="range" id="plab-step" min="0" value="0"></label>' +
    '<p id="plab-note" role="status" aria-live="polite"></p></div></div>';
  const contact = document.getElementById("contact");
  if (contact) contact.before(section);
  else (document.querySelector("main") || document.body).appendChild(section);

  const get = id => section.querySelector("#plab-" + id);
  const algorithm = get("algorithm"), visual = get("visual"), slider = get("step");
  const play = get("play"), depth = get("depth"), note = get("note");
  let values = [42,18,65,27,51,9], steps = [], index = 0, timer = 0;

  function stop() {
    if (timer) clearInterval(timer);
    timer = 0;
    play.textContent = "Play";
  }
  function graphView(step) {
    const pos = { A:[48,110], B:[132,55], C:[132,172], D:[235,30], E:[236,111], F:[311,170] };
    let svg = '<svg viewBox="0 0 360 220" role="img" aria-label="Graph traversal">';
    for (const [a, neighbors] of Object.entries(GRAPH)) {
      for (const b of neighbors) {
        if (a >= b) continue;
        svg += '<line x1="' + pos[a][0] + '" y1="' + pos[a][1] + '" x2="' + pos[b][0] +
          '" y2="' + pos[b][1] + '" stroke="#64748b" stroke-width="2"/>';
      }
    }
    for (const [node, [x,y]] of Object.entries(pos)) {
      const fill = node === step.current ? "#fbbf24" : step.visited.includes(node) ? "#2dd4bf"
        : step.pending.includes(node) ? "#a78bfa" : "#334155";
      const ink = fill === "#334155" ? "#f8fafc" : "#0f172a";
      svg += '<circle cx="' + x + '" cy="' + y + '" r="17" fill="' + fill +
        '" stroke="#cbd5e1"/><text x="' + x + '" y="' + (y+5) +
        '" text-anchor="middle" fill="' + ink + '" font-weight="700">' + node + '</text>';
    }
    return svg + '</svg><p>Visited: ' + (step.visited.join(", ") || "—") +
      ' · Queue / stack: ' + (step.pending.join(", ") || "—") + '</p>';
  }
  function render() {
    const step = steps[index];
    if (!step) return;
    visual.replaceChildren();
    if (step.kind === "array") {
      const bars = document.createElement("div");
      bars.className = "plab-bars";
      const max = Math.max(...step.values, 1);
      step.values.forEach((v, i) => {
        const bar = document.createElement("div");
        bar.className = "plab-bar" + (step.active.includes(i) ? " active" : "") +
          (step.sorted.includes(i) ? " sorted" : "");
        bar.style.height = Math.max(12, 140 * v / max) + "px";
        bar.textContent = String(v);
        bars.appendChild(bar);
      });
      visual.appendChild(bars);
    } else if (step.kind === "graph") {
      visual.innerHTML = graphView(step);
    } else {
      const stack = document.createElement("div");
      stack.className = "plab-stack";
      const title = document.createElement("p");
      title.textContent = "Call stack (top first)";
      stack.appendChild(title);
      for (const n of [...step.stack].reverse()) {
        const item = document.createElement("div");
        item.textContent = "factorial(" + n + ")";
        stack.appendChild(item);
      }
      if (!step.stack.length) {
        const done = document.createElement("p");
        done.textContent = "Stack empty · Result: " + step.result;
        stack.appendChild(done);
      }
      visual.appendChild(stack);
    }
    slider.value = String(index);
    get("prev").disabled = index === 0;
    get("next").disabled = index === steps.length - 1;
    note.textContent = "Step " + (index + 1) + " / " + steps.length + " · " + step.note;
  }
  function rebuild() {
    stop();
    const mode = algorithm.value;
    const sorting = mode === "bubble" || mode === "insertion";
    get("random").hidden = !sorting;
    get("depth-label").hidden = mode !== "factorial";
    const n = Math.max(0, Math.min(6, Math.trunc(Number(depth.value) || 0)));
    depth.value = String(n);
    steps = sorting ? sortSteps(values, mode)
      : mode === "factorial" ? recursionSteps(n) : graphSteps(mode);
    index = 0;
    slider.max = String(steps.length - 1);
    render();
  }
  algorithm.addEventListener("change", rebuild);
  depth.addEventListener("change", rebuild);
  get("random").addEventListener("click", () => {
    values = Array.from({length:6}, () => 10 + Math.floor(Math.random() * 80));
    rebuild();
  });
  get("prev").addEventListener("click", () => { stop(); index = Math.max(0,index-1); render(); });
  get("next").addEventListener("click", () => { stop(); index = Math.min(steps.length-1,index+1); render(); });
  get("reset").addEventListener("click", () => { stop(); index = 0; render(); });
  slider.addEventListener("input", () => { stop(); index = Number(slider.value); render(); });
  play.addEventListener("click", () => {
    if (timer) { stop(); return; }
    if (index >= steps.length - 1) index = 0;
    render();
    play.textContent = "Pause";
    timer = setInterval(() => {
      if (index < steps.length - 1) { index++; render(); }
      if (index >= steps.length - 1) stop();
    }, 600);
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) stop();
    });
    observer.observe(section);
  }
  rebuild();
}
