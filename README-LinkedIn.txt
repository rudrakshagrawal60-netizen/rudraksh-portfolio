LinkedIn Portfolio Connection

Features
- Owner connection with optional reviewed name/email export for the resume.
- LinkedIn sign-in for the public recruiter view.
- Encrypted HttpOnly session cookies, OAuth state and OIDC ID-token checks.
- No automatic full LinkedIn resume import or automatic publishing.

Install
Use the ZIP picker PowerShell command in chat from your portfolio root.
The installer backs up replaced files and preserves an existing
assets/linkedin-profile.json. It does not change .env or deploy anything.

LinkedIn setup
1. Create an app at https://www.linkedin.com/developers/ . Follow LinkedIn's
   Page association and verification requirements if prompted. Review and
   customize linkedin-privacy.html before publishing it. The app may require
   a publicly accessible privacy policy URL.
2. In Products request Sign In with LinkedIn using OpenID Connect.
3. In Auth add the exact authorized redirect URL
   https://YOUR-PRODUCTION-DOMAIN/api/linkedin-auth
4. In Vercel Project Settings > Environment Variables set
   LINKEDIN_CLIENT_ID       = app client ID
   LINKEDIN_CLIENT_SECRET   = app client secret
   LINKEDIN_SESSION_SECRET  = a random secret of at least 32 bytes
   LINKEDIN_REDIRECT_URI    = the exact redirect URL above
   LINKEDIN_OWNER_SUB       = leave unset for initial owner setup
   Generate a session secret locally with
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   Never commit secrets or paste them into chat. Redeploy after changes.
5. On your production domain open LinkedIn Connection and choose Connect my
   LinkedIn. After sign-in copy the account ID shown for initial setup into
   LINKEDIN_OWNER_SUB in Vercel. Redeploy and reconnect as the same account.
6. Review the name and optional email. Download linkedin-profile.json, place
   it in assets/ replacing the disabled placeholder, review it, then commit
   and deploy. Selected values become public and may remain in Git history.
   This updates the interactive resume header. The existing PDF asset must
   be exported separately from Resume > Print / Save PDF.

Recruiters choose Recruiter sign in with LinkedIn. They can open the public
recruiter view. Sign-in does not verify a person's employment or identity.
The owner export is limited to the configured LinkedIn subject. No access or
refresh token is persisted. Sign out clears the local session cookie.

Run local unit tests
  node --test tests/linkedin-auth.test.mjs
Live Server serves static files only. OAuth needs the deployed Node API and
matching domain, or a correctly configured local backend and redirect URI.
The production URI must match the host where you start sign-in.

Optional full resume import
Request a copy of your data from LinkedIn Settings & Privacy > Data privacy.
After downloading and extracting the archive, choose Positions.csv,
Education.csv, Skills.csv or Certifications.csv in the owner panel.
Only these file types are accepted. Review the preview and select the
sections to include. The CSV files are processed locally in the browser.
The downloaded profile JSON can contain selected personal data. Review it
for duplicates and private information before committing it to a public repo.
Imported sections are appended to the interactive resume. The parser supports
common English CSV headers; other export formats may require editing.
Run both tests with
  node --test tests/linkedin-auth.test.mjs tests/linkedin-import.test.mjs
