import { projects, achievements, questions, cartTotal, temperatureRisk, reviewLocally } from './portfolio-studio-core.mjs';

function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
const root = el('section', undefined, 'ps-studio');
root.id = 'project-studio';
root.innerHTML = `
  <div class="ps-wrap">
    <p class="ps-kicker">Portfolio tools</p>
    <h2>Project Studio</h2>
    <p>Explore working examples, architecture, interviews, GitHub activity and achievements.</p>
    <nav class="ps-nav" aria-label="Project Studio sections">
      <a href="#ps-demos">Demos</a><a href="#ps-architecture">Architecture</a>
      <a href="#ps-interview">Interview</a><a href="#ps-github">GitHub</a>
      <a href="#ps-achievements">Achievements</a>
    </nav>
    <article class="ps-panel" id="ps-demos">
      <h3>Live Project Demos</h3>
      <p>Interactive local examples using sample data.</p>
      <div class="ps-grid">
        <div class="ps-card">
          <h4>Agri Cold-Chain Monitor</h4>
          <label>Temperature (°C)<input id="ps-temp" type="number" value="8" step="0.1"></label>
          <div class="ps-grid">
            <label>Minimum (°C)<input id="ps-min" type="number" value="2" step="0.1"></label>
            <label>Maximum (°C)<input id="ps-max" type="number" value="6" step="0.1"></label>
          </div>
          <p id="ps-risk" role="status"></p>
          <small>Illustrative range only. Actual limits depend on the product.</small>
        </div>
        <div class="ps-card">
          <h4>Flipent Shopping Cart</h4>
          <label>Books (₹499 each)<input id="ps-books" type="number" min="0" max="20" value="2"></label>
          <label>Devices (₹1,499 each)<input id="ps-devices" type="number" min="0" max="20" value="1"></label>
          <label>Discount (%)<input id="ps-discount" type="number" min="0" max="20" value="10"></label>
          <p id="ps-total" role="status"></p>
        </div>
      </div>
    </article>
    <article class="ps-panel" id="ps-architecture">
      <h3>Project Architecture Viewer</h3>
      <p>Illustrative component flows. Update the descriptions to match your actual implementations.</p>
      <label>Choose a project<select id="ps-project"></select></label>
      <ol class="ps-flow" id="ps-flow"></ol>
    </article>
    <article class="ps-panel" id="ps-interview">
      <h3>AI Interview Simulator</h3>
      <p>Practice technical questions and review your answer.</p>
      <form id="ps-interview-form">
        <label>Role<select id="ps-role"></select></label>
        <p id="ps-question" class="ps-question" role="status"></p>
        <button type="button" id="ps-next">Next question</button>
        <label>Your answer<textarea id="ps-answer" maxlength="2000" rows="5" required placeholder="Write your answer here"></textarea></label>
        <label class="ps-check"><input type="checkbox" id="ps-live"> Use live Gemini feedback</label>
        <div id="ps-code-wrap" hidden>
          <label>Demo access code<input id="ps-code" type="password" autocomplete="off" maxlength="256"></label>
          <small>Live mode sends the question and answer to Gemini.</small>
        </div>
        <button type="submit">Review answer</button>
        <p id="ps-feedback" role="status"></p>
      </form>
    </article>
    <article class="ps-panel" id="ps-github">
      <h3>GitHub Analytics</h3>
      <p>Load public repositories from GitHub.</p>
      <form id="ps-github-form">
        <label>GitHub username<input id="ps-username" maxlength="39" required></label>
        <button type="submit">Load analytics</button>
      </form>
      <p id="ps-github-status" role="status"></p>
      <div id="ps-repos" class="ps-grid"></div>
    </article>
    <article class="ps-panel" id="ps-achievements">
      <h3>Achievement Gallery</h3>
      <p>Programs, leadership and achievements listed in the portfolio.</p>
      <div id="ps-awards" class="ps-grid"></div>
    </article>
  </div>`;
