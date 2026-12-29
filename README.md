# CPT Development website, Draft 2

English and Chinese website (Chinese pages are in `zh/`). Static files, no build step needed to view it.

- Every page has a `noindex` tag while this is a draft. Remove it when the site goes live on its final domain.
- Chinese pages are generated from the English pages: `python3 tools/build_zh.py`

## Vercel (the official site)

Vercel runs `node tools/build_prod.mjs` and serves `dist/`; `vercel.json` holds the redirects from the old cpttraining.my addresses. The build points every address at https://cpttraining.my and keeps `noindex` until launch.

Environment variables in the Vercel project (Production only), then redeploy:

- `SITE_LIVE=1` on launch day, after cpttraining.my points at Vercel: removes `noindex` and adds the Search Console tag.
- `SITE_TRACKING=1`: adds the old Google Tag Manager, Meta Pixel and Google Ads tags behind cookie consent and updates the privacy notice.
