import { trainLogistic, explainPrediction } from "./portfolio-labs-core.mjs";

if (!document.getElementById("plab-ml-explain")) {
  const section = document.createElement("section");
  section.id = "plab-ml-explain";
  section.className = "plab";
  section.innerHTML = '<div class="plab-wrap"><p class="plab-kicker">Model inspection</p>' +
    '<h2>ML Model Explainability</h2>' +
    '<p>A separate logistic regression demo trained on synthetic examples in your browser.</p>' +
    '<div class="plab-card"><div class="plab-controls">' +
    '<label>Feature 1 <output id="plab-ex-x-out">50</output>' +
    '<input type="range" id="plab-ex-x" min="0" max="100" value="55"></label>' +
    '<label>Feature 2 <output id="plab-ex-y-out">60</output>' +
    '<input type="range" id="plab-ex-y" min="0" max="100" value="60"></label>' +
    '<button type="button" id="plab-ex-reset">Reset inputs</button></div>' +
    '<p id="plab-ex-result" role="status" aria-live="polite"></p>' +
    '<h3>Contribution breakdown</h3>' +
    '<p>Positive terms increase the log-odds of Class B. Negative terms decrease them.</p>' +
    '<div id="plab-ex-terms"></div><p id="plab-ex-equation"></p>' +
    '<p>Each feature is centered at 50 and scaled by 25. This is a model explanation, not a causal claim.</p>' +
    '</div></div>';
  const contact = document.getElementById("contact");
  if (contact) contact.before(section);
  else (document.querySelector("main") || document.body).appendChild(section);

  const get = id => section.querySelector("#plab-ex-" + id);
  const x = get("x"), y = get("y"), weights = trainLogistic();
  const labels = ["Bias", "Feature 1", "Feature 2"];
  const signed = value => (value >= 0 ? "+" : "") + value.toFixed(3);

  function update() {
    const result = explainPrediction(weights, Number(x.value), Number(y.value));
    get("x-out").textContent = x.value;
    get("y-out").textContent = y.value;
    get("result").textContent = "Class " + (result.probability >= .5 ? "B" : "A") +
      " · P(B): " + (100 * result.probability).toFixed(1) + "%";
    const container = get("terms");
    container.replaceChildren();
    const scale = Math.max(1, ...result.terms.map(Math.abs));
    result.terms.forEach((value, i) => {
      const row = document.createElement("div");
      row.className = "plab-term";
      const label = document.createElement("span");
      label.textContent = labels[i];
      const track = document.createElement("div");
      track.className = "plab-term-track";
      track.setAttribute("aria-hidden", "true");
      const bar = document.createElement("span");
      bar.className = value < 0 ? "negative" : "positive";
      const width = Math.abs(value) / scale * 50;
      bar.style.width = width + "%";
      bar.style.left = (value < 0 ? 50 - width : 50) + "%";
      track.appendChild(bar);
      const number = document.createElement("strong");
      number.textContent = signed(value);
      row.append(label, track, number);
      container.appendChild(row);
    });
    get("equation").textContent = "Log-odds = " + result.terms.map(signed).join(" ") +
      " = " + signed(result.logOdds) + " (rounded).";
  }
  x.addEventListener("input", update);
  y.addEventListener("input", update);
  get("reset").addEventListener("click", () => { x.value = 55; y.value = 60; update(); });
  update();
}
