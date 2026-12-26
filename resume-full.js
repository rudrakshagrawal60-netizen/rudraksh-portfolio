(() => {
  'use strict';
  const sheet = document.getElementById('printableResume');
  if (!sheet || sheet.dataset.fullResumeReady) return;
  sheet.dataset.fullResumeReady = 'true';
  const original = sheet.cloneNode(true);
  const text = node => (node?.textContent || '').replace(/\s+/g, ' ').trim();
  const key = value => String(value).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const make = (tag, value, cls) => {
    const node = document.createElement(tag);
    if (value) node.textContent = value;
    if (cls) node.className = cls;
    return node;
  };
  const find = (root, selector) => root.querySelector(selector);
  const all = (root, selector) => [...root.querySelectorAll(selector)];
  const oldBlocks = all(original, '.res-block');
  const oldBlock = pattern => oldBlocks.find(b => pattern.test(text(find(b, 'h4'))));
  function section(title) {
    const block = make('div', '', 'res-block full-resume-section');
    block.append(make('h4', title));
    return block;
  }
  function entry(block, title, detail) {
    if (!title && !detail) return null;
    const item = make('div', '', 'full-resume-entry');
    if (title) item.append(make('h5', title));
    if (detail) item.append(make('p', detail));
    block.append(item);
    return item;
  }
  function safeLink(raw) {
    try {
      const url = new URL(raw, location.href);
      return ['https:', 'http:'].includes(url.protocol) ? url : null;
    } catch { return null; }
  }
  function build() {
    const fragment = document.createDocumentFragment();
    const header = find(original, '.res-header');
    if (header) {
      const copy = header.cloneNode(true);
      copy.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
      fragment.append(copy);
    }
    const summary = oldBlock(/summary|profile/i);
    if (summary) fragment.append(summary.cloneNode(true));

    const skills = section('Technical Skills');
    const groups = all(document, '.skill-card');
    const skillText = [];
    for (const group of groups) {
      const title = text(find(group, 'h3'));
      const tags = all(group, '.skill-tag').map(text).filter(Boolean);
      if (tags.length) {
        skillText.push(...tags);
        entry(skills, title, tags.join(' · '));
      }
    }
    const oldSkills = oldBlock(/skill/i);
    if (!groups.length && oldSkills) {
      fragment.append(oldSkills.cloneNode(true));
    } else {
      const extra = [];
      for (const p of oldSkills ? all(oldSkills, 'p') : []) {
        const copy = p.cloneNode(true);
        copy.querySelectorAll('strong').forEach(n => n.remove());
        for (const token of text(copy).split(',').map(s => s.trim()).filter(Boolean)) {
          if (!key(skillText.join(' ')).includes(key(token))) extra.push(token);
        }
      }
      if (extra.length) entry(skills, 'Additional skills', [...new Set(extra)].join(' · '));
      if (skills.children.length > 1) fragment.append(skills);
    }

    const projectSection = section('Projects');
    const titles = [];
    for (const card of all(document, '.project-card')) {
      const title = text(find(card, '.project-title') || find(card, 'h3'));
      const description = text(find(card, '.project-desc'));
      if (!title) continue;
      titles.push(key(title));
      const item = entry(projectSection, title, description);
      const stack = all(card, '.project-tech span').map(text).filter(Boolean);
      if (stack.length) item.append(make('p', 'Stack: ' + stack.join(' · '), 'full-resume-stack'));
      const links = [];
      for (const a of all(card, '.banner-links a[href]')) {
        const label = text(a);
        const url = safeLink(a.getAttribute('href'));
        if (!url || !/code|live|demo|github/i.test(label)) continue;
        if (url.hostname === 'github.com' && url.pathname.split('/').filter(Boolean).length < 2) continue;
        if (links.includes(url.href)) continue;
        links.push(url.href);
        const line = make('p', '', 'full-resume-link');
        const link = make('a', label.replace(/[^a-zA-Z ]/g, '').trim() + ': ' + url.host + url.pathname);
        link.href = url.href;
        line.append(link);
        item.append(line);
      }
    }
    if (projectSection.children.length > 1) fragment.append(projectSection);
    else {
      const oldProjects = oldBlock(/project/i);
      if (oldProjects) fragment.append(oldProjects.cloneNode(true));
    }

    const highlights = section('Additional Highlights');
    const oldProjects = oldBlock(/project/i);
    for (const p of oldProjects ? all(oldProjects, 'p') : []) {
      const label = text(find(p, 'strong')).replace(/:$/, '');
      const words = key(label).split(' ').filter(w => w.length >= 4);
      const matched = words.some(w => titles.some(t => t.split(' ').includes(w)));
      if (!matched) {
        const copy = p.cloneNode(true);
        copy.querySelectorAll('strong').forEach(n => n.remove());
        entry(highlights, label, text(copy));
      }
    }
    if (highlights.children.length > 1) fragment.append(highlights);

    const leadership = section('Leadership & Experience');
    const seen = new Set();
    function addUnique(block, title, detail) {
      const id = key(title);
      if (!id || seen.has(id)) return;
      seen.add(id);
      entry(block, title, detail);
    }
    for (const role of all(document, '.role-item')) {
      const title = text(find(role, '.role-title'));
      const detail = [text(find(role, '.role-org')), text(find(role, '.role-desc'))].filter(Boolean).join(' — ');
      addUnique(leadership, title, detail);
    }
    for (const item of all(document, '.timeline-item')) {
      const title = text(find(item, '.timeline-content h4'));
      const detail = [text(find(item, '.timeline-date')), text(find(item, '.timeline-content p'))].filter(Boolean).join(' — ');
      addUnique(leadership, title, detail);
    }
    if (leadership.children.length > 1) fragment.append(leadership);

    const education = section('Education');
    for (const card of all(document, '.milestone-card')) {
      entry(education, text(find(card, 'h4')), [text(find(card, 'p')), text(find(card, '.milestone-year'))].filter(Boolean).join(' · '));
    }
    const oldEducation = oldBlock(/education|certification/i);
    if (education.children.length > 1) fragment.append(education);
    else if (oldEducation) fragment.append(oldEducation.cloneNode(true));

    const credentials = section('Certifications & Achievements');
    for (const card of all(document, '.ach-card, .badge-showcase-card')) {
      addUnique(credentials, text(find(card, 'h4')), text(find(card, 'p')));
    }
    if (education.children.length > 1) {
      for (const p of oldEducation ? all(oldEducation, 'p') : []) {
        if (/credential|certification|certified|badge/i.test(text(p)))
          credentials.append(make('p', text(p)));
      }
    }
    if (credentials.children.length > 1) fragment.append(credentials);

    const tools = section('Portfolio Engineering');
    const features = [
      ['#project-studio', 'Project Studio', 'Interactive project examples, architecture views and interview practice.'],
      ['#developer-lab', 'Developer Lab', 'Model experiments, API and SQL examples, project documentation and reports.'],
      ['#agent-evaluation', 'AI Agent Evaluation Lab', 'Local retrieval evaluation with test questions and source-linked answers.'],
      ['#ci-dashboard', 'CI / CD Dashboard', 'Public GitHub Actions and deployment status views.']
    ];
    for (const [selector, title, detail] of features) {
      if (document.querySelector(selector)) entry(tools, title, detail);
    }
    if (tools.children.length > 1) fragment.append(tools);
    sheet.replaceChildren(fragment);
    sheet.classList.add('full-resume-sheet');
  }
  build();
  document.addEventListener('click', event => {
    const button = event.target.closest?.('#openResumeBtn, #resumeNavBtn, #footerResumeBtn, #v2ResumeBtn, #printResumeBtn, [data-action="resume"]');
    if (button) build();
  }, true);
  window.addEventListener('beforeprint', () => {
    if (document.getElementById('resumeModal')?.classList.contains('open')) build();
  });
})();