(document.querySelector('main') || document.body).append(root);
const $ = id => root.querySelector('#' + id);
const value = id => $(id).value;
function demo() {
  const inputs = ['ps-temp', 'ps-min', 'ps-max'].map(value);
  const result = inputs.some(v => v === '') ? { valid: false } : temperatureRisk(...inputs);
  $('ps-risk').textContent = result.valid ? 'Storage status · ' + result.status + (result.alert ? ' · Alert' : '') : 'Enter a valid range with minimum below maximum.';
  $('ps-risk').className = result.valid && result.alert ? 'ps-warning' : 'ps-output';
  const cart = cartTotal(value('ps-books'), value('ps-devices'), value('ps-discount'));
  const money = n => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  $('ps-total').textContent = 'Subtotal ' + money(cart.subtotal) + ' · Saved ' + money(cart.savings) + ' · Total ' + money(cart.total);
  $('ps-total').className = 'ps-output';
}
['ps-temp','ps-min','ps-max','ps-books','ps-devices','ps-discount'].forEach(id => $(id).addEventListener('input', demo));
demo();
for (const p of projects) {
  const option = el('option', p.name);
  option.value = p.id;
  $('ps-project').append(option);
}
function showFlow() {
  const project = projects.find(p => p.id === value('ps-project'));
  $('ps-flow').replaceChildren();
  for (const [title, detail] of project.flow) {
    const step = el('li');
    step.append(el('strong', title), el('p', detail));
    $('ps-flow').append(step);
  }
}
$('ps-project').addEventListener('change', showFlow);
showFlow();
for (const role of Object.keys(questions)) {
  const option = el('option', role);
  option.value = role;
  $('ps-role').append(option);
}
let questionIndex = 0;
let interviewBusy = false;
function showQuestion() {
  $('ps-question').textContent = 'Question ' + (questionIndex + 1) + ' · ' + questions[value('ps-role')][questionIndex];
  $('ps-feedback').textContent = '';
  $('ps-answer').value = '';
}
$('ps-role').addEventListener('change', () => { questionIndex = 0; showQuestion(); });
$('ps-next').addEventListener('click', () => {
  questionIndex = (questionIndex + 1) % questions[value('ps-role')].length;
  showQuestion();
});
$('ps-live').addEventListener('change', () => {
  $('ps-code-wrap').hidden = !$('ps-live').checked;
  $('ps-code').required = $('ps-live').checked;
  if (!$('ps-live').checked) $('ps-code').value = '';
});
showQuestion();
$('ps-interview-form').addEventListener('submit', async event => {
  event.preventDefault();
  if (interviewBusy) return;
  const answer = value('ps-answer').trim();
  if (!answer) return;
  const live = $('ps-live').checked;
  const role = value('ps-role'), index = questionIndex;
  const controls = [...$('ps-interview-form').querySelectorAll('button, select, textarea, input')];
  interviewBusy = true;
  controls.forEach(c => c.disabled = true);
  const feedback = $('ps-feedback');
  try {
    if (live) {
      feedback.textContent = 'Getting AI feedback…';
      const response = await fetch(new URL('./api/studio-interview', import.meta.url), {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + value('ps-code').trim() },
        body: JSON.stringify({ role, index, answer }), signal: AbortSignal.timeout(30000)
      });
      if (!response.ok) throw Error('Live feedback unavailable (' + response.status + ').');
      const data = await response.json();
      feedback.textContent = 'AI feedback · ' + data.feedback + ' · ' + (data.suggestions || []).join(' · ');
    } else {
      const result = reviewLocally(answer);
      feedback.textContent = 'Local checklist · ' + result.words + ' words · ' +
        result.checks.map(([label, pass]) => (pass ? '✓ ' : '○ ') + label).join(' · ') +
        ' · This checklist does not assess technical correctness.';
    }
  } catch (error) {
    feedback.textContent = error.message + ' Turn off live mode to use the local checklist.';
  } finally {
    controls.forEach(c => c.disabled = false);
    interviewBusy = false;
  }
});
for (const award of achievements) {
  const card = el('div', undefined, 'ps-card');
  card.append(el('p', award.type, 'ps-kicker'), el('h4', award.title), el('p', award.detail));
  if (award.evidence && /^assets\/[a-zA-Z0-9_./-]+$/.test(award.evidence) && !award.evidence.includes('..')) {
    const link = el('a', 'View evidence');
    link.href = new URL('./' + award.evidence, import.meta.url).href;
    card.append(link);
  }
  $('ps-awards').append(card);
}
const username = $('ps-username');
username.value = 'rudrakshagrawal60-netizen';
fetch(new URL('./portfolio-studio-config.json', import.meta.url))
  .then(r => r.ok ? r.json() : null).then(config => {
    if (config?.githubUser && document.activeElement !== username) username.value = config.githubUser;
  }).catch(() => {});
let lastGitHub = 0;
$('ps-github-form').addEventListener('submit', async event => {
  event.preventDefault();
  const user = username.value.trim();
  const status = $('ps-github-status'), repos = $('ps-repos');
  if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/.test(user)) {
    status.textContent = 'Enter a valid GitHub username.';
    return;
  }
  if (Date.now() - lastGitHub < 60000) {
    status.textContent = 'Please wait 60 seconds before refreshing.';
    return;
  }
  lastGitHub = Date.now();
  status.textContent = 'Loading public repositories…';
  repos.replaceChildren();
  try {
    const response = await fetch('https://api.github.com/users/' + encodeURIComponent(user) +
      '/repos?per_page=12&sort=updated&type=owner', { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw Error('GitHub returned ' + response.status + '. Check the username or API rate limit.');
    const list = await response.json();
    if (!Array.isArray(list)) throw Error('Unexpected GitHub response.');
    const stars = list.reduce((sum, repo) => sum + (Number(repo.stargazers_count) || 0), 0);
    status.textContent = list.length + ' recently updated public repositories · ' + stars + ' stars across this list';
    for (const repo of list) {
      const card = el('div', undefined, 'ps-card');
      const link = el('a', repo.name);
      link.href = 'https://github.com/' + encodeURIComponent(user) + '/' + encodeURIComponent(repo.name);
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      card.append(link, el('p', (repo.language || 'Language not listed') + ' · ★ ' + repo.stargazers_count));
      repos.append(card);
    }
  } catch (error) { status.textContent = error.message; }
});
