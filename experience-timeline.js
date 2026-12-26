(() => {
  "use strict";
  if (document.getElementById("px3-timeline")) return;
  const entries = [
    {
      period: "2025–2029 (expected)", type: "Education",
      title: "B.Tech Computer Science and Engineering",
      org: "GLA University, Mathura",
      detail: "Studying computer science, algorithms and software development."
    },
    {
      period: "Campus leadership", type: "Leadership",
      title: "Head Class Representative",
      org: "GLA University",
      detail: "Coordinating with fellow class representatives on academic updates and student communication."
    },
    {
      period: "Campus leadership", type: "Leadership",
      title: "Google Student Ambassador",
      org: "Campus programme",
      detail: "Supporting student engagement with developer and AI learning activities."
    },
    {
      period: "E-Summit 2027 cohort", type: "Leadership",
      title: "Campus Ambassador",
      org: "E-Summit IIT Roorkee",
      detail: "Supported student outreach for E-Summit competitions and registrations."
    }
  ];
  const section = document.createElement("section");
  section.id = "px3-timeline";
  section.className = "px3";
  section.innerHTML = '<div class="px3-wrap"><p class="px3-kicker">My journey</p>' +
    '<h2>Education &amp; Experience Timeline</h2><p>Explore education and campus leadership.</p>' +
    '<div class="px3-tabs" aria-label="Filter timeline"></div><div class="px3-timeline-list"></div></div>';
  const contact = document.getElementById("contact");
  if (contact) contact.before(section);
  else (document.querySelector("main") || document.body).appendChild(section);

  const tabs = section.querySelector(".px3-tabs");
  const list = section.querySelector(".px3-timeline-list");
  function render(filter) {
    list.replaceChildren();
    for (const entry of entries.filter(item => filter === "All" || item.type === filter)) {
      const card = document.createElement("article");
      card.className = "px3-card px3-timeline-entry";
      for (const [tag, className, text] of [
        ["p", "px3-kicker", entry.period + " · " + entry.type],
        ["h3", "", entry.title], ["h4", "", entry.org], ["p", "", entry.detail]
      ]) {
        const element = document.createElement(tag);
        element.className = className;
        element.textContent = text;
        card.appendChild(element);
      }
      list.appendChild(card);
    }
    Array.from(tabs.children).forEach(button =>
      button.setAttribute("aria-pressed", String(button.textContent === filter)));
  }

  for (const filter of ["All", "Education", "Leadership"]) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = filter;
    button.addEventListener("click", () => render(filter));
    tabs.appendChild(button);
  }
  render("All");
})();
