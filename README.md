# Ez Kyosk marketing website

An Astro marketing website for Ez Kyosk, designed for local review before production launch. The repository contains the website only; kiosk ordering, payment, POS, inventory, and order-processing services run outside this codebase.

Published website: **https://www.ezkyosk.com/**. The former GitHub Pages review URL redirects here.

Brand name and original logo/icon sources: [brand guidelines](docs/BRAND_GUIDELINES.md). Run `node scripts/prepare-brand-assets.mjs` after an approved source-logo update to refresh favicon/social derivatives.

## Review locally

Install Node.js 24 or a compatible current version, then run:

```text
npm ci
npm run build
npm run verify
npm run preview -- --port 4322
```

Open `http://127.0.0.1:4322/`. On Windows, `Open Ez Kyosk.cmd` performs the build-and-preview workflow automatically.

For active editing, use `npm run dev`. Run `npm run qa` while a preview is available on port 4322 to execute the responsive browser, keyboard, form, image, and accessibility suite.

## Configuration

Copy `.env.example` to `.env` for local configuration. Keep real environment values out of version control.

- `SITE_URL` sets the canonical origin. It does not by itself authorize indexing.
- `BASE_PATH` is `/` for the custom domain; legacy review builds use `/Ez-Kyosk-SEO`.
- `PUBLIC_SEARCH_INDEXING_ENABLED` defaults off. Only the exact value `true`, together with SITE_URL, enables eligible published pages. Reserved Articles, compatibility routes and 404 remain noindex.
- `PUBLIC_FORM_ENDPOINT` is an approved managed inquiry endpoint.
- `PUBLIC_CONTACT_EMAIL` is the approved public business contact address.

The owner-approved custom-domain cutover is published through PR #57. The deployment uses `https://www.ezkyosk.com`, indexing off, `info@ezkyosk.com` and no form endpoint. HTTPS is enabled; automatic inquiry delivery and search indexing still require separate approval. Preserve working email DNS during any future domain changes.

Run `npm run check:domain` for six build configurations and unchanged golden asset checks. It leaves `dist` as the root-domain blocked-indexing preview. For that build on Windows:

```powershell
$env:REVIEW_PORT='4340'
$env:REVIEW_BASE_PATH='/'
node scripts/serve-review.mjs
```

Open `http://127.0.0.1:4340/`. For a legacy snapshot, set `REVIEW_ROOT=artifacts/domain-phase-c/legacy-review/site`, `REVIEW_BASE_PATH=/Ez-Kyosk-SEO` and another port. Browser suites use `QA_BASE_URL` and optional `QA_ARTIFACT_DIR` for isolated reports; the domain-specific suite uses `QA_ROOT_URL` and `QA_LEGACY_URL` (defaults: ports 4340 and 4341). See the [Phase C local review record](docs/DOMAIN_PHASE_C_LOCAL_REVIEW.md) for results and the publication gate.

## Current status

GitHub Pages serves the approved website at the custom domain with HTTPS. The owner confirmed GoDaddy Professional Email sends and receives after the DNS changes. The site remains unindexed and Contact remains preview-only: production inquiry delivery needs an approved provider, privacy wording and verified delivery; search indexing is a separate launch gate. Domain/mail renewal dates still need account confirmation.

See [the owner guide](docs/OWNER_GUIDE.md), [development progress](docs/DEVELOPMENT_PROGRESS.md), [project roadmap](docs/PROJECT_PLAN.md), and [deployment guide](docs/DEPLOYMENT_GUIDE.md).
