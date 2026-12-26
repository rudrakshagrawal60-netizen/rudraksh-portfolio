(() => {
  "use strict";

  const video = document.getElementById("bg-video");
  if (!video) return;

  const motion = matchMedia("(prefers-reduced-motion: reduce)");

  video.muted = true;
  video.pause();

  let target = 0;
  let frame = 0;
  let timer = 0;
  let lastSeek = 0;

  const SEEK_INTERVAL = 50;

  function seek() {
    if (
      motion.matches ||
      video.seeking ||
      video.readyState < 1 ||
      !Number.isFinite(video.duration)
    ) return;

    if (Math.abs(video.currentTime - target) < 0.05) return;
    if (timer) return;

    const wait = SEEK_INTERVAL - (performance.now() - lastSeek);

    if (wait > 0) {
      timer = setTimeout(() => {
        timer = 0;
        seek();
      }, wait);
      return;
    }

    lastSeek = performance.now();
    video.currentTime = target;
  }

  function update() {
    frame = 0;

    const root = document.scrollingElement;
    const maxScroll = root.scrollHeight - window.innerHeight;

    const progress = maxScroll > 0
      ? Math.max(0, Math.min(1, window.scrollY / maxScroll))
      : 0;

    if (Number.isFinite(video.duration)) {
      target = progress * Math.max(0, video.duration - 0.05);
      seek();
    }
  }

  function schedule() {
    if (!frame) {
      frame = requestAnimationFrame(update);
    }
  }

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("load", schedule);
  video.addEventListener("loadedmetadata", schedule);
  video.addEventListener("seeked", seek);
  motion.addEventListener("change", schedule);

  schedule();
})();