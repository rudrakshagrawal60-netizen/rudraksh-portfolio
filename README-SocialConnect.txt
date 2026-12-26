Social Connect
Requires the earlier LinkedIn Connect update. Adds GitHub OAuth sign-in and
a Connect LinkedIn button that uses the existing LinkedIn login. Neither
integration posts to or edits social profiles. Connections are per browser.
GitHub uses a short session and displays the signed-in profile link. It does
not publish that profile to other visitors, sync repositories or push code.

Create a GitHub OAuth App in GitHub Settings > Developer settings > OAuth Apps.
Homepage URL: your actual production site URL.
Authorization callback URL: https://YOUR-DOMAIN/api/github-connect
Use the exact same URL in Vercel environment variables:
GITHUB_CLIENT_ID
GITHUB_CLIENT_SECRET
GITHUB_REDIRECT_URI
SOCIAL_SESSION_SECRET (at least 32 random bytes)
Generate the last value locally with
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
Never put secrets in Git or share them in chat. Redeploy after setting variables.
The existing LinkedIn environment variables and app setup are still required.
Use the production domain, not Live Server. Push code to GitHub after review.
The OAuth app requests no additional scopes. GitHub may reuse prior grants for
that app. Use a dedicated OAuth app for this portfolio.
Local tests: node --test tests/github-connect.test.mjs
