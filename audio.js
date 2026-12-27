// Continuous portfolio music playlist.
const AmbientInstrumental = (() => {
  const names = [
    ['aurora-drift','Aurora Drift'], ['copper-sunrise','Copper Sunrise'],
    ['velvet-terminal','Velvet Terminal'], ['cloud-garden','Cloud Garden'],
    ['blue-hour','Blue Hour'], ['silver-horizon','Silver Horizon'],
    ['circuit-pulse','Circuit Pulse'], ['monsoon-keys','Monsoon Keys'],
    ['quiet-orbit','Quiet Orbit'], ['golden-hour','Golden Hour']
  ];
  const tracks = names.map(([id,title]) => ({ id, title: title + ' · 10 min', src: './assets/theme-collection/' + id + '.mp3' }));
  const extras = [...(Array.isArray(window.PortfolioTenLegacy) ? window.PortfolioTenLegacy : []),
    ...(Array.isArray(window.PortfolioMusicTracks) ? window.PortfolioMusicTracks : [])];
  for (const item of extras) {
    if (!item || typeof item.id !== 'string' || typeof item.title !== 'string' || typeof item.src !== 'string' || tracks.some(t => t.id === item.id)) continue;
    try {
      const url = new URL(item.src, location.href);
      if (url.origin === location.origin && /^https?:$/.test(url.protocol)) tracks.push(item);
    } catch {}
  }
  const get = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const set = (key,value) => { try { localStorage.setItem(key,value); } catch {} };
  const audio = new Audio();
  audio.setAttribute('playsinline','');
  audio.preload = 'metadata';
  let mode = get('portfolio-ten-mode') || 'all';
  if (mode !== 'all' && !tracks.some(t => t.id === mode)) mode = 'all';
  let index = mode === 'all' ? 0 : tracks.findIndex(t => t.id === mode);
  let paused = get('portfolio-ten-paused') === 'true';
  const savedVolume = get('portfolio-music-volume');
  let volume = savedVolume === null ? 0.35 : Number(savedVolume);
  if (!Number.isFinite(volume)) volume = 0.35;
  volume = Math.max(0,Math.min(1,volume));
  let context, gain, frame = 0, button, fallback, status, select, initialized = false, localUrl;
  const bound = new WeakSet();
  audio.volume = 0;
  audio.src = tracks[index].src;
  const smooth = x => { x = Math.max(0,Math.min(1,x)); return x*x*(3-2*x); };
  function fade() {
    const time = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
    const left = Number.isFinite(audio.duration) ? Math.max(0,audio.duration-time) : Infinity;
    const level = volume * smooth(time/5) * smooth(left/10);
    if (gain) gain.gain.value = level;
    else audio.volume = level;
  }
  function tick() {
    fade();
    frame = !audio.paused && !audio.ended ? requestAnimationFrame(tick) : 0;
  }
  function graph() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!context && Context) {
      try {
        const ctx = new Context(), g = ctx.createGain();
        g.gain.value = 0;
        ctx.createMediaElementSource(audio).connect(g);
        g.connect(ctx.destination);
        context = ctx; gain = g; audio.volume = 1;
        ctx.addEventListener('statechange', update);
      } catch {}
    }
    if (context?.state === 'suspended') void context.resume().catch(() => {});
  }
  function note(message) { if (status) status.textContent = message; }
  function update() {
    const playing = !audio.paused && !audio.ended && context?.state !== 'suspended';
    for (const el of [button,fallback]) if (el) {
      el.textContent = playing ? 'Pause Music' : 'Play Music';
      el.setAttribute('aria-pressed',String(playing));
      el.classList.toggle('active',playing);
    }
    const visual = document.getElementById('audioVisualizer');
    if (visual) visual.classList.toggle('playing',playing);
  }
  async function start(byUser = false) {
    if (byUser) { paused = false; set('portfolio-ten-paused','false'); }
    if (paused) return;
    graph(); fade();
    try {
      await audio.play();
      note(context?.state === 'suspended' ? 'Press Play Music to enable audio.' : (localUrl ? 'Local preview' : tracks[index].title));
    } catch { note('Press Play Music to start audio.'); }
    update();
  }
  function stop(byUser = false) {
    if (byUser) { paused = true; set('portfolio-ten-paused','true'); }
    audio.pause(); update();
    if (byUser) note('Paused');
  }
  function toggle() { if (audio.paused || context?.state === 'suspended') void start(true); else stop(true); }
  function clearLocal() { if (localUrl) { URL.revokeObjectURL(localUrl); localUrl = null; } }
  function loadIndex(next, play) {
    audio.pause(); clearLocal();
    index = (next + tracks.length) % tracks.length;
    audio.src = tracks[index].src;
    note(tracks[index].title);
    if (play) void start(true);
    update();
  }
  function step(delta) {
    const playing = !audio.paused;
    if (mode !== 'all') { mode = 'all'; set('portfolio-ten-mode',mode); if (select) select.value = mode; }
    loadIndex(index + delta,playing);
  }
  function bindButton() {
    const el = document.getElementById('synthToggleBtn');
    if (el && !bound.has(el)) {
      button = el; bound.add(el);
      el.addEventListener('click', e => { e.preventDefault(); e.stopImmediatePropagation(); toggle(); }, true);
    }
    if (!button && !fallback && document.body) {
      fallback = document.createElement('button'); fallback.type = 'button';
      fallback.className = 'portfolio-music-fallback'; fallback.addEventListener('click',toggle);
      document.body.append(fallback);
    }
    if (fallback) fallback.hidden = Boolean(button);
    update();
  }
  function buildPanel() {
    const panel = document.createElement('div');
    panel.id = 'portfolioMusicSelector'; panel.className = 'portfolio-music-selector'; panel.hidden = true;
    panel.setAttribute('role','region'); panel.setAttribute('aria-label','Music themes');
    const opener = document.createElement('button'); opener.type = 'button'; opener.textContent = 'Themes';
    opener.className = 'portfolio-theme-toggle'; opener.setAttribute('aria-expanded','false'); opener.setAttribute('aria-controls',panel.id);
    opener.addEventListener('click',() => { panel.hidden = !panel.hidden; opener.setAttribute('aria-expanded',String(!panel.hidden)); });
    if (button) button.insertAdjacentElement('afterend',opener);
    else { opener.classList.add('portfolio-theme-toggle-fallback'); document.body.append(opener); }
    const label = document.createElement('label'); label.textContent = 'Playlist or theme';
    select = document.createElement('select');
    const all = document.createElement('option'); all.value = 'all'; all.textContent = 'All 10 themes · continuous'; select.append(all);
    for (const t of tracks) { const opt = document.createElement('option'); opt.value = t.id; opt.textContent = t.title; select.append(opt); }
    select.value = mode;
    select.addEventListener('change',() => {
      const playing = !audio.paused;
      mode = select.value; set('portfolio-ten-mode',mode);
      loadIndex(mode === 'all' ? 0 : tracks.findIndex(t => t.id === mode),playing);
    });
    label.append(select); panel.append(label);
    const controls = document.createElement('div'); controls.className = 'portfolio-theme-controls';
    for (const [name,fn] of [['Previous',()=>step(-1)],['Play / Pause',toggle],['Next',()=>step(1)]]) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.addEventListener('click',fn); controls.append(b);
    }
    panel.append(controls);
    const vl = document.createElement('label'); vl.textContent = 'Volume';
    const range = document.createElement('input'); range.type = 'range'; range.min = '0'; range.max = '1'; range.step = '0.01'; range.value = String(volume);
    range.addEventListener('input',() => { volume = Number(range.value); set('portfolio-music-volume',range.value); fade(); });
    vl.append(range); panel.append(vl);
    const fl = document.createElement('label'); fl.textContent = 'Preview your own audio';
    const file = document.createElement('input'); file.type = 'file'; file.accept = 'audio/*,.mp3,.wav,.m4a,.ogg';
    file.addEventListener('change',() => {
      if (!file.files?.[0]) return;
      audio.pause(); clearLocal(); localUrl = URL.createObjectURL(file.files[0]); audio.src = localUrl;
      void start(true);
    });
    fl.append(file); panel.append(fl);
    status = document.createElement('p'); status.setAttribute('role','status'); status.textContent = tracks[index].title; panel.append(status);
    document.body.append(panel);
  }
  function initAutoPlay() {
    if (initialized) { bindButton(); return; }
    initialized = true; bindButton(); buildPanel();
    if (!paused) void start();
  }
  audio.addEventListener('play',() => { update(); if (!frame) frame = requestAnimationFrame(tick); });
  audio.addEventListener('pause',() => { update(); if (frame) cancelAnimationFrame(frame); frame = 0; fade(); });
  audio.addEventListener('timeupdate',fade);
  audio.addEventListener('loadedmetadata',fade);
  audio.addEventListener('ended',() => {
    if (paused) return;
    if (localUrl) { audio.currentTime = 0; void start(); }
    else if (mode === 'all') loadIndex(index+1,true);
    else { audio.currentTime = 0; void start(); }
  });
  audio.addEventListener('error',() => { update(); note('Audio could not load. Choose another theme.'); });
  function unlock(e) {
    if (paused || e.target?.closest?.('#synthToggleBtn, .portfolio-music-fallback, .portfolio-music-selector, .portfolio-theme-toggle')) return;
    if (audio.paused || context?.state === 'suspended') void start();
  }
  window.addEventListener('pointerdown',unlock,{passive:true});
  window.addEventListener('keydown',unlock);
  return { initAutoPlay, start, stop, toggle, bindButton };
})();
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',AmbientInstrument.initAutoPlay,{once:true});
else AmbientInstrument.initAutoPlay();
window.addEventListener('load',AmbientInstrument.bindButton,{once:true});
