# The American Abundance Project

An independent policy proposal by Brent A. Wardrip for an AI-driven economy.

## Version 2.0

- Thirteen public-facing reforms, with a separate detailed legislative framework (`public/policy.html`).
- Seven private, dependency-free interactive economic models: family budget, prosperity fund, income floor, work sharing, federal budget, youth ownership and labor transition.
- Fiscal rules, measurable (proposed) triggers, conditional transition scenarios, constitutional guardrails, evidence and revision history.
- Responsive, accessible static pages. No databases, credentials, API keys or tracking are required.

## Preview locally

From the repository root:

```sh
python3 -m http.server 8000 --directory public
```

Open http://localhost:8000. All simulator calculations run in the browser. Visit `/policy.html` for implementation detail.

## Test arithmetic

```sh
node --test tests/models.test.js
```

## Deployment

Vercel serves `public/` and is connected to the production branch (`main`). Push changes to that branch to trigger a production deployment.

The policy proposals, triggers and simulators are illustrative, not existing government programs, budget scores, individualized advice or forecasts.
