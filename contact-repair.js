(() => {
  'use strict';
  const recipient = 'rudrakshagrawal60@gmail.com';
  const local = location.protocol === 'file:' || location.hostname === 'localhost' ||
    location.hostname === '127.0.0.1' || location.hostname === '[::1]';
  function init() {
    const form = document.getElementById('contactForm');
    if (!form || form.dataset.contactRepair) return;
    form.dataset.contactRepair = 'true';
    let status = document.getElementById('formStatus');
    if (!status) {
      status = document.createElement('p'); status.id = 'formStatus'; form.append(status);
    }
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    const button = form.querySelector('[type=submit]');
    if (button) { button.disabled = false; if (local) button.textContent = 'Open Gmail draft'; }
    function draftLinks(data) {
      const subject = 'Portfolio inquiry from ' + data.name;
      const body = data.message + '\n\nFrom: ' + data.name + '\nEmail: ' + data.email;
      const gmail = new URL('https://mail.google.com/mail/');
      gmail.search = new URLSearchParams({ view: 'cm', fs: '1', to: recipient, su: subject, body }).toString();
      const mailto = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      return { gmail: gmail.href, mailto };
    }
    function showDraft(data, message) {
      const links = draftLinks(data);
      status.replaceChildren(document.createTextNode(message + ' '));
      for (const [label, href, newTab] of [['Open Gmail draft', links.gmail, true], ['Email app', links.mailto, false]]) {
        const a = document.createElement('a'); a.textContent = label; a.href = href;
        if (newTab) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
        a.style.textDecoration = 'underline'; a.style.marginRight = '12px';
        status.append(a);
      }
      return links;
    }
    // Capture before the existing form handler to prevent duplicate submissions.
    form.addEventListener('submit', async event => {
      event.preventDefault(); event.stopImmediatePropagation();
      if (button?.disabled) return;
      if (!form.reportValidity()) return;
      const fields = new FormData(form);
      if (fields.get('website')) return;
      const data = { name: String(fields.get('name') || '').trim(),
        email: String(fields.get('email') || '').trim(),
        message: String(fields.get('message') || '').trim(), website: '' };
      if (!data.name || !data.email || !data.message) { status.textContent = 'Please fill all fields.'; return; }
      if (data.name.length > 100 || data.message.length > 4000) {
        status.textContent = 'Name must be under 101 characters and message under 4001 characters.'; return;
      }
      if (local) {
        const links = showDraft(data, 'Gmail draft ready. Click Send in Gmail to deliver.');
        window.open(links.gmail, '_blank', 'noopener,noreferrer');
        return;
      }
      if (button) button.disabled = true;
      status.textContent = 'Sending…';
      try {
        const r = await fetch('/api/portfolio-contact', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data), signal: AbortSignal.timeout(15000)
        });
        const result = await r.json();
        if (!r.ok || result.ok !== true) {
          if (result.error === 'not_configured') {
            showDraft(data, 'Direct email is not configured. Use a draft to send.');
          } else if (result.error === 'rate_limited') {
            status.textContent = 'Too many requests. Please try again later.';
          } else if (result.error === 'invalid') {
            status.textContent = 'Please check your name, email and message.';
          } else throw Error();
          return;
        }
        status.textContent = 'Message accepted for delivery. Thank you!';
        form.reset();
      } catch {
        showDraft(data, 'Delivery could not be confirmed. Check before sending again.');
      } finally { if (button) button.disabled = false; }
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
