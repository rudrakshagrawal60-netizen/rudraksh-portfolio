(() => {
  'use strict';
  const accessKey = '7bb8c69b-0a77-47b5-8b88-be66d20718df';
  function statusFor(form) {
    let node = document.getElementById('formStatus');
    if (!node) { node = document.createElement('p'); node.id = 'formStatus'; form.append(node); }
    node.setAttribute('role', 'status');
    node.setAttribute('aria-live', 'polite');
    node.style.display = 'block'; node.style.visibility = 'visible';
    node.style.whiteSpace = 'normal'; node.style.overflowWrap = 'anywhere';
    return node;
  }
  function init() {
    const form = document.getElementById('contactForm');
    if (form) statusFor(form).textContent = 'Mail form ready.';
  }
  // Window capture runs before older form and document submit listeners.
  window.addEventListener('submit', async event => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || form.id !== 'contactForm') return;
    event.preventDefault(); event.stopImmediatePropagation();
    const status = statusFor(form), button = form.querySelector('[type=submit]');
    if (button?.disabled || !form.reportValidity()) return;
    const fields = new FormData(form);
    if (fields.get('website')) return;
    const name = String(fields.get('name') || '').trim();
    const email = String(fields.get('email') || '').trim();
    const message = String(fields.get('message') || '').trim();
    if (!name || !email || !message || name.length > 100 || email.length > 254 || message.length > 4000) {
      status.textContent = 'Please check the form fields.'; return;
    }
    if (!accessKey || accessKey.includes('WEB3_ACCESS_KEY')) {
      status.textContent = 'Access key is not configured.'; return;
    }
    if (button) button.disabled = true;
    status.textContent = 'Sending…';
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: accessKey, subject: 'Portfolio inquiry',
          from_name: 'Rudraksh Portfolio', name, email, replyto: email, message }),
        signal: AbortSignal.timeout(20000)
      });
      let result = {};
      try { result = await response.json(); } catch {}
      if (!response.ok || result.success !== true) {
        const detail = typeof result.message === 'string'
          ? result.message.split(accessKey).join('[key hidden]').slice(0, 240) : 'No service message returned.';
        status.textContent = 'Web3Forms error (' + response.status + '): ' + detail;
        return;
      }
      status.textContent = 'Web3Forms accepted the message. Check Gmail Inbox, Updates, Promotions and Spam.';
      form.reset();
    } catch {
      status.textContent = 'Request could not be confirmed. Check internet, browser blocking or site security policy. Check Gmail before retrying.';
    } finally { if (button) button.disabled = false; }
  }, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
