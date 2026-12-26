Developer Lab

Install using the ZIP picker command supplied in chat. Run it in the portfolio
root containing index.html. The installer backs up replaced files in a temporary
folder and adds the CSS and module script to index.html. Open Live Server and
scroll to Developer Lab. The fragment developer-lab.html is fetched over HTTP.

Included tools
1. Logistic regression playground with a deterministic synthetic dataset.
2. Local API simulator for products and orders.
3. Model card with baseline holdout metrics and limitations.
4. Before/after slider. Select local PNG, JPEG or WebP images up to 2 MB.
   Selected images stay in the current browser session.
5. Technical decision viewer with editable example decisions.
6. Release history with editable entries.
7. Read-only SQL subset over sample tables.
8. Meeting request by email. The recipient must confirm the time by reply.
9. Limited local security report viewer. Generate a report first.
10. Browser session navigation, LCP and CLS measurements where supported.
11. Project documentation hub.
12. Single-page project report PDF download.
13. Synthetic dataset filters and class distribution.
14. Reproducible baseline and current-model comparison.
15. Filterable example roadmap.

Security report
From the Git project root run
  node tools/generate-security-report.mjs
Review assets/developer-lab/security-report.json before committing it if you
want it visible on the deployed site. The scan checks a few known secret
patterns in Git-visible text files and configured header names in vercel.json.
It does not verify the deployed headers or replace a comprehensive audit.

Tests
  node --test tests/developer-lab.test.mjs

Customization
Edit developer-lab-core.mjs for project descriptions, decision examples,
releases, roadmap and meetingEmail. Replace examples with verified project facts.
The meeting form opens a mail draft and does not reserve a slot.
The model, API, SQL and research tools run locally on synthetic sample data.
SQL supports SELECT columns FROM table, optional WHERE, ORDER BY and LIMIT.
No external AI key or paid service is required for these tools.
