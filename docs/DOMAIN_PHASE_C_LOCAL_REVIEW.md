# Domain launch — implementation and verification record (Phases C–E)

Initial implementation: December 1, 2026; live verification: **December 2, 2026, Asia/Manila**. Runtime release: `04329ca` through PR #57, based on former release `9fe5fda`. Status: **Phases C–E complete: https://www.ezkyosk.com/ is verified with enforced HTTPS and intended redirects**. Owner saved the full DNS backup and website DNS edits and confirmed the post-DNS mailbox retest passed. Forwarding is not configured; GitHub handles the apex/www redirect. No GoDaddy DNS edits or real form activation have been performed by the developer.

Publication record: [PR #57](https://github.com/Reniel-Relearn/Ez-Kyosk-SEO/pull/57), merge SHA `04329caa43864e479c0d01ae1c8f7f3bba76d38c`. [Pages deployment 46679777316](https://github.com/Reniel-Relearn/Ez-Kyosk-SEO/actions/runs/46679777316) succeeded; [all four main checks 46679777450](https://github.com/Reniel-Relearn/Ez-Kyosk-SEO/actions/runs/46679777450) passed. Pages custom domain changed via API from `ezkyosk.com` to `www.ezkyosk.com` and was read back successfully; ownership remains verified. Domain issue #40 meets its acceptance criteria; #41 retains the separate actual email-authentication-header check. Indexing and automatic form delivery remain off.

DNS follow-up: owner saved the four GitHub A records and correct www CNAME. Google/Cloudflare and both GoDaddy authoritative nameservers return the intended values. The early December 1 cached www-to-apex answer was transient. Apex A and both MX records match the intended setup; no conflicting apex AAAA/CAA configuration was found. The www alias resolves to GitHub IPv4/IPv6 addresses, and its inherited CAA permits Let's Encrypt. One SPF policy, both provider DKIM selector CNAMEs and DMARC remain present. No email/NS/forwarding records were changed by the developer.

Certificate recovery on December 2: GitHub confirmed valid, HTTPS-eligible DNS for both hostnames, but its certificate was still missing after the overnight wait. Following GitHub's documented recovery procedure, the verified www custom-domain binding was removed and immediately restored once, without deleting the Pages site or changing DNS. Ownership remained verified. Certificate status progressed from `new` to `approved`; strict TLS verification succeeded for www and apex, then `https_enforced=true` was enabled and read back. The certificate covers both hostnames (reported expiry March 2, 2027); this is not the domain/email subscription renewal date. No insecure certificate override was used.

Live HTTPS results: 36 responsive layouts and 24 sampled accessibility scans passed with no sampled violations, console/load errors or real preview submissions. Keyboard/menu/focus-return, independent cards, product tabs/quantities, FAQs, persistent themes and mocked form success/failure checks passed. Reduced-motion desktop/mobile visual captures and JavaScript-disabled Contact safety passed. All 67 referenced live image variants, styles, scripts and fonts match approved local build bytes. Six documents have the expected canonical/noindex/root-path metadata, robots blocks crawling, sitemap is empty, and an actual absent URL returns the custom 404. Eight GET redirect checks reach HTTPS www. The remaining old uncompressed HTTP response expired; plain curl GET and HEAD both confirmed the enforced HTTPS redirect at approximately 09:09 Asia/Manila. No redirect loop or certificate warning remains in the tested paths. The earlier HTTP-only browser attempt was blocked by the client; the successful HTTPS suite supersedes it.

Owner confirmed post-DNS email sending and receiving work. This confirms mailbox continuity, not website-form delivery or actual SPF/DKIM/DMARC message-header results. Issue #41 should remain open for that final authentication acceptance; automatic form delivery remains #42. No real form submission was made.

Local live evidence: `artifacts/domain-phase-e/live-acceptance.json`, `artifacts/domain-phase-e/https/qa-report.json`, reduced-motion Hero captures and the pre-change snapshot in `artifacts/domain-phase-d/pages-before.json`. These ignored artifacts contain test evidence, not deployed website content. The separate strict header/backdrop contrast concern (#32) is not resolved by sampled accessibility results.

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

## Phase C local verification results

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

## Cutover record and remaining approval gates

1. Owner reviewed/approved the local build and Phases D/E publication/cutover.
2. Owner saved the complete DNS backup and no-forwarding screenshot; the former Pages/build state is recorded for rollback.
3. Phase D: runtime release PR #57 deployed; Pages www setting and owner website-only DNS edits are in place. Working email DNS and nameservers were preserved.
4. Phase E complete: certificate approved, HTTPS enforced, all tested entry points/deeper paths/old review link reach HTTPS www, the stale HTTP cache has expired, live browser/asset checks passed and mailbox continuity is owner-confirmed. No further owner action is needed for the domain milestone.
5. Phase F needs separate owner approval to compare/select the inquiry provider and approve privacy, spam controls and costs. No service purchase/account setup/production form activation is authorized yet. Keep search indexing off until its own approval gate.

Purchase date is owner-confirmed December 1, 2026. Expiry/next charge dates for domain and email still need account confirmation. No cancellation or renewal reminder has been scheduled.
