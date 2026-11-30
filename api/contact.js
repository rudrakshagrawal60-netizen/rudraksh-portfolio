export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name, email, message } = req.body || {};
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim();
  const cleanMessage = String(message || '').trim();

  if (!cleanName || !cleanEmail || !cleanMessage) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }

  const ownerEmail = 'rudrakshagrawal60@gmail.com';
  const portfolioUrl = 'https://rudraksh-portfolio-rho.vercel.app';
  const resendApiKey = process.env.RESEND_API_KEY;
  const web3FormsKey = process.env.WEB3FORMS_ACCESS_KEY;

  const visitorText = [
    `Hi ${cleanName},`,
    ``,
    `Haan, aapka message Rudraksh Agrawal ko receive ho chuka hai.`,
    ``,
    `--- Query Preview ---`,
    `Name: ${cleanName}`,
    `Email: ${cleanEmail}`,
    `Your Question / Message:`,
    `${cleanMessage}`,
    `---------------------`,
    ``,
    `Rudraksh will review your query and reply soon.`,
    `Phone: +91 9634350854 | Portfolio: ${portfolioUrl}`
  ].join('\n');

  const visitorHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff; color: #0f172a;">
      <h2 style="margin: 0 0 8px; color: #4338ca;">Confirmation: Message Received</h2>
      <p style="margin: 0 0 14px; color: #334155;">Hi <strong>${escapeHtml(cleanName)}</strong>,</p>
      <p style="margin: 0 0 16px; color: #334155; line-height: 1.6;">
        Haan, aapka message <strong>Rudraksh Agrawal</strong> ko receive ho chuka hai. Niche aapki bheji hui query ka preview diya gaya hai:
      </p>
      <div style="background: #f8fafc; border-left: 4px solid #06b6d4; padding: 14px 16px; border-radius: 8px; margin-bottom: 16px;">
        <p style="margin: 0 0 6px; font-size: 13px; color: #475569;"><strong>Name:</strong> ${escapeHtml(cleanName)}</p>
        <p style="margin: 0 0 10px; font-size: 13px; color: #475569;"><strong>Email:</strong> ${escapeHtml(cleanEmail)}</p>
        <p style="margin: 0 0 4px; font-size: 13px; color: #475569;"><strong>Question / Message:</strong></p>
        <p style="margin: 0; font-size: 14px; color: #0f172a; white-space: pre-line;">${escapeHtml(cleanMessage)}</p>
      </div>
      <p style="margin: 0; font-size: 12px; color: #64748b;">
        Rudraksh Agrawal • +91 9634350854 • <a href="${portfolioUrl}" style="color: #4338ca;">${portfolioUrl}</a>
      </p>
    </div>
  `;

  let ownerDelivered = false;
  let visitorConfirmationDelivered = false;

  // 1. If Resend API key is configured, send real emails to BOTH owner and visitor
  if (resendApiKey) {
    try {
      const fromAddr = process.env.RESEND_FROM || 'RudrakshAI <onboarding@resend.dev>';
      const [visitorRes, ownerRes] = await Promise.all([
        fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: fromAddr,
            to: [cleanEmail],
            reply_to: ownerEmail,
            subject: 'Confirmation: Aapka mail Rudraksh Agrawal ko receive ho chuka hai',
            html: visitorHtml,
            text: visitorText
          })
        }),
        fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: fromAddr,
            to: [ownerEmail],
            reply_to: cleanEmail,
            subject: `New Portfolio Query from ${cleanName} (${cleanEmail})`,
            html: `
              <div style="font-family: Arial, sans-serif; padding: 20px;">
                <h3>New Portfolio Query</h3>
                <p><strong>Name:</strong> ${escapeHtml(cleanName)}</p>
                <p><strong>Email:</strong> ${escapeHtml(cleanEmail)}</p>
                <p><strong>Message:</strong></p>
                <p style="white-space: pre-line; background: #f1f5f9; padding: 12px; border-radius: 6px;">${escapeHtml(cleanMessage)}</p>
              </div>
            `,
            text: `Name: ${cleanName}\nEmail: ${cleanEmail}\n\nMessage:\n${cleanMessage}`
          })
        })
      ]);

      if (ownerRes.ok) ownerDelivered = true;
      if (visitorRes.ok) visitorConfirmationDelivered = true;
    } catch (e) {}
  }

  // 2. Optional Web3Forms delivery to owner
  if (!ownerDelivered && web3FormsKey) {
    try {
      const wRes = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_key: web3FormsKey,
          subject: `New Portfolio Query from ${cleanName}`,
          from_name: cleanName,
          email: cleanEmail,
          replyto: cleanEmail,
          message: cleanMessage
        })
      });
      const wData = await wRes.json();
      if (wRes.ok && wData.success) ownerDelivered = true;
    } catch (e) {}
  }

  // 3. FormSubmit delivery to owner + _autoresponse attempt
  if (!ownerDelivered) {
    try {
      const fsRes = await fetch(`https://formsubmit.co/ajax/${ownerEmail}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          message: cleanMessage,
          _replyto: cleanEmail,
          _subject: `New Portfolio Query from ${cleanName}`,
          _autoresponse: visitorText,
          _captcha: 'false',
          _template: 'table'
        })
      });
      const fsData = await fsRes.json();
      if (fsRes.ok && (fsData.success === 'true' || fsData.success === true)) {
        ownerDelivered = true;
      }
    } catch (e) {}
  }

  if (!ownerDelivered) {
    return res.status(502).json({ error: 'Unable to deliver message right now.' });
  }

  return res.status(200).json({
    success: true,
    ownerDelivered,
    visitorConfirmationDelivered,
    visitorEmail: cleanEmail,
    visitorName: cleanName,
    visitorMessage: cleanMessage,
    confirmationText: visitorText
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}