// Portfolio background music. Place the WAV at assets/portfolio-theme.wav.
const AmbientInstrumental = (() => {
  const track = new Audio();
  track.setAttribute('playsinline', '');
  track.loop = true;
  track.preload = 'none';
  track.volume = 0.35;
  track.src = './assets/portfolio-theme.wav';
  let userStopped = false;
  let button = null;
  let fallback = null;

  function updateUI() {
    const playing = !track.paused && !track.ended;
    if (button) {
      button.textContent = playing ? 'Pause Music' : 'Play Music';
      button.classList.toggle('active', playing);
      button.setAttribute('aria-pressed', String(playing));
    }
    if (fallback) {
      fallback.textContent = playing ? 'Pause Music' : 'Play Music';
      fallback.setAttribute('aria-pressed', String(playing));
    }
    document.getElementById('audioVisualizer')?.classList.toggle('playing', playing);
  }

  async function start(byUser = false) {
    if (byUser) userStopped = false;
    if (userStopped) return;
    try {
      await track.play();
    } catch (_) {
      // Browsers may block autoplay. The Play Music button remains available.
    }
    updateUI();
  }

  function stop(byUser = false) {
    if (byUser) userStopped = true;
    track.pause();
    updateUI();
  }

  function toggle() {
    if (track.paused) start(true);
    else stop(true);
  }

  function syncFallback() {
    const needsFallback = !button || button.getClientRects().length === 0;
    if (needsFallback && !fallback) {
      fallback = document.createElement('button');
      fallback.type = 'button';
      fallback.setAttribute('aria-label', 'Toggle background music');
      Object.assign(fallback.style, {
        position: 'fixed', bottom: '16px', left: '16px', zIndex: '90',
        padding: '9px 14px', borderRadius: '20px', border: '1px solid #64748b',
        background: '#111827', color: '#ffffff', cursor: 'pointer'
      });
      fallback.addEventListener('click', toggle);
      document.body.append(fallback);
    }
    if (fallback) fallback.hidden = !needsFallback;
    updateUI();
  }

  function bindButton() {
    const next = document.getElementById('synthToggleBtn');
    if (next && next !== button) {
      button = next;
      button.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
        toggle();
      }, true);
    }
    syncFallback();
  }

  function initAutoPlay() {
    bindButton();
    window.addEventListener('resize', syncFallback);
    new MutationObserver(syncFallback).observe(document.body, {
      attributes: true, attributeFilter: ['class']
    });
    start(false);
  }

  track.addEventListener('play', updateUI);
  track.addEventListener('pause', updateUI);
  track.addEventListener('error', () => {
    updateUI();
    if (button) button.title = 'Music could not load. Check assets/portfolio-theme.wav.';
  });

  return { initAutoPlay, start, stop, toggle, bindButton };
})();

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', AmbientInstrumental.initAutoPlay, { once: true });
} else {
  AmbientInstrumental.initAutoPlay();
}