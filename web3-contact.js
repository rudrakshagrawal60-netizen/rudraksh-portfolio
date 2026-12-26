(() => {
  'use strict';
  const accessKey = '7bb8c69b-0a77-47b5-8b88-be66d20718df';
  function init() {
    const form = document.getElementById('contactForm');
    if (!form) return;
    let status = document.getElementById('formStatus');
    if (!status) {
      status = document.createElement('p'); status.id = 'formStatus'; form.append(status);
    }
    status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
    const button = form.querySelector('[type=submit]');
    if (button) { button.textContent = 'Send Message'; button.disabled = false; }
    const note = document.createElement('p');
    note.textContent = 'Messages are delivered through Web3Forms.';
    note.style.fontSize = '0.85rem';
    form.append(note);
    let sending = false;
    // Capture at document level before older contact form listeners run.
    document.addEventListener('submit', async event => {
      if (event.target !== form) return;
      event.preventDefault(); event.stopImmediatePropagation();
      if (sending || !form.reportValidity()) return;
      const fields = new FormData(form);
      if (fields.get('website')) return;
      const name = String(fields.get('name') || '').trim();
      const email = String(fields.get('email') || '').trim();
      const message = String(fields.get('message') || '').trim();
      if (!name || !email || !message || name.length > 100 || email.length > 254 || message.length > 4000) {
        status.textContent = 'Please check your name, email and message.'; return;
      }
      if (accessKey.includes('WEB3_ACCESS_KEY')) {
        status.textContent = 'Contact form is not configured yet.'; return;
      }
      sending = true;
      if (button) button.disabled = true;
      status.textContent = 'Sending…';
      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ access_key: accessKey, subject: 'Portfolio inquiry',
            from_name: 'Rudraksh Portfolio', name, email, replyto: email, message }),
          signal: AbortSignal.timeout(20000)
        });
        const result = await response.json();
        if (!response.ok || result.success !== true) {
          status.textContent = 'Message was not accepted. Please try later or email me directly.';
          return;
        }
        status.textContent = 'Message submitted successfully. Thank you!';
        form.reset();
      } catch {
        status.textContent = 'Delivery could not be confirmed. Check before sending again, or email me directly.';
      } finally { sending = false; if (button) button.disabled = false; }
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
