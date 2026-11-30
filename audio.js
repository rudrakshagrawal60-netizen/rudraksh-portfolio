// audio.js - Automatic Ambient Instrumental Loop (No Button Required)
const AmbientInstrumental = (() => {
  let ctx = null;
  let masterGain = null;
  let intervalId = null;
  let retryTimer = null;
  let isPlaying = false;
  let manualStopped = false;
  let stepIndex = 0;

  // Calm instrumental chord progression (Cmaj9 -> Am9 -> Fmaj7 -> G6)
  const progression = [
    [261.63, 329.63, 392.0, 493.88, 587.33],
    [220.0, 261.63, 329.63, 392.0, 493.88],
    [174.61, 220.0, 261.63, 349.23, 440.0],
    [196.0, 246.94, 293.66, 392.0, 440.0],
  ];

  // Soft instrumental lead notes
  const melodyNotes = [
    523.25, 659.25, 783.99, 587.33,
    440.0, 523.25, 659.25, 587.33,
    349.23, 440.0, 523.25, 659.25,
    392.0, 493.88, 587.33, 659.25,
  ];

  function initAudio() {
    if (ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    ctx = new AudioCtx();

    masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, ctx.currentTime);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1350, ctx.currentTime);

    masterGain.connect(filter);
    filter.connect(ctx.destination);
  }

  function playPadChord(notes, duration = 2.7) {
    if (!ctx || !masterGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    notes.forEach((freq) => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.exponentialRampToValueAtTime(0.032, now + 0.55);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(noteGain);
      noteGain.connect(masterGain);

      osc.start(now);
      osc.stop(now + duration + 0.05);
    });
  }

  function playPluckNote(freq, duration = 0.85) {
    if (!ctx || !masterGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.04, now + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    env.connect(masterGain);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  function tick() {
    if (!isPlaying || !ctx || ctx.state !== 'running') return;
    const chordIdx = Math.floor(stepIndex / 4) % progression.length;
    if (stepIndex % 4 === 0) {
      playPadChord(progression[chordIdx], 2.8);
    }
    const leadFreq = melodyNotes[stepIndex % melodyNotes.length];
    playPluckNote(leadFreq, 0.9);
    stepIndex++;
  }

  function findSynthButton() {
    return (
      document.getElementById('synthToggleBtn') ||
      Array.from(document.querySelectorAll('button')).find((b) =>
        /synth/i.test(b.textContent || '')
      )
    );
  }

  function updateButtonUI() {
    const btn = findSynthButton();
    if (!btn) return;
    const label = btn.textContent || '';
    if (isPlaying) {
      btn.textContent = label.includes('⏸') || label.includes('⏹') ? '⏸ Stop Synth' : 'Stop Synth';
      btn.classList.add('active');
    } else {
      btn.textContent = label.includes('⏸') || label.includes('⏹') ? '▶ Play Synth' : 'Play Synth';
      btn.classList.remove('active');
    }
  }

  async function start(forceByUser = false) {
    if (manualStopped && !forceByUser) return;
    if (forceByUser) manualStopped = false;

    try {
      initAudio();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      if (ctx.state === 'running' && !isPlaying) {
        isPlaying = true;
        masterGain.gain.cancelScheduledValues(ctx.currentTime);
        masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.001), ctx.currentTime);
        masterGain.gain.exponentialRampToValueAtTime(0.85, ctx.currentTime + 0.5);

        tick();
        clearInterval(intervalId);
        intervalId = setInterval(tick, 680);
        clearInterval(retryTimer);
        updateButtonUI();
      }
    } catch (_) {
      // Browser autoplay restriction until user gesture
    }
  }

  function stop(byUser = false) {
    if (byUser) manualStopped = true;
    isPlaying = false;
    clearInterval(intervalId);
    if (ctx && masterGain) {
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.001), ctx.currentTime);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
    }
    updateButtonUI();
  }

  function toggle() {
    if (isPlaying) {
      stop(true);
    } else {
      start(true);
    }
  }

  function autoStartForever() {
    start(false);

    clearInterval(retryTimer);
    retryTimer = setInterval(() => {
      if (!isPlaying && !manualStopped) {
        start(false);
      } else if (isPlaying || manualStopped) {
        clearInterval(retryTimer);
      }
    }, 800);

    const events = ['pointerdown', 'pointermove', 'scroll', 'wheel', 'keydown', 'touchstart', 'mousemove'];
    const onActivity = () => {
      if (!isPlaying && !manualStopped) {
        start(false);
      }
      if (isPlaying || manualStopped) {
        events.forEach((ev) => window.removeEventListener(ev, onActivity));
      }
    };

    events.forEach((ev) => {
      window.addEventListener(ev, onActivity, { passive: true });
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !isPlaying && !manualStopped) {
        start(false);
      }
    });
  }

  function bindControls() {
    const btn = findSynthButton();
    if (btn && !btn.dataset.audioBound) {
      btn.dataset.audioBound = 'true';
      btn.addEventListener(
        'click',
        (e) => {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          toggle();
        },
        true
      );
    }
    updateButtonUI();
  }

  return { start, stop, toggle, autoStartForever, bindControls };
})();

window.addEventListener('DOMContentLoaded', () => {
  AmbientInstrumental.bindControls();
  AmbientInstrumental.autoStartForever();
});

window.addEventListener('load', () => {
  AmbientInstrumental.bindControls();
  AmbientInstrumental.start(false);
});