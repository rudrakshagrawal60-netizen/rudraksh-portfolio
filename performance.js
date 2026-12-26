(() => {
  "use strict";
  const slot = document.getElementById("px-performance-slot");
  if (!slot) return;
  const video = document.getElementById("bg-video");
  const videoSrc = video ? video.getAttribute("src") : null;
  let enabled = false;
  try { enabled = localStorage.getItem("portfolio-performance") === "on"; } catch (_) {}

  const row = document.createElement("div");
  row.className = "px-card px-mode";
  row.innerHTML = '<button type="button" id="px-performance-toggle"></button>' +
    '<p id="px-performance-status" role="status" aria-live="polite"></p>';
  slot.appendChild(row);
  const button = row.querySelector("button");
  const status = row.querySelector("p");

  function apply() {
    document.documentElement.classList.toggle("portfolio-performance", enabled);
    if (video && videoSrc) {
      if (enabled && video.hasAttribute("src")) {
        video.pause();
        video.removeAttribute("src");
        video.load();
      } else if (!enabled && !video.hasAttribute("src")) {
        video.setAttribute("src", videoSrc);
        video.load();
      }
    }
    button.textContent = enabled ? "Turn Performance Mode off" : "Turn Performance Mode on";
    button.setAttribute("aria-pressed", String(enabled));
    status.textContent = enabled
      ? "Performance Mode is on. Background video and decorative motion are hidden."
      : "Performance Mode is off. Full background effects are available.";
  }

  button.addEventListener("click", () => {
    enabled = !enabled;
    try { localStorage.setItem("portfolio-performance", enabled ? "on" : "off"); } catch (_) {}
    apply();
  });
  apply();
})();
