# The American Abundance Project

An independent economic policy proposal by Brent A. Wardrip for an AI-driven economy. It presents ten policy reforms, four interactive illustrative economic calculators, a phased transition roadmap, frequently asked questions, and primary-source references.

The website is a dependency-free static site. Its source lives in `public/`, with Vercel configured to serve that directory. No credentials, databases, or API keys are required.

## Preview locally

From the repository root:

```sh
python3 -m http.server 8000 --directory public
```

Open http://localhost:8000. JavaScript runs entirely in the browser.

## Deployment

Vercel is configured for the production branch (`main`). Push changes to the repository to trigger new deployments after Git integration is connected.

The policy proposals and simulators are illustrative, not existing government programs or forecasts.
