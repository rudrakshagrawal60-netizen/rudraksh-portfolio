const section = document.createElement('section');
section.id = 'ci-dashboard';
section.className = 'ai-suite';
section.innerHTML = '<div class="ais-wrap"><p class="ais-kicker">Engineering</p>' +
  '<h2>CI / CD Dashboard</h2><p>Public GitHub Actions runs and deployment records.</p>' +
  '<div class="ais-panel"><button type="button" class="ais-button">Refresh status</button> ' +
  '<a class="ais-actions-link" hidden>Open Actions</a><p class="ais-summary" role="status">Loading when visible.</p>' +
  '<div class="ais-runs"></div><p class="ais-deploy"></p></div></div>';
(document.querySelector('main') || document.body).append(section);
const summary = section.querySelector('.ais-summary');
const runs = section.querySelector('.ais-runs');
const deploy = section.querySelector('.ais-deploy');
const button = section.querySelector('button');
let repository = '';
let lastAttempt = 0;
let started = false;
async function getJSON(url) {
  const response = await fetch(url, {
    headers: { Accept: 'application/vnd.github+json' },
    signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) throw new Error('GitHub returned ' + response.status);
  return response.json();
}
async function refresh() {
  if (Date.now() - lastAttempt < 60000) {
    summary.textContent += ' · Refresh available after 60 seconds.';
    return;
  }
  lastAttempt = Date.now();
  button.disabled = true;
  summary.textContent = 'Loading GitHub status…';
  try {
    if (!repository) {
      const config = await fetch(new URL('./portfolio-intelligence-config.json', import.meta.url), { cache: 'no-cache' });
      if (!config.ok) throw new Error('Dashboard configuration unavailable.');
      const slug = (await config.json()).githubRepository;
      if (typeof slug !== 'string' || !/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(slug))
        throw new Error('Set githubRepository in portfolio-intelligence-config.json.');
      repository = slug;
    }
    const link = section.querySelector('.ais-actions-link');
    link.href = 'https://github.com/' + repository + '/actions';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.hidden = false;
    const base = 'https://api.github.com/repos/' + repository;
    const [workflow, deployments] = await Promise.allSettled([
      getJSON(base + '/actions/workflows/portfolio-intelligence-ci.yml/runs?per_page=5'),
      getJSON(base + '/deployments?per_page=1')
    ]);
    runs.replaceChildren();
    if (workflow.status === 'fulfilled') {
      const list = workflow.value.workflow_runs || [];
      summary.textContent = list.length ? 'Latest workflow runs' : 'No workflow runs yet.';
      for (const run of list) {
        if (!Number.isSafeInteger(run.id)) continue;
        const row = document.createElement('div');
        row.className = 'ais-result';
        const a = document.createElement('a');
        a.href = 'https://github.com/' + repository + '/actions/runs/' + run.id;
        a.textContent = '#' + run.run_number + ' · ' + (run.head_branch || 'branch') +
          ' · ' + (run.conclusion || run.status);
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        row.append(a);
        runs.append(row);
      }
    } else {
      summary.textContent = 'Workflow status unavailable. Check repository, Actions and GitHub rate limits.';
    }
    if (deployments.status === 'fulfilled') {
      const latest = deployments.value[0];
      if (!latest || !Number.isSafeInteger(latest.id)) deploy.textContent = 'No public deployment records found.';
      else {
        try {
          const statuses = await getJSON(base + '/deployments/' + latest.id + '/statuses?per_page=1');
          deploy.textContent = 'Latest deployment · ' + (latest.environment || 'environment') +
            ' · ' + (statuses[0]?.state || 'no status');
        } catch { deploy.textContent = 'Deployment status unavailable.'; }
      }
    } else deploy.textContent = 'Deployment records unavailable.';
  } catch (error) { summary.textContent = error.message; }
  finally { button.disabled = false; }
}
button.addEventListener('click', () => void refresh());
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    if (!started && entries.some(e => e.isIntersecting)) {
      started = true;
      observer.disconnect();
      void refresh();
    }
  }, { rootMargin: '100px' });
  observer.observe(section);
} else void refresh();
