/* Scroll effects for the existing RudrakshAI portfolio. */
(() => {
  'use strict';
  const story = document.getElementById('scroll-story');
  const hero = document.querySelector('.hero');
  const panel = story?.querySelector('.scroll-story-panel');
  const stageTitle = document.getElementById('scrollStageTitle');
  const stageText = document.getElementById('scrollStageText');
  const steps = story ? Array.from(story.querySelectorAll('.scroll-story-step')) : [];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let active = -1;
  let language = 'en';
  let storyNavLink = null;
  const originalText = new Map();
  if (story) {
    story.querySelectorAll('[data-story-hi]').forEach((el) => originalText.set(el, el.textContent));
  }

  function setStoryLanguage() {
    try { language = localStorage.getItem('portfolio-language') === 'hi' ? 'hi' : 'en'; } catch (_) {}
    originalText.forEach((english, el) => {
      el.textContent = language === 'hi' ? el.dataset.storyHi : english;
      el.lang = language;
    });
    if (storyNavLink) storyNavLink.textContent = language === 'hi' ? 'प्रोजेक्ट यात्रा' : 'Scroll Story';
    active = -1;
    schedule();
  }
  function showStage(index) {
    if (!panel || !steps[index] || index === active) return;
    active = index;
    panel.dataset.stage = String(index);
    steps.forEach((step, i) => step.classList.toggle('is-active', i === index));
    const step = steps[index];
    const title = step.querySelector('h3');
    const description = step.querySelector('p');
    if (stageTitle && title) stageTitle.textContent = title.textContent;
    if (stageText && description) stageText.textContent = description.textContent;
  }
  function update() {
    frame = 0;
    const height = window.innerHeight || 1;
    if (hero) {
      const rect = hero.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -rect.top / Math.max(rect.height, 1)));
      hero.style.setProperty('--hero-progress', motion.matches ? '0' : String(progress));
    }
    if (!story || !steps.length) return;
    const rect = story.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, (height * .48 - rect.top) / Math.max(rect.height, 1)));
    story.style.setProperty('--story-progress', String(progress));
    const center = height * .48;
    let nearest = 0;
    let distance = Infinity;
    steps.forEach((step, index) => {
      const bounds = step.getBoundingClientRect();
      const d = Math.abs(bounds.top + bounds.height / 2 - center);
      if (d < distance) { distance = d; nearest = index; }
    });
    showStage(nearest);
  }
  function schedule() {
    if (!frame) frame = window.requestAnimationFrame(update);
  }

  document.querySelectorAll('.project-card .project-banner').forEach((banner) => {
    banner.classList.add('scroll-project-banner');
  });
  const nav = document.getElementById('navLinks');
  if (nav && story && !nav.querySelector('a[href="#scroll-story"]')) {
    const li = document.createElement('li');
    const link = document.createElement('a');
    link.href = '#scroll-story';
    link.textContent = 'Scroll Story';
    link.addEventListener('click', () => nav.classList.remove('open'));
    li.append(link);
    nav.append(li);
    storyNavLink = link;
  }
  document.querySelectorAll('[data-v4-language]').forEach((button) => {
    button.addEventListener('click', () => queueMicrotask(setStoryLanguage));
  });
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  motion.addEventListener?.('change', schedule);
  setStoryLanguage();
})();