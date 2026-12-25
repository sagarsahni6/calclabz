# Calc Labz (calclabz.com)

Free online calculators for India — finance, health, math, engineering and more. Static HTML/CSS/vanilla JS, deployed on Vercel behind Cloudflare. Master = live: never push directly to master; use a branch + Vercel Preview, merge only after checks pass.

## Run locally
```bash
npm install
npm start          # http://localhost:3000
```

## Test
```bash
npm run test:unit  # formatINR + calculator formula known-answer tests (no browser)
npm test           # unit + Playwright smoke (needs: npx playwright install chromium)
npm run verify     # calculator + SEO verification scripts
```

## Deploy / rollback
Merge to `master` triggers the Vercel production deployment. Rollback = revert the merge commit or use Vercel instant rollback to the previous deployment. Calculator/blog URL slugs and canonicals must not change without 301 redirects in `vercel.json`.

## Owner decisions pending
- AdSense: set `ADSENSE_SLOT` in `assets/js/consent.js` (or enable Auto Ads in AdSense). Empty slot = no manual units injected.
- `/store/` (Hero Connect PDI Automator): keep / move to subdomain / noindex — owner call.
- LICENSE: not yet chosen by owner.

## Asset caching
JS/CSS are served with a 7-day cache + stale-while-revalidate and referenced with `?v=` version query strings. Bump the version (see `scripts/apply-uiux.js`) on every deploy that changes shared JS/CSS, and bump `CACHE_VER` in `sw.js` to match.
