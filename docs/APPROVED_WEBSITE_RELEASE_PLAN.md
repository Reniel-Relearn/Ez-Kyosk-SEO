# Approved website design — clean release preparation

December 4, 2026 · Asia/Manila. Owner approved preparing the release locally, followed by a review gate before publication.

**Current consolidated status:** Release A was published through PR #60; Release B was published through [PR #61](https://github.com/Reniel-Relearn/Ez-Kyosk-SEO/pull/61), merge `e010278`, with the successful real-flow/Reply-To/message-authentication results subsequently owner-confirmed. Release C is approved for **readiness work only**, explicitly stopping at human content/design review before indexing. See [readiness evidence and issue disposition](PRE_INDEXING_READINESS.md) and [the whole-website review](PRE_INDEXING_CONTENT_REVIEW.md). Earlier preparation prohibitions and pending labels below describe their dated checkpoints, not the current published form.

## Baselines and isolation

- Remote main verified/fetched: `b40434e17056d39c3ac3b95ff68230d6f00ec0f3`.
- Approved prototype checkpoint: `264b18d`, with final YourAI receptionist design and earlier About/navigation/header fixes.
- New worktree: `release-approved-website`; branch: `release/approved-website-design`.
- Do not merge the prototype branch wholesale. Transfer final approved source/assets only, then make the public-release cleanup here.
- Do not modify the original prototype, the dirty `EZ KYOSK` worktree containing form preparation, or the external YourAI source project.
- No push, PR, merge, deployment, DNS, secrets or live submissions until owner reviews this prepared release.

## Release A — design, not automatic inquiry collection

### A1. Consolidate approved design
- [x] Preserve current Home/order/native interfaces/industries/journey/Benefits/prices/assets.
- [x] Bring over Home About's single Learn more button, dedicated `/about-us/`, header/footer destination and `/about/` compatibility link.
- [x] Bring over package-placeholder removal and unchanged YourAI pricing teaser with Explore YourAI link.
- [x] Bring over the isolated premium AI Receptionist page, four approved assets and dedicated layout/style/viewer only.
- [x] Bring over the final border/background-band fixes without prototype notice offsets.
- [x] Exclude discarded navigation/product experiments, unused cart model/script/styles, `/our-products/`, review notices, unused cover and unrelated files.

### A2. Remove review-only behavior safely
- [x] Remove prototype banner components and hardcoded global prototypeReview switch. Keep production indexing governed by the existing explicit flag, false in deployment.
- [x] Replace the YourAI footer's local-review disclaimer with a public-appropriate description; retain true product status, screenshot/illustration labels, service limits and quotation boundaries.
- [x] Decouple the dedicated About page's generic styles from the old prototype stylesheet name; preserve its layout.
- [x] Expose a public email Contact path to `info@ezkyosk.com`; no inactive submit button, fake success or unapproved live endpoint. Explain mailto opens the visitor's email application and requires them to send.
- [x] Make Privacy describe current direct email inquiries/hosting, not a fake active web form. Use confirmed Ez Kyosk PH identity, privacy email, purpose and six-month review/twelve-month deletion rule. Provider retention/deletion administration remains a release-B review item, not an invented legal compliance guarantee.
- [x] Keep `PUBLIC_FORM_ENDPOINT` empty and do not include Worker/Brevo changes or keys in Release A.

### A3. Verification and local handoff
- [x] Update build assertions for public presentation, source isolation, direct-email Contact and flag-controlled search policy. Test-only indexing enabled case must not become the deploy setting.
- [x] Keep `/yourai/` and `/about-us/` noindex until the separate search-launch approval; no eligibility-list change in this release.
- [x] Run root/subpath/configuration matrix, protected assets, unit/source scope checks and responsive/accessibility/browser tests.
- [x] Verify no review notices, hidden prototype routes, dead inquiry forms, new horizontal bands or unapproved network requests.
- [x] Commit scoped milestones locally, provide separate release preview and wait for owner review. Original prototype remains at port 4350.

### A4. Publication — complete December 4, 2026

