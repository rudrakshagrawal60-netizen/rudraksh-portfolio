(() => {
  const music = new Audio("./assets/portfolio-theme.wav");
  music.loop = true;
  music.volume = 0.35;
  music.preload = "metadata";

  function init() {
    const button = document.getElementById("synthToggleBtn");

    function updateButton() {
      if (!button) return;
      button.textContent = music.paused ? "▶ Play Music" : "⏸ Pause Music";
      button.setAttribute("aria-pressed", String(!music.paused));
    }

    if (button) {
      button.addEventListener("click", async (event) => {
        event.preventDefault();
        event.stopImmediatePropagation();

        if (!music.paused) {
          music.pause();
          return;
        }

        try {
          await music.play();
        } catch (error) {
          console.error("Audio playback error:", error);
          alert("Music load nahi hua. assets/portfolio-theme.wav check karo.");
        }
      }, true);
    }

    music.addEventListener("play", updateButton);
    music.addEventListener("pause", updateButton);
    updateButton();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();