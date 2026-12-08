# The American Abundance Project

An independent personal policy proposal by Brent A. Wardrip for a changing economy. Not enacted legislation, an official score, or a forecast.

## Version 3.2 (December 8, 2026)

- Direct reading paths and calculator links, everyday life examples, clearer guardrails and FAQs, and grouped evidence with working deep links. All previous reforms, calculations, and technical sources remain intact.

## Version 3.1 (December 8, 2026)

- Reader-first presentation, dated BLS employment/inflation and Census AI-adoption context, three-stage family budget example, and plain-language explanation and practical example for every policy pillar.
- Detailed technical notes, linked sources and safeguards remain accessible in the policy document, with a glossary and shorter navigation.
- Calculator reading guides, accessible units and meaningful live scenario summaries; model formulas and assumptions remain unchanged.

## Version 3.0 (December 8, 2026)

- Five accessible public objectives and all thirteen expanded policy pillars.
- Detailed policy architecture: economic flows, fiscal and tax-base guardrails, two-speed activation and level-based recovery, six futures, implementation tracks, risk register, distributional scorecard, source links and revision history.
- Integrated economic stress lab (`public/economy.html`): six editable presets linking labor, production-capacity proxy, household income, independently modeled essential costs, liquidity, investment shock, tax-base receipts, support expenditures and 10–30-year debt dynamics. Explicit hypothetical assumptions, not an equilibrium model.
- Seven focused models retained; fiscal model now compounds debt and separates primary deficits from interest, income floor includes realized nonlabor income, youth accounts model fees and a market shock.
- Private, dependency-free static pages, responsive layout, no servers, credentials, API keys or tracking.

## Preview and test

```sh
python3 -m http.server 8000 --directory public
# In another terminal:
node --test tests/*.test.js
```

Open http://localhost:8000; detailed policy at /policy.html and integrated lab at /economy.html. All calculations happen in the browser.

## Deployment

Vercel serves public/ and deploys from the connected production branch (main). Preserve existing URL and share metadata.
