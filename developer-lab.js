import { projects, dataset, trainModel, runQuery, mockRequest, reportPDF, releases, roadmap, meetingEmail } from './developer-lab-core.mjs';

const section = document.createElement('section');
section.id = 'developer-lab';
section.className = 'developer-lab';
(document.querySelector('main') || document.body).append(section);
section.textContent = 'Loading Developer Lab…';
try {
  const response = await fetch(new URL('./developer-lab.html', import.meta.url));
  if (!response.ok) throw Error('Developer Lab could not load.');
  section.innerHTML = await response.text();
  initialize();
} catch (error) {
  section.textContent = error.message;
}

function initialize() {
  const $ = id => section.querySelector('#dl-' + id);
  const val = id => $(id).value;
  const show = (id, text) => { $(id).textContent = text; };
  const make = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  for (const panel of section.querySelectorAll('details')) {
    const link = make('a', panel.querySelector('summary').textContent);
    link.href = '#' + panel.id;
    link.addEventListener('click', () => { panel.open = true; });
    section.querySelector('.dl-nav').append(link);
  }
  function openHash() {
    const id = location.hash.slice(1);
    const panel = [...section.querySelectorAll('details')].find(p => p.id === id);
    if (panel) panel.open = true;
  }
  window.addEventListener('hashchange', openHash);
  openHash();
  function settings() {
    return [Number(val('epochs')), Number(val('rate')), Number(val('threshold'))];
  }
  function validSettings() {
    return ['epochs','rate','threshold','feature'].every(id => $(id).value !== '' && $(id).checkValidity());
  }
  function metrics(model) {
    const pct = n => (n * 100).toFixed(1) + '%';
    return 'Accuracy ' + pct(model.accuracy) + ' · Precision ' + pct(model.precision) +
      ' · Recall ' + pct(model.recall) + ' · F1 ' + pct(model.f1);
  }
  $('train').addEventListener('click', () => {
    if (!validSettings()) { show('model-result', 'Check the input ranges.'); return; }
    const model = trainModel(...settings());
    const prediction = model.predict(Number(val('feature')));
    show('model-result', metrics(model) + ' · Holdout ' + model.testCount + ' rows. Prediction: class ' +
      prediction.label + ' (' + (prediction.probability * 100).toFixed(1) + '% probability).');
  });
  const card = make('div', undefined, 'dl-card');
  card.append(make('h4', 'Logistic regression'), make('p', 'Task: binary classification on 120 synthetic rows.'),
    make('p', 'Split: every fifth row is held out. One numeric feature is scaled by 10.'),
    make('p', 'Baseline holdout: ' + metrics(trainModel(20, 0.1, 0.5))),
    make('p', 'Limitations: synthetic data, a single feature and one fixed split. Results do not establish real-world accuracy.'));
  $('card-content').append(card);
  $('send').addEventListener('click', () => {
    try {
      let body = {};
      if (val('method') === 'POST') body = JSON.parse(val('body'));
      const result = mockRequest(val('method'), val('route'), body);
      show('response', 'HTTP ' + result.status + '\n' + JSON.stringify(result.body, null, 2));
    } catch { show('response', 'Invalid JSON body.'); }
  });
  $('sql-example').addEventListener('change', () => { $('query').value = val('sql-example'); });
  $('query-run').addEventListener('click', () => {
    try { show('query-result', JSON.stringify(runQuery(val('query')), null, 2)); }
    catch (error) { show('query-result', error.message); }
  });
  const after = $('after');
  $('slider').addEventListener('input', () => { after.style.clipPath = 'inset(0 ' + (100 - Number(val('slider'))) + '% 0 0)'; });
  for (const [id, target] of [['before-file', section.querySelector('.dl-before')], ['after-file', after]]) {
    $(id).addEventListener('change', () => {
      const file = $(id).files[0];
      if (!file) return;
      if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
        show('image-status', 'Choose a PNG, JPEG or WebP up to 2 MB.'); return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const image = make('img');
        image.alt = id === 'before-file' ? 'Before project screenshot' : 'After project screenshot';
        image.src = String(reader.result);
        target.replaceChildren(image);
        show('image-status', 'Image loaded locally for this session.');
      };
      reader.onerror = () => show('image-status', 'Could not read this image.');
      reader.readAsDataURL(file);
    });
  }
  for (const id of ['decision-project','doc-project','pdf-project']) {
    for (const project of projects) {
      const option = make('option', project.name);
      option.value = project.id;
      $(id).append(option);
    }
  }
  const selected = id => projects.find(p => p.id === val(id));
  function decision() { show('decision-text', selected('decision-project').decision); }
  function docs() {
    const p = selected('doc-project');
    $('doc-content').replaceChildren(make('h4', p.name), make('p', p.description),
      make('p', 'Stack: ' + p.stack.join(', ')), make('p', 'Setup: ' + p.setup),
      make('p', 'Endpoints: ' + p.endpoints.join(', ')), make('p', 'Limitations: ' + p.limitations));
  }
  $('decision-project').addEventListener('change', decision);
  $('doc-project').addEventListener('change', docs);
  decision(); docs();
  for (const release of releases) {
    const row = make('div', undefined, 'dl-card');
    row.append(make('h4', release.name), make('p', release.detail));
    $('release-content').append(row);
  }
  function renderRoadmap() {
    $('roadmap-content').replaceChildren();
    for (const item of roadmap.filter(r => val('roadmap-filter') === 'All' || r.status === val('roadmap-filter'))) {
      const card = make('div', undefined, 'dl-card');
      card.append(make('small', item.status), make('h4', item.title), make('p', item.detail));
      $('roadmap-content').append(card);
    }
  }
  $('roadmap-filter').addEventListener('change', renderRoadmap);
  renderRoadmap();
  $('pdf-download').addEventListener('click', () => {
    const p = selected('pdf-project');
    const pdf = reportPDF(['Project report - ' + p.name, '', p.description, '',
      'Stack: ' + p.stack.join(', '), 'Setup: ' + p.setup, 'Decision: ' + p.decision,
      'Endpoints: ' + p.endpoints.join(', '), 'Limitations: ' + p.limitations]);
    const url = URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' }));
    const a = make('a');
    a.href = url; a.download = p.id + '-report.pdf'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  });
  const today = new Date();
  const localDate = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
  $('date').min = localDate(today);
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'local time';
  show('zone', 'Times are in ' + zone + '.');
  $('meeting-form').addEventListener('submit', event => {
    event.preventDefault();
    const date = new Date(val('date') + 'T' + val('time'));
    if (!Number.isFinite(date.getTime()) || date <= new Date()) {
      show('meeting-status', 'Choose a future date and time.'); return;
    }
    const subject = 'Portfolio meeting request';
    const body = 'Name: ' + val('meeting-name').trim() + '\nEmail: ' + val('meeting-email').trim() +
      '\nPreferred time: ' + val('date') + ' ' + val('time') + ' (' + zone + ')';
    const a = make('a');
    a.href = 'mailto:' + meetingEmail + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    a.click();
    show('meeting-status', 'Email draft requested. Send it from your mail app to request confirmation.');
  });
  $('security-load').addEventListener('click', async () => {
    show('security-result', 'Loading report…');
    try {
      const response = await fetch(new URL('./assets/developer-lab/security-report.json', import.meta.url), { cache: 'no-cache' });
      if (!response.ok) throw Error('No report available. Run the generator and publish its output.');
      const report = await response.json();
      show('security-result', JSON.stringify(report, null, 2));
    } catch (error) { show('security-result', error.message); }
  });
  const perf = { lcp: null, cls: null };
  const observers = [];
  const observe = (type, callback) => {
    try {
      if (!PerformanceObserver.supportedEntryTypes.includes(type)) return;
      const observer = new PerformanceObserver(list => list.getEntries().forEach(callback));
      observer.observe({ type, buffered: true });
      observers.push(observer);
    } catch {}
  };
  observe('largest-contentful-paint', e => { perf.lcp = e.startTime; });
  let sessionStart = 0, previous = 0, sessionValue = 0;
  observe('layout-shift', e => {
    if (e.hadRecentInput) return;
    if (!sessionValue || e.startTime - previous >= 1000 || e.startTime - sessionStart >= 5000) {
      sessionStart = e.startTime; sessionValue = 0;
    }
    sessionValue += e.value; previous = e.startTime;
    perf.cls = Math.max(perf.cls || 0, sessionValue);
  });
  function performanceResult() {
    const nav = performance.getEntriesByType('navigation')[0];
    const clsSupported = typeof PerformanceObserver !== 'undefined' && PerformanceObserver.supportedEntryTypes?.includes('layout-shift');
    show('performance-result', 'Navigation load: ' + (nav?.loadEventEnd ? nav.loadEventEnd.toFixed(0) + ' ms' : 'unavailable') +
      '\nLCP so far: ' + (perf.lcp === null ? 'unavailable' : perf.lcp.toFixed(0) + ' ms') +
      '\nCLS so far: ' + (clsSupported ? (perf.cls || 0).toFixed(3) : 'unsupported') +
      '\nThese are local session observations.');
  }
  section.querySelector('#dl-performance').addEventListener('toggle', performanceResult);
  $('performance-refresh').addEventListener('click', performanceResult);
  function dataView() {
    const label = val('label'), min = Number(val('min-feature'));
    const rows = dataset.filter(r => (label === 'all' || r.label === Number(label)) && r.feature >= min);
    show('data-count', rows.length + ' of ' + dataset.length + ' rows · minimum ' + min.toFixed(1));
    const counts = [0, 1].map(n => rows.filter(r => r.label === n).length);
    $('chart').replaceChildren();
    counts.forEach((count, i) => {
      const line = make('div', 'Class ' + i + ': ' + count, 'dl-bar');
      line.style.setProperty('--bar', (rows.length ? count / rows.length * 100 : 0) + '%');
      $('chart').append(line);
    });
    show('data-rows', JSON.stringify(rows.slice(0, 12), null, 2));
  }
  $('label').addEventListener('change', dataView);
  $('min-feature').addEventListener('input', dataView);
  dataView();
  $('experiment').addEventListener('click', () => {
    if (!validSettings()) { show('experiment-result', 'Check model settings.'); return; }
    const baseline = trainModel(20, 0.1, 0.5), current = trainModel(...settings());
    show('experiment-result', 'Baseline (20 epochs, rate 0.1, threshold 0.5)\n' + metrics(baseline) +
      '\nCurrent (' + current.epochs + ' epochs, rate ' + current.rate + ', threshold ' + current.threshold +
      ')\n' + metrics(current) + '\nSame fixed holdout; exploratory comparison.');
  });
}
