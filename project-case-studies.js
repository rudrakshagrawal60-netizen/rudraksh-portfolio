(() => {
  "use strict";
  if (document.getElementById("px3-cases")) return;
  const cases = [
    {
      title: "ULTRON MARK LVII",
      category: "AI / Developer Tools",
      problem: "Turning a UI screenshot into a useful starting point for code can take repeated manual work.",
      approach: "The project explores a screenshot-to-code workflow where a user supplies an image, reviews generated code and checks the resulting preview.",
      focus: "Explore the input, generation and preview stages. Review generated code before using it in a real project.",
      flow: ["Screenshot input", "Code generation", "Preview and review"],
      outcome: "A workflow for reviewing generated UI code during prototyping.",
      link: "https://github.com/rudrakshagrawal60-netizen/ULTRON-MARK-LVII",
      linkText: "View repository"
    },
    {
      title: "Apex Hunter",
      category: "3D Game",
      problem: "A racing game needs a clear driving experience and an easy way to enter a track.",
      approach: "Apex Hunter explores a 3D racing experience with a main menu, map selection and vehicle controls.",
      focus: "Explore how the menu, selected map and driving controls work together during a game session.",
      flow: ["Main menu", "Map selection", "Driving controls"],
      outcome: "A 3D racing experience with a menu and selectable maps.",
      link: "#projects",
      linkText: "Explore portfolio projects"
    }
  ];

  const section = document.createElement("section");
  section.id = "px3-cases";
  section.className = "px3";
  section.innerHTML = '<div class="px3-wrap"><p class="px3-kicker">Selected work</p>' +
    '<h2>Project Case Studies</h2><p>Explore the problem, approach and focus of each project.</p>' +
    '<div class="px3-tabs" aria-label="Choose a case study"></div>' +
    '<article class="px3-card" id="px3-case-panel"></article></div>';
  const contact = document.getElementById("contact");
  if (contact) contact.before(section);
  else (document.querySelector("main") || document.body).appendChild(section);

  const tabs = section.querySelector(".px3-tabs");
  const panel = section.querySelector("#px3-case-panel");

  function show(index) {
    const item = cases[index];
    panel.replaceChildren();
    const kicker = document.createElement("p");
    kicker.className = "px3-kicker";
    kicker.textContent = item.category;
    const title = document.createElement("h3");
    title.textContent = item.title;
    panel.append(kicker, title);
    for (const [label, text] of [["Problem", item.problem], ["Approach", item.approach], ["Outcome", item.outcome], ["What to explore", item.focus]]) {
      const heading = document.createElement("h4");
      heading.textContent = label;
      const paragraph = document.createElement("p");
      paragraph.textContent = text;
      panel.append(heading, paragraph);
    }
    const flowTitle = document.createElement("h4");
    flowTitle.textContent = "Project flow";
    const flow = document.createElement("ol");
    flow.className = "px3-flow";
    for (const step of item.flow) {
      const li = document.createElement("li");
      li.textContent = step;
      flow.appendChild(li);
    }
    panel.append(flowTitle, flow);
    const link = document.createElement("a");
    link.className = "px3-link";
    link.href = item.link;
    link.textContent = item.linkText;
    if (item.link.startsWith("https://")) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    panel.appendChild(link);
    Array.from(tabs.children).forEach((button, i) =>
      button.setAttribute("aria-pressed", String(i === index)));
  }

  cases.forEach((item, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = item.title;
    button.addEventListener("click", () => show(index));
    tabs.appendChild(button);
  });
  show(0);
})();
