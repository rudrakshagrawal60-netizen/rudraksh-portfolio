import { importCSV } from './linkedin-import.mjs';
(() => {
  'use strict';
  if (document.getElementById('linkedin-connect')) return;
  const section = document.createElement('section');
  section.id = 'linkedin-connect';
  section.className = 'linkedin-portfolio';
  section.innerHTML = `
    <div class="li-wrap">
      <p class="li-kicker">LinkedIn</p>
      <h2>LinkedIn Connection</h2>
      <p>Connect your owner account or sign in to the recruiter view.</p>
      <p>Sign-in uses your LinkedIn name for this session. Owner connection also requests email for optional resume export. <a href="linkedin-privacy.html">Privacy details</a></p>
      <div class="li-actions">
        <button type="button" id="li-owner-login" disabled>Connect my LinkedIn</button>
        <button type="button" id="li-recruiter-login" disabled>Recruiter sign in with LinkedIn</button>
        <button type="button" id="li-logout" hidden>Sign out</button>
      </div>
      <p id="li-status" role="status">Checking LinkedIn connection…</p>
      <div id="li-setup" hidden>
        <p>For initial owner setup, copy your account ID into the Vercel variable LINKEDIN_OWNER_SUB, redeploy, then reconnect.</p>
        <code id="li-subject"></code>
      </div>
      <div id="li-recruiter-panel" hidden>
        <button type="button" id="li-open-recruiter">Open recruiter view</button>
        <p>LinkedIn sign-in does not verify a person's employment or role.</p>
      </div>
      <form id="li-profile-form" hidden>
        <h3>Review resume profile</h3><p>Existing resume contact details stay unchanged unless you override them.</p>
        <label>Display name <input id="li-name" maxlength="120" required></label>
        <label class="li-check"><input type="checkbox" id="li-publish-email"> Override the resume email with this address</label>
        <label>Email <input type="email" id="li-email" maxlength="254" disabled></label>
        <fieldset>
          <legend>Optional LinkedIn CSV import</legend>
          <p>Select Positions.csv, Education.csv, Skills.csv or Certifications.csv from your LinkedIn data export. Files stay in this browser.</p>
          <input type="file" id="li-csv" accept=".csv,text/csv" multiple>
          <p id="li-import-status" role="status"></p>
          <pre id="li-import-preview"></pre>
          <label class="li-check"><input type="checkbox" id="li-include-positions"> Include positions</label>
          <label class="li-check"><input type="checkbox" id="li-include-education"> Include education</label>
          <label class="li-check"><input type="checkbox" id="li-include-skills"> Include skills</label>
          <label class="li-check"><input type="checkbox" id="li-include-certifications"> Include certifications</label>
        </fieldset>
        <button type="submit">Download linkedin-profile.json</button>
        <p>Review the file, then place it in assets/ and commit it to publish the changes.</p>
      </form>
    </div>`;
  const anchor = document.getElementById('showcase');
  if (anchor) anchor.insertAdjacentElement('afterend', section);
  else (document.querySelector('main') || document.body).append(section);
  const $ = id => section.querySelector('#li-' + id);
  const status = value => { $('status').textContent = value; };
  $('owner-login').addEventListener('click', () => location.assign('/api/linkedin-auth?action=login&mode=owner'));
  $('recruiter-login').addEventListener('click', () => location.assign('/api/linkedin-auth?action=login&mode=recruiter'));
  $('logout').addEventListener('click', async () => {
    try {
      const r = await fetch('/api/linkedin-auth?action=logout', { method: 'POST', credentials: 'same-origin' });
      if (!r.ok) throw Error();
      location.replace(location.pathname + '#linkedin-connect');
      location.reload();
    } catch { status('Sign out failed. Please try again.'); }
  });
  $('open-recruiter').addEventListener('click', () => {
    const toggle = document.getElementById('recruiterViewToggle');
    if (toggle && toggle.getAttribute('aria-pressed') !== 'true') toggle.click();
    location.hash = 'recruiterWorkspace';
  });
  $('publish-email').addEventListener('change', () => {
    $('email').disabled = !$('publish-email').checked;
    $('email').required = $('publish-email').checked;
  });
  let imported = {};
  let importVersion = 0;
  const categories = ['positions', 'education', 'skills', 'certifications'];
  $('csv').addEventListener('change', async () => {
    const version = ++importVersion;
    imported = {};
    $('import-preview').textContent = '';
    for (const category of categories) $('include-' + category).checked = false;
    const files = [...$('csv').files];
    if (files.length > 4 || files.some(f => f.size > 1024 * 1024)) {
      $('import-status').textContent = 'Choose up to four CSV files, each under 1 MB.'; return;
    }
    try {
      const result = {};
      for (const file of files) {
        const parsed = importCSV(file.name, await file.text());
        if (!parsed || !parsed.items.length) throw Error('Unsupported or empty file: ' + file.name);
        result[parsed.type] = parsed.items;
      }
      if (version !== importVersion) return;
      imported = result;
      $('import-preview').textContent = JSON.stringify(result, null, 2);
      $('import-status').textContent = 'Review the data below, then select only sections you want to publish.';
    } catch (error) {
      if (version === importVersion) $('import-status').textContent = error.message;
    }
  });
  $('profile-form').addEventListener('submit', event => {
    event.preventDefault();
    const profile = { enabled: true, name: $('name').value.trim() };
    if (!profile.name) return;
    if ($('publish-email').checked) profile.email = $('email').value.trim();
    const selected = {};
    for (const category of categories) {
      if ($('include-' + category).checked && imported[category]?.length) selected[category] = imported[category];
    }
    if (Object.keys(selected).length) profile.sections = selected;
    const url = URL.createObjectURL(new Blob([JSON.stringify(profile, null, 2) + '\n'], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'linkedin-profile.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    status('Profile file prepared. Review it before publishing.');
  });
  const toolbar = document.querySelector('#resumeModal .resume-toolbar');
  if (toolbar) {
    const link = document.createElement('a');
    link.href = '#linkedin-connect'; link.textContent = 'LinkedIn';
    link.addEventListener('click', () => document.getElementById('resumeModal')?.classList.remove('open'));
    toolbar.append(link);
  }
  async function session() {
    try {
      const response = await fetch('/api/linkedin-auth?action=session', { credentials: 'same-origin', cache: 'no-store' });
      if (!response.ok) throw Error();
      const data = await response.json();
      $('owner-login').disabled = false; $('recruiter-login').disabled = false;
      if (!data.authenticated) {
        const result = new URLSearchParams(location.search).get('linkedin');
        status(result === 'failed' ? 'LinkedIn sign-in failed. Check configuration and try again.' :
          result === 'cancelled' ? 'Sign-in cancelled or expired. Try again.' : 'Not signed in.');
        return;
      }
      status('Signed in as ' + data.name + (data.isOwner ? ' · Portfolio owner' : ''));
      $('logout').hidden = false;
      $('recruiter-panel').hidden = false;
      if (data.setupSubject) {
        $('setup').hidden = false; $('subject').textContent = data.setupSubject;
      }
      if (data.ownerProfile) {
        $('profile-form').hidden = false;
        $('name').value = data.ownerProfile.name || '';
        $('email').value = data.ownerProfile.email || '';
      }
    } catch { status('LinkedIn needs the configured Vercel backend. Live Server cannot run OAuth.'); }
  }
  void session();

  // Apply only a deliberately published profile file to the resume header.
  let published = null;
  function applyProfile() {
    const header = document.querySelector('#printableResume .res-header');
    if (!header || !published) return;
    const name = header.querySelector('h2');
    if (name && name.textContent !== published.name) name.textContent = published.name;
    if (published.email) {
      for (const node of header.querySelectorAll('.res-contact span')) {
        if (node.textContent.includes('@') && node.textContent !== published.email) node.textContent = published.email;
      }
    }
    const sheet = document.getElementById('printableResume');
    if (!sheet || !published.sections || sheet.querySelector('[data-linkedin-import]')) return;
    const block = document.createElement('div');
    block.className = 'res-block full-resume-section';
    block.dataset.linkedinImport = 'true';
    const labels = { positions: 'LinkedIn Experience', education: 'LinkedIn Education',
      skills: 'LinkedIn Skills', certifications: 'LinkedIn Certifications' };
    for (const [category, label] of Object.entries(labels)) {
      const items = published.sections[category];
      if (!Array.isArray(items) || !items.length) continue;
      const heading = document.createElement('h4');
      heading.textContent = label;
      block.append(heading);
      for (const item of items.slice(0, 40)) {
        if (!item || typeof item.title !== 'string') continue;
        const p = document.createElement('p');
        p.textContent = [item.title, item.organization, item.dates, item.description]
          .filter(v => typeof v === 'string' && v).map(v => v.slice(0, 500)).join(' · ');
        block.append(p);
      }
    }
    if (block.children.length) sheet.append(block);
  }
  fetch('assets/linkedin-profile.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(data => {
    if (!data?.enabled || typeof data.name !== 'string' || !data.name.trim() || data.name.length > 120) return;
    published = { name: data.name.trim(), email: typeof data.email === 'string' && data.email.length <= 254 ? data.email : '', sections: data.sections };
    applyProfile();
    const sheet = document.getElementById('printableResume');
    if (sheet) new MutationObserver(applyProfile).observe(sheet, { childList: true, subtree: true, characterData: true });
  }).catch(() => {});
})();
