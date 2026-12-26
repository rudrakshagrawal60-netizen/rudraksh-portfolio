import { REVIEW_TITLES, reviewDetails, runReview } from "./portfolio-advanced-core.mjs";

if (!document.getElementById("adv-review")) {
  const section = document.createElement("section");
  section.id = "adv-review";
  section.className = "adv-lab";
  section.innerHTML = '<div class="adv-wrap"><p class="adv-kicker">Advanced lab</p>' +
    '<h2>Code Review Lab</h2><p>Inspect two fixed implementations and run their bundled test cases.</p>' +
    '<div class="adv-card"><div class="adv-controls"><label>Review <select id="adv-review-case"></select></label></div>' +
    '<p id="adv-review-issue"></p><div class="adv-code-grid">' +
    '<div><h3>Before</h3><pre id="adv-review-before"></pre></div>' +
    '<div><h3>After</h3><pre id="adv-review-after"></pre></div></div>' +
    '<p id="adv-review-fix"></p><div class="adv-controls">' +
    '<button type="button" id="adv-review-run-before">Test before</button>' +
    '<button type="button" id="adv-review-run-after">Test after</button></div>' +
    '<p id="adv-review-status" role="status" aria-live="polite"></p><ul id="adv-review-results"></ul></div></div>';
  const contact = document.getElementById("contact");
  if (contact) contact.before(section);
  else (document.querySelector("main") || document.body).appendChild(section);

  const get = id => section.querySelector("#adv-review-" + id);
  const select = get("case");
  for (const [key, title] of Object.entries(REVIEW_TITLES)) {
    const option = document.createElement("option");
    option.value = key; option.textContent = title; select.appendChild(option);
  }
  function show() {
    const review = reviewDetails(select.value);
    get("issue").textContent = "Review finding · " + review.issue;
    get("fix").textContent = "Suggested change · " + review.fix;
    get("before").textContent = review.before;
    get("after").textContent = review.after;
    get("status").textContent = "Choose a version to run its fixed tests.";
    get("results").replaceChildren();
  }
  function format(value) {
    if (Number.isNaN(value)) return "NaN";
    return value === undefined ? "undefined" : JSON.stringify(value);
  }
  function run(version) {
    const results = runReview(select.value, version);
    const passed = results.filter(test => test.passed).length;
    get("status").textContent = version + ": " + passed + " / " + results.length + " tests passed.";
    const list = get("results"); list.replaceChildren();
    for (const test of results) {
      const item = document.createElement("li");
      item.className = test.passed ? "adv-pass" : "adv-fail";
      item.textContent = (test.passed ? "PASS" : "FAIL") + " · " + test.label +
        " · expected " + format(test.expected) + ", got " + format(test.actual);
      list.appendChild(item);
    }
  }
  select.addEventListener("change", show);
  get("run-before").addEventListener("click", () => run("before"));
  get("run-after").addEventListener("click", () => run("after"));
  show();
}
