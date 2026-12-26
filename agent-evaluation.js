import { evaluate } from './portfolio-knowledge.mjs';

const section = document.createElement('section');
section.id = 'agent-evaluation';
section.className = 'ai-suite';
section.innerHTML = '<div class="ais-wrap"><p class="ais-kicker">Intelligence Suite</p>' +
  '<h2>AI Agent Evaluation Lab</h2><p>Run fixed test questions against the local portfolio retrieval system.</p>' +
  '<div class="ais-panel"><button type="button" class="ais-button">Run evaluation</button>' +
  '<p class="ais-summary" role="status">Ready to run.</p><div class="ais-results"></div></div></div>';
const main = document.querySelector('main') || document.body;
main.append(section);
const summary = section.querySelector('.ais-summary');
const results = section.querySelector('.ais-results');
section.querySelector('button').addEventListener('click', () => {
  const rows = evaluate();
  const passed = rows.filter(r => r.passed).length;
  const totalMs = rows.reduce((sum, r) => sum + r.ms, 0);
  summary.textContent = passed + '/' + rows.length + ' passed · ' + (passed / rows.length * 100).toFixed(0) +
    '% · ' + totalMs.toFixed(2) + ' ms local execution';
  results.replaceChildren();
  for (const row of rows) {
    const item = document.createElement('div');
    item.className = 'ais-result';
    const status = document.createElement('strong');
    status.className = row.passed ? 'ais-pass' : 'ais-fail';
    status.textContent = row.passed ? 'PASS' : 'FAIL';
    const detail = document.createElement('span');
    detail.textContent = row.question + ' · ' + (row.actual.join(', ') || 'no source');
    item.append(status, detail);
    results.append(item);
  }
});