The owner approved publication after local review. [PR #60](https://github.com/Reniel-Relearn/Ez-Kyosk-SEO/pull/60) merged as `b4bb042e87f46cb5137bbfe329d32948a7148f89`. All four PR checks and post-merge checks passed. [Pages deployment](https://github.com/Reniel-Relearn/Ez-Kyosk-SEO/actions/runs/47296994914) succeeded. Live: https://www.ezkyosk.com/ and https://www.ezkyosk.com/yourai/.

Live browser verification repeated all 100 layouts and 29 accessibility scans successfully, including navigation, direct email, screenshot controls and no-JavaScript behavior. HTTP/apex/www redirects resolve to HTTPS www. Public pages remain noindex and automatic inquiries remain disabled. No real email was sent by verification. Historical local-preparation restrictions below have been superseded only for this approved design publication, not for form/search activation.
After approval: push focused release branch, open PR, pass CI, inspect diff, merge to main and monitor existing Pages workflow. Verify www/apex HTTPS, Home/About Us/YourAI/Offers/Contact, images and mobile. Report deployment/PR links and previous commit rollback target. No DNS/hosting migration is expected.

## Release B — inquiry delivery (separate branch and approval gates)

1. Isolate existing uncommitted Worker/form/privacy preparation without unrelated changes. Record that owner has created the restricted Brevo key privately; account existence is not proof of transactional sending permission.
2. Reconcile public Contact/Privacy with actual responsive Turnstile frontend and validated Worker. Keep backend/frontend collection switches off.
3. Human-only: authenticate owner accounts; confirm sending permission/verified sender; enter `BREVO_API_KEY` and `TURNSTILE_SECRET_KEY` directly as Worker secrets, never source/chat/PUBLIC_ values.
4. Verify dedicated Worker namespace/rate binding, exact origin/hostname/action checks, recipient and Reply-To, limits/timeouts/failure messages. No nameserver migration or inquiry database is required.
5. Finalize provider processing/log retention, monitoring owner/cadence and deletion procedure. No automatic failure alerts, durable retries, CRM/SMS or autoresponders are included without further approval.
6. Obtain authorization for controlled harmless live tests. Verify real Turnstile, Brevo acceptance, actual GoDaddy inbox/spam receipt, Reply-To and authentication. Acceptance is not proof of delivery; ambiguous submission is not automatically resent.
7. Owner reviews/approves activation; merge focused frontend/privacy PR, configure public endpoint/activation flags, deploy and retest one consented real submission/reply. Keep direct email fallback and disable switch rollback.
8. Update documentation and resolve only verified issue scope. API/Turnstile secrets never enter this design release.

## Release C — search launch and operational handoff

Separately approve crawl eligibility, sitemap, canonicals and indexing flag; exclude placeholder Articles and legacy redirects. Add approved new routes only at that gate. Review search-engine verification/submission, secret expiry/inactivity, initial daily delivery checks, retention administration and domain/email renewal dates. Automatic reminders or alerts require explicit scheduling/configuration, not a claim that documentation alone performs them.

## Completion definition

Release A finished at **A4 verified publication**. Release B finished at PR #61 publication and subsequent owner-confirmed live acceptance; its historical gates and rollback are in [the inquiry launch plan](INQUIRY_DELIVERY_LAUNCH_PLAN.md). Release C readiness/reconciliation is authorized, but content changes, indexing and search submissions remain subject to the explicit human gates in the current readiness report. Original prototype and unrelated dirty worktree remain preserved.

## A3 completed locally — publication review pending

Release preview: http://127.0.0.1:4352/ (YourAI `/yourai/`, Contact `/contact/`, Privacy `/privacy/`). See [the local handoff](APPROVED_WEBSITE_RELEASE_REVIEW.md). Six builds, three policy unit tests, 72 protected assets, source/approved-asset audit, 100 responsive/theme layouts, 29 accessibility scans and 60 header pixel/scroll cases passed. Contact/Privacy visuals inspected. No production state changed; A4 and Releases B/C remain pending their approvals and human steps.
