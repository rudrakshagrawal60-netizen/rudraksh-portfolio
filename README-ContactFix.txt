Contact form repair
On localhost / 127.0.0.1, the form opens a prefilled Gmail draft.
The visitor must press Send in Gmail. If a popup is blocked, use the
Open Gmail draft or Email app links shown under the form.
On a deployed site, the form posts to /api/portfolio-contact. Direct delivery
requires Vercel Functions and Resend configuration. Live Server cannot run it.

Vercel Project > Settings > Environment Variables (Production):
RESEND_API_KEY = your Resend API key
CONTACT_TO_EMAIL = rudrakshagrawal60@gmail.com
CONTACT_FROM_EMAIL = a plain email address on your verified Resend domain
For a limited test, onboarding@resend.dev can send to your own Resend account
email. For public delivery, verify a domain you control in Resend and use
an address on that domain. Do not use an unverified Gmail address as From.
Redeploy after changing environment variables. Keep API keys out of Git.

The fallback draft address is set in contact-repair.js. Update it if needed.
The backend uses CONTACT_TO_EMAIL for direct delivery. Keep both consistent.
The endpoint sets the visitor's email as reply_to. An accepted response does
not guarantee inbox delivery. Check Resend delivery logs and spam if needed.
The in-memory throttle is best effort per server instance. Add a shared rate
limit or CAPTCHA for a public high-traffic site.
Local tests: node --test tests/contact-delivery.test.mjs
