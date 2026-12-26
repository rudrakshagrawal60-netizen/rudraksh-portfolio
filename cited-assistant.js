import { answerPortfolio, knowledge } from './portfolio-knowledge.mjs';

function appendMessage(container, text, role, sourceIds = []) {
  if (!container) return;
  const item = document.createElement('div');
  item.className = (container.id === 'agentMessages' ? 'v3-message ' : 'ai-msg ') + role;
  item.style.whiteSpace = 'pre-wrap';
  item.textContent = text;
  const sources = knowledge.filter(s => sourceIds.includes(s.id));
  if (sources.length) {
    const row = document.createElement('div');
    row.className = 'ais-sources';
    row.append('Sources ');
    for (const source of sources) {
      const link = document.createElement('a');
      link.href = source.href.startsWith('/') ? new URL('.' + source.href, import.meta.url).href : source.href;
      link.textContent = source.title;
      link.addEventListener('click', () => document.getElementById('aiChatWindow')?.classList.remove('open'));
      row.append(link);
    }
    item.append(row);
  }
  container.append(item);
  container.scrollTop = container.scrollHeight;
}

function bind(formId, inputId, messagesId, hasLive) {
  const form = document.getElementById(formId);
  const input = document.getElementById(inputId);
  const messages = document.getElementById(messagesId);
  if (!form || !input || !messages) return;
  let busy = false;
  async function ask(question) {
    const q = String(question).trim().slice(0, 500);
    if (!q || busy) return;
    const live = hasLive && document.getElementById('agentLive')?.checked;
    const code = document.getElementById('agentCode')?.value.trim();
    if (live && !code) {
      document.getElementById('agentCode')?.reportValidity();
      return;
    }
    busy = true;
    const button = form.querySelector('[type="submit"]');
    if (button) button.disabled = true;
    appendMessage(messages, q, 'user');
    input.value = '';
    try {
      let result = answerPortfolio(q);
      if (live) {
        const response = await fetch(new URL('./api/portfolio-cited-chat', import.meta.url), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + code },
          body: JSON.stringify({ question: q }),
          signal: AbortSignal.timeout(30000)
        });
        if (!response.ok) throw new Error('Live AI unavailable (' + response.status + ').');
        result = await response.json();
      }
      appendMessage(messages, result.text, 'bot', Array.isArray(result.sourceIds) ? result.sourceIds : []);
    } catch (error) {
      const local = answerPortfolio(q);
      appendMessage(messages, 'Live AI unavailable. Showing a local answer.\n' + local.text, 'bot', local.sourceIds);
    } finally {
      busy = false;
      if (button) button.disabled = false;
    }
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    void ask(input.value);
  }, true);
  if (!hasLive) {
    document.querySelectorAll('.ai-quick-chips button').forEach(chip => {
      chip.addEventListener('click', event => {
        event.preventDefault();
        event.stopImmediatePropagation();
        void ask(chip.dataset.q || chip.textContent);
      }, true);
    });
  }
}
bind('agentForm', 'agentQuestion', 'agentMessages', true);
bind('aiForm', 'aiInput', 'aiMessages', false);
