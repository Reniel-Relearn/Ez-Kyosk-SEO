# Domain launch — Phase C local review

Date: December 1, 2026 (Asia/Manila). Branch: `prepare/domain-phase-c`, based on published `9fe5fda`. Status: **local review approved; Phases D/E publication and cutover authorized, release preparation in progress**. Owner confirmed the DNS zone backup is saved. The supplied Forwarding screenshot shows both domain and subdomain forwarding are not configured. Keep forwarding unchanged; GitHub will handle the apex/www redirect after correct DNS setup. No GoDaddy DNS edits or real form activation have been performed.

Pre-change cutover baseline: authenticated GitHub access succeeds; remote main is `9fe5fda`. Pages custom domain is `ezkyosk.com`, ownership verified, HTTPS enforcement off. Public apex A answers are `15.197.148.33` and `3.33.130.190`, and www is a CNAME to `ezkyosk.com`, not GitHub. The two public MX records match GoDaddy Professional Email. Public observations are not a substitute for the owner-held complete DNS backup. Publication and www Pages configuration may now proceed; stop for owner-only GoDaddy website DNS edits and later mailbox retesting.

## Review links

- Root-domain preparation: http://127.0.0.1:4340/
- Contact and email fallback: http://127.0.0.1:4340/contact/
- Old-path compatibility preview: http://127.0.0.1:4341/Ez-Kyosk-SEO/

These local servers must remain running. Neither URL proves the public custom domain is configured. The 4340 server serves the tested root snapshot, not an automatically rebuilding development server.

## Implemented scope

1. Prepared the Pages workflow for `BASE_PATH=/` and `SITE_URL=https://www.ezkyosk.com`. This workflow is edited locally only: publishing it must be coordinated with Phase D, not pushed independently into the old subpath deployment.
2. Added an explicit `PUBLIC_SEARCH_INDEXING_ENABLED` switch. Missing/invalid values or no canonical origin keep indexing blocked. The prepared deployment explicitly uses `false`: every page has `noindex, nofollow`, robots disallows crawling and the sitemap is empty. This is a search-launch control, not authentication or a privacy barrier.
3. Kept Articles, legacy compatibility routes, 404 and unknown future pages outside the indexing allowlist even in the test-only enabled configuration. Eligible future sitemap routes are Home, Offers, Contact and Privacy; launch still needs approval.
4. Prepared `PUBLIC_CONTACT_EMAIL=info@ezkyosk.com` for the existing email fallback. Kept `PUBLIC_FORM_ENDPOINT` empty. Contact remains preview-only: a mailto link opens the visitor's email app; it does not automatically send a request. No database, mail credentials or new service were added.
5. Retained root/subpath URL support and existing navigation/section redirects. Canonical, sharing and schema URLs now use the prepared www origin without implicitly enabling indexing.
6. Adapted preservation checks to normalize hosting-base and emitted-logo filename metadata only. The original golden fixture, image-byte checks and protected CSS remain unchanged; all 72 protected asset checks pass.
7. Added policy tests, a six-build matrix, focused browser checks and configurable browser-report folders/local preview paths. Prepared CI checks for root, legacy and explicit indexing configurations. The enabled-indexing case is a test only, not a deployment.

No visual redesign or content expansion was included. The Benefits white-heading revision and new dedicated page for EzKyosk Ordering/YourAI Receptionist remain separate later tasks.

## Verification results

| Check | Result |
| --- | --- |
| Search policy/normalization unit tests | 3 passed |
| Build variants | 6 passed: legacy; root without domain; default-off; invalid flag; test-only enabled; prepared root with false flag |
| Static build checks and original asset preservation | Passed in all six variants; 72 protected assets retained |
| Responsive browser checks | 36 per hosting path, 72 total; six widths from 320 to 1920px |
| Sampled automated accessibility scans | 24 per path, 48 total; no violations in these samples |
| Metadata, canonical, path and redirect checks | 80 passed across 10 routes, two widths, two themes and both hosting paths |
| Home layout/copy parity | Exact geometry and copy match across both paths at tested widths/themes, with reduced motion |
| JavaScript-disabled Contact checks | 2 passed; form remains inactive |
| Keyboard, themes, quantities, tabs, FAQ, form mocks | Passed on both paths; zero preview POSTs; mocked success and failure passed |
| Browser console/load failures | None observed in these suites |
| Visual spot checks | Desktop light and mobile dark Hero inspected; existing presentation retained |
| Git whitespace check | `git diff --check` passed |

These automated accessibility samples do not resolve the separately tracked strict header/backdrop contrast issue (#32). No live DNS, TLS certificate, actual inbox delivery or public custom-domain acceptance was tested in Phase C.

Local evidence (ignored artifacts, not publication content):

- `artifacts/domain-phase-c/build-matrix.json` and six build logs
- `artifacts/domain-phase-c/qa-root/qa-report.json`
- `artifacts/domain-phase-c/qa-legacy/qa-report.json`
- `artifacts/domain-phase-c/browser/metadata-and-paths.json` and Hero captures

## Reproduce locally

Run `npm run check:domain`. It builds/verifies all six cases, saves root/legacy snapshots and leaves `dist` in the root-ready, noindex, form-disabled state.

For the root snapshot in PowerShell:

```powershell
$env:REVIEW_ROOT='artifacts/domain-phase-c/root-prepared/site'
$env:REVIEW_BASE_PATH='/'
$env:REVIEW_PORT='4340'
node scripts/serve-review.mjs
```

In another terminal, serve the legacy snapshot with `REVIEW_ROOT=artifacts/domain-phase-c/legacy-review/site`, `REVIEW_BASE_PATH=/Ez-Kyosk-SEO` and `REVIEW_PORT=4341`.

Run `node scripts/qa-domain-preparation.mjs` with both servers available. Run the general suite separately for each path using `QA_BASE_URL` and distinct `QA_ARTIFACT_DIR` values, then `npm run qa`.

## Next approval gate — no automatic cutover

1. Owner reviews the local build and exact scoped diff; approve publication/cutover separately.
2. Save complete DNS, forwarding and current Pages settings, plus rollback evidence. Preserve every working email record and the verified ownership TXT.
3. Follow Phase D of the [launch plan](DOMAIN_EMAIL_LAUNCH_PLAN_2026-12-01.md): coordinate the www Pages setting, approved root build publication and website-only A/CNAME edits. Do not publish the root build as a completed migration under the old subpath.
4. Follow Phase E: verify www/apex redirects, HTTPS, assets/pages and mailbox send/receive. Do not claim domain launch complete before these pass.
5. Keep indexing off. Provider selection, privacy approval and actual inquiry delivery belong to later phases; verify real delivery before enabling the production form.

Purchase date is owner-confirmed December 1, 2026. Expiry/next charge dates for domain and email still need account confirmation. No cancellation or renewal reminder has been scheduled.
