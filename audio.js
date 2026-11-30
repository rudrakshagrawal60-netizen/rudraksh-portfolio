// audio.js - Automatic Background Instrumental Synth

const AmbientInstrumental = (() => {
  let ctx = null;
  let masterGain = null;
  let stepTimer = null;
  let retryTimer = null;
  let isPlaying = false;
  let userPaused = false;
  let stepIndex = 0;

  // Calm instrumental chord progression (Cmaj9 -> Am9 -> Fmaj7 -> G6)
  const chords = [
    [261.63, 329.63, 392.0, 493.88, 587.33],
    [220.0, 261.63, 329.63, 392.0, 493.88],
    [174.61, 220.0, 261.63, 349.23, 440.0],
    [196.0, 246.94, 293.66, 392.0, 440.0],
  ];

  // Soft instrumental melody notes
  const melody = [
    523.25, 659.25, 783.99, 587.33,
    440.0, 523.25, 659.25, 587.33,
    349.23, 440.0, 523.25, 659.25,
    392.0, 493.88, 587.33, 659.25,
  ];

  function ensureContext() {
    if (ctx) return ctx;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;

    ctx = new AudioContextClass();

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(1300, ctx.currentTime);

    masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);

    lowpass.connect(masterGain);
    masterGain.connect(ctx.destination);

    // Store lowpass node reference on masterGain for easy access
    masterGain._inputNode = lowpass;
    return ctx;
  }

  function playChord(frequencies, duration = 2.8) {
    if (!ctx || !masterGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    frequencies.forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.032, now + 0.55);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(masterGain._inputNode);

      osc.start(now);
      osc.stop(now + duration + 0.05);
    });
  }

  function playNote(freq, duration = 0.9) {
    if (!ctx || !masterGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.042, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(masterGain._inputNode);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  function stepLoop() {
    if (!isPlaying || !ctx || ctx.state !== 'running') return;
    const chord = chords[Math.floor(stepIndex / 4) % chords.length];
    if (stepIndex % 4 === 0) {
      playChord(chord, 2.85);
    }
    const note = melody[stepIndex % melody.length];
    playNote(note, 0.9);
    stepIndex++;
  }

  function getSynthButton() {
    return (
      document.getElementById('synthToggleBtn') ||
      Array.from(document.querySelectorAll('button')).find((btn) =>
        /synth/i.test(btn.textContent || '')
      )
    );
  }

  function syncButtonUI() {
    const btn = getSynthButton();
    if (!btn) return;
    btn.textContent = isPlaying ? 'Stop Synth' : 'Play Synth';
    btn.classList.toggle('active', isPlaying);
  }

  async function startPlayback(manualOverride = false) {
    if (userPaused && !manualOverride) return;
    if (manualOverride) userPaused = false;

    const audioCtx = ensureContext();
    if (!audioCtx) return;

    try {
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }
      if (audioCtx.state === 'running' && !isPlaying) {
        isPlaying = true;
        const now = audioCtx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.0001), now);
        masterGain.gain.exponentialRampToValueAtTime(0.85, now + 0.45);

        stepLoop();
        clearInterval(stepTimer);
        stepTimer = setInterval(stepLoop, 680);
        clearInterval(retryTimer);
        syncButtonUI();
      }
    } catch (_) {
      // Waiting for browser autoplay permission / gesture
    }
  }

  function stopPlayback(manualOverride = false) {
    if (manualOverride) userPaused = true;
    isPlaying = false;
    clearInterval(stepTimer);

    if (ctx && masterGain) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.0001), now);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
    }
    syncButtonUI();
  }

  function togglePlayback() {
    if (isPlaying) {
      stopPlayback(true);
    } else {
      startPlayback(true);
    }
  }

  function bindButton() {
    const btn = getSynthButton();
    if (btn && !btn.dataset.autoAudioBound) {
      btn.dataset.autoAudioBound = 'true';
      btn.addEventListener(
        'click',
        (event) => {
          event.preventDefault();
          event.stopPropagation();
          event.stopImmediatePropagation();
          togglePlayback();
        },
        true
      );
    }
    syncButtonUI();
  }

  function initAutoPlay() {
    bindButton();
    startPlayback(false);

    requestAnimationFrame(() => {
      if (!isPlaying && !userPaused) {
        startPlayback(false);
      }
    });

    clearInterval(retryTimer);
    retryTimer = setInterval(() => {
      if (isPlaying || userPaused) {
        clearInterval(retryTimer);
        return;
      }
      startPlayback(false);
    }, 700);

    const unlockEvents = [
      'pointerdown',
      'pointermove',
      'mousedown',
      'keydown',
      'touchstart',
      'scroll',
      'wheel',
    ];

    const handleUnlock = () => {
      if (!isPlaying && !userPaused) {
        startPlayback(false);
      }
      if (isPlaying || userPaused) {
        unlockEvents.forEach((ev) => window.removeEventListener(ev, handleUnlock));
      }
    };

    unlockEvents.forEach((ev) => {
      window.addEventListener(ev, handleUnlock, { passive: true });
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !isPlaying && !userPaused) {
        startPlayback(false);
      }
    });
  }

  return { initAutoPlay, startPlayback, stopPlayback, togglePlayback, bindButton };
})();

window.addEventListener('DOMContentLoaded', () => {
  AmbientInstrumental.initAutoPlay();
});

window.addEventListener('load', () => {
  AmbientInstrumental.bindButton();
  AmbientInstrumental.startPlayback(false);
});