if (!document.getElementById("plab-test-reports")) {
  const section = document.createElement("section");
  section.id = "plab-test-reports";
  section.className = "plab";
  section.innerHTML = '<div class="plab-wrap"><p class="plab-kicker">Quality checks</p>' +
    '<h2>Project Test Reports</h2><p>Results from the latest published Node test report.</p>' +
    '<div class="plab-card"><button type="button" id="plab-report-refresh">Reload report</button>' +
    '<p id="plab-report-status" role="status" aria-live="polite"></p>' +
    '<div id="plab-report-data"></div></div></div>';
  const contact = document.getElementById("contact");
  if (contact) contact.before(section);
  else (document.querySelector("main") || document.body).appendChild(section);

  const status = section.querySelector("#plab-report-status");
  const data = section.querySelector("#plab-report-data");
  const refresh = section.querySelector("#plab-report-refresh");
  async function load() {
    refresh.disabled = true;
    status.textContent = "Loading report…";
    data.replaceChildren();
    try {
      const response = await fetch("./assets/test-reports/portfolio-tests.json", { cache: "no-store" });
      if (!response.ok) throw new Error("Report unavailable");
      const report = await response.json();
      if (!["passed","failed","incomplete"].includes(report.status) || !report.counts ||
          !Number.isFinite(Date.parse(report.generatedAt))) throw new Error("Invalid report");
      status.textContent = "Report status: " + report.status.toUpperCase();
      const grid = document.createElement("div");
      grid.className = "plab-report-grid";
      for (const [key, label] of [["tests","Tests"],["pass","Passed"],["fail","Failed"],
        ["skipped","Skipped"],["cancelled","Cancelled"],["todo","Todo"]]) {
        const value = report.counts[key];
        const card = document.createElement("div");
        const number = document.createElement("strong");
        number.textContent = Number.isFinite(value) ? String(value) : "—";
        const caption = document.createElement("span");
        caption.textContent = label;
        card.append(number, caption); grid.appendChild(card);
      }
      const meta = document.createElement("p");
      meta.textContent = "Generated " + new Date(report.generatedAt).toLocaleString() +
        " · Scope: tests/ directory · " + (Number(report.testFiles) || 0) + " test files.";
      data.append(grid, meta);
    } catch (_) {
      status.textContent = "No readable report yet. Run: node tools/generate-portfolio-test-report.mjs";
    } finally {
      refresh.disabled = false;
    }
  }
  refresh.addEventListener("click", load);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect(); load();
      }
    }, { rootMargin: "150px" });
    observer.observe(section);
  } else load();
}
