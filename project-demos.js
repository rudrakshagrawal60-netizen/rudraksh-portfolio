(() => {
  "use strict";
  const slot = document.getElementById("px-demo-slot");
  if (!slot || document.getElementById("px-demos")) return;

  const projects = [
    {
      name: "ULTRON MARK LVII",
      description: "Screenshot-to-code workflow. Use a recording to show the input, generated code and preview.",
      file: "assets/demos/ultron-demo.mp4"
    },
    {
      name: "Apex Hunter",
      description: "3D racing game. Use a recording to show the menu, track selection and driving.",
      file: "assets/demos/apex-hunter-demo.mp4"
    }
  ];
  const card = document.createElement("div");
  card.id = "px-demos";
  card.className = "px-card";
  card.innerHTML = [
    '<h3>Project Demo Player</h3>',
    '<p>Select a project to see its walkthrough or play its recording.</p>',
    '<div class="px-demo-tabs" aria-label="Choose a project"></div>',
    '<p id="px-demo-description"></p>',
    '<div class="px-demo-actions"><button id="px-play-demo" type="button">Play project video</button>',
    '<a class="px-action" href="#projects">Go to projects</a></div>',
    '<video id="px-demo-video" controls playsinline preload="none" hidden></video>',
    '<p id="px-demo-status" role="status" aria-live="polite"></p>',
    '<label class="px-file-label" for="px-local-video">Preview a video from this device</label>',
    '<input id="px-local-video" type="file" accept="video/mp4,video/webm">',
    '<p class="px-note">Local previews stay in this browser session. To publish a recording, add the named MP4 to assets/demos/.</p>'
  ].join("");
  slot.appendChild(card);

  const tabs = card.querySelector(".px-demo-tabs");
  const video = card.querySelector("video");
  const status = card.querySelector("#px-demo-status");
  const fileInput = card.querySelector("#px-local-video");
  let selected = 0;
  let localURL = "";

  function clearVideo() {
    video.pause();
    video.removeAttribute("src");
    video.load();
    video.hidden = true;
    if (localURL) URL.revokeObjectURL(localURL);
    localURL = "";
    fileInput.value = "";
  }

  function select(index) {
    clearVideo();
    selected = index;
    card.querySelector("#px-demo-description").textContent = projects[index].description;
    status.textContent = "";
    Array.from(tabs.children).forEach((button, i) =>
      button.setAttribute("aria-pressed", String(i === index)));
  }

  function playSource(src) {
    video.hidden = false;
    video.src = src;
    status.textContent = "Loading video…";
    const playing = video.play();
    if (playing) playing.catch(() => {
      if (video.error) {
        status.textContent = "Video unavailable. Add the named MP4 in assets/demos/ or preview a local file.";
      } else {
        status.textContent = "Press Play on the video controls to start.";
      }
    });
  }

  projects.forEach((project, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = project.name;
    button.addEventListener("click", () => select(index));
    tabs.appendChild(button);
  });
  card.querySelector("#px-play-demo").addEventListener("click", () => {
    if (localURL) playSource(localURL);
    else playSource(projects[selected].file);
  });
  fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (!file) return;
    if (localURL) URL.revokeObjectURL(localURL);
    localURL = URL.createObjectURL(file);
    playSource(localURL);
  });
  video.addEventListener("playing", () => { status.textContent = "Playing."; });
  video.addEventListener("error", () => {
    if (video.hasAttribute("src")) {
      status.textContent = "Video unavailable. Check the MP4 path or choose a local recording.";
    }
  });
  select(0);
})();
