# Versalo landing page

One-page landing for Versalo, a fictional product that translates Shopify stores into 30 languages. Built with Astro.

Live: https://jekich.github.io/versalo/

```bash
npm install
npm run dev      # local development
npm run build    # type check and build to dist/
npm test         # Playwright tests (run `npx playwright install chromium` once)
BASE_URL=https://jekich.github.io/versalo/ npm test   # same tests against the live site
```

Every push to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`.

The signup form is a demo: it validates in the browser and pushes `generate_lead` to `window.dataLayer`, but sends and stores nothing.
