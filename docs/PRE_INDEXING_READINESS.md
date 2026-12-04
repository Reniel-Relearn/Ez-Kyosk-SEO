# Pre-indexing readiness and human review gate

December 4, 2026 · Asia/Manila. Baseline: published `e010278c8df01a485e635eef9778f594c91ec734`, [PR #61](https://github.com/Reniel-Relearn/Ez-Kyosk-SEO/pull/61), [successful Pages deployment](https://github.com/Reniel-Relearn/Ez-Kyosk-SEO/actions/runs/47343521495). Review branch: `chore/pre-indexing-readiness` in the isolated `inquiry-delivery-preparation` worktree.

**Status: STOP FOR HUMAN CONTENT/DESIGN REVIEW. Indexing is not authorized.** Owner approved the readiness work, explicitly requiring review of all public content before search launch. This report supersedes older current-status paragraphs in the historical phase documents; it does not erase their dated evidence.

## What is complete

- Website, custom domain, www/apex HTTPS and professional mailbox are published and operational.
- About Us and the separate premium YourAI receptionist showcase are published through [PR #60](https://github.com/Reniel-Relearn/Ez-Kyosk-SEO/pull/60). The main navigation and the quotation-based boundaries remain unchanged.
- The real Contact form and matching Privacy notice are published through PR #61. Production Worker version `4c0c92f6-2adf-4f3e-a04b-7b5314d6e241` was verified during release; this readiness pass does not redeploy it or retrieve credentials.
- Owner reported the normal-browser live form working. In the subsequent acceptance reply, owner explicitly confirmed **Reply-To and SPF, DKIM and DMARC all pass**. These are owner-confirmed results, not an independent inspection of private message headers. No additional real notification was sent during this audit.
- Owner approved the manual monitoring and correspondence-retention routine below.
- Read-only public checks during this pass: seven principal pages and four compatibility routes return 200; literal `/404.html` returns 200 as a static file, while an actually nonexistent route returns 404. All inspected HTML remains noindex. Public Contact has the enabled form and expected fixed endpoint.
- Live `robots.txt` remains `User-agent: *` / `Disallow: /`. Live sitemap has zero URL entries. No Search Console/Bing verification, sitemap submission, indexing request, DNS change or search-policy edit was performed.
- The existing external Explore Ez Kyosk destination at `https://reniel-relearn.github.io/EZ-Kyosk/` returned HTTP 200. This establishes reachability, not acceptance of that separate application's functionality or whether it remains the preferred demonstration destination.

## Verification performed

| Check | Result and limitations |
| --- | --- |
| Existing inquiry/search regression tests | 72 passed. Provider responses are mocked; these do not replace the owner's real delivery test. The first sandbox attempt could not spawn Node test processes; the normal isolated test run then passed with the required execution permission. |
| Production-shaped local build | Passed with the same public form flags and search indexing false. No website source or deployment configuration changed. |
| Build assertions and asset preservation | Passed; 72 protected assets retained. The verifier's historical “direct email” summary does not imply that the published form is disabled. |
| Document inventory | 12 documents inspected, including all seven public pages, hidden product panels, FAQ answers, compatibility pages and the error page. Seven public pages have one H1, one expected canonical and noindex. |
| Live HTTP checks | 15 read-only GETs passed, including robots, sitemap and one actually missing URL. |
| Header contrast | **Failed: 14 of 416 sampled normal-text checks**, lowest 1.351:1 against 4.5:1. The failures are on synthetic worst-case backdrops, not the sampled actual-page positions. See the narrow interpretation below. |
| Browser errors | Zero page exceptions. Twelve external challenge-loader requests were intentionally blocked; real CAPTCHA and provider delivery were not exercised. All browser requests other than local GETs were blocked. |

Reproduce the audit with the public production-shaped build served locally on port 4355 and `READINESS_LIVE=true node scripts/audit-pre-indexing.mjs`. The script accepts only a loopback browser target, never submits forms, and emits ignored evidence to `artifacts/pre-indexing/report.json`. Exit 1 currently means a real measured contrast failure, not a passing audit. Screenshots/JSON are ignored local evidence, not customer records or committed assets.

The old `qa-translucent-header.mjs` assumes a gradient even at the top of every page. The accepted December design deliberately uses a transparent opening header. That old shape assumption cannot be used to declare a regression or discard the contrast concern. The new audit records current pixels without changing WCAG thresholds.

## Header decision needed — issue #32

The scrolled header still composites a 50%-opaque gradient over content. Over an artificial black backdrop in light mode, seven navigation labels fail; over artificial white in dark mode, seven fail. The 384 actual-page samples at 390/1440px and scroll positions 0/600 passed. These positions are samples, not proof of every scroll location, hover/focus state, zoom level or photograph.

Two **temporary in-memory browser trials only** were compared. No CSS was saved:

| Scrolled header alternative | Stress samples | Text failures | Minimum across navigation and CTA |
| --- | --- | --- | --- |
| 94% gradient opacity | 32 | 0 | 5.169:1 |
| Opaque gradient | 32 | 0 | 5.169:1 |

Recommendation: approve a **94%-opaque scrolled gradient**, preserving the accepted transparent page opening, no blur, no border, colors, dimensions and navigation. This keeps a small amount of translucency while providing more contrast headroom. The current header remains unchanged until that appearance is approved. The trials above cover rest-state text, not a complete accessibility certification.

After approval: change only the scrolled gradient alpha tokens; test actual and extreme backdrops, rest/hover/current/focus states, theme/menu icons and focus indicators, mobile expanded menu, keyboard, no-JavaScript fallback, page-top seams, both themes, all pages and zoom/reflow. Obtain visual acceptance and separate publication approval before any deployment. Do not silently reintroduce the horizontal band at the page opening.

## Operational handoff

Owner: the person maintaining Ez Kyosk PH's business mailbox, who accepted responsibility in this conversation.

- **Approved:** daily Inbox/Spam and Brevo-failure checks for the first week and after releases; weekly delivery/quota checks afterward. Check failures as well as the presence of successful notifications. A quiet inbox is not proof that no inquiry was attempted.
- **Approved:** manually review correspondence six months after its last exchange; delete within twelve months of that exchange. Later correspondence resets the period. This is not an automatic mailbox-deletion service or a policy for separate customer contracts.
- For privacy requests, locate the relevant inquiry using minimal context, verify the requester before disclosure/change, and administer mailbox/provider deletion under the published notice. Provider logs/backups are not automatically erased by mailbox deletion.
- Brevo one-month transactional logs and no stored previews are owner-reported saved settings. Do not claim independently audited retention, automatic loss recovery or legal certification.
- Worker observability remains off by the existing privacy decision. Structured application result codes exist, but no stored request logs, traces, automated delivery alerts, retry queue or database were introduced. The Workers review flags the diagnostic limitation; enabling observability would require its own privacy/configuration approval.
- **Owner still needs to check privately:** actual domain and mailbox renewal/charge dates, auto-renew status and current Brevo key expiry/inactivity policy. Purchase date is December 1, 2026; do not infer the next charge solely from that date. Do not post account screenshots containing credentials or payment details.
- No calendar reminder or recurring automation was scheduled. Manual monitoring does not provide guaranteed detection of every failed attempt.
- Retain the existing disabled Worker rollback version `f0522717-fbf4-409b-b190-324b07b3d24b` and the frontend disable instructions in `workers/inquiries/README.md`. Preserve the processing notice for already received inquiries if collection is disabled later.

## GitHub issue reconciliation

There were **18 open issues** at the start of this pass. Approved scope is to update and close verified completed work, not treat every old issue as a current reproduced bug. Release links and current owner confirmations support the following disposition:

| Issue | Disposition |
| --- | --- |
| #41 branded email | Complete: working mailbox and owner-confirmed message authentication. Close with evidence and no private headers. |
| #42 inquiry delivery | Complete for the agreed no-database, no-auto-retry workflow: published form, real receipt and owner-confirmed Reply-To/authentication. Close; do not claim guaranteed delivery or automatic monitoring. |
| #43 Privacy | Complete for approved factual notice: business/contact, fields, processors, purpose, manual retention and request path match the release. Close; no legal-compliance certification. |
| #52 YourAI service brief | Complete for website presentation: owner-supplied current receptionist features, custom-avatar/quotation scope and honest limits are on the published page. Close this service-brief issue, not a claim that conversational ordering, CRM or unlimited voice have shipped. Cross-page wording review continues separately below. |
| #32 header contrast | Keep open with new reproducible measurements and the unimplemented 94% proposal. |
| #39 headings/titles/descriptions | Keep open for the all-page content review and owner wording decisions. |
| #44 search launch | Keep open and blocked by human content/design acceptance and later explicit indexing/submission approval. |
| #35, #36, #37 | Keep open: hardware consistency, licensed actual meal images and interface clarity need narrowly scoped asset/review decisions. Do not regenerate approved artwork automatically. |
| #38, #49, #50, #51 | Keep open/awaiting brief or evidence: animation, languages, official social URLs and named-client publication permission. |
| #45, #46, #47, #48 | Remain held: search-demand research, real Articles, additional screenshot references and four-card restructuring. No automatic reopening. |

**Reconciliation completed and read back:** #41, #42, #43 and #52 are closed with completion comments. #32, #39 and #44 have current evidence/next-gate descriptions and remain open. GitHub now lists **14 open issues**, of which several are deliberate holds/owner decisions. Public updates distinguish implementation evidence from owner reports. Historical source references were preserved; no unrelated held issue was reopened or closed.

Readiness documentation/audit checkpoint `25bbfea` is saved on `chore/pre-indexing-readiness` for review. Only docs and the isolated audit script changed; the diff against `origin/main` contains no website source, Worker, deployment workflow, robots, sitemap or search-policy changes. The review branch is not merged and does not publish a new website release.

## Exact next phases — no indexing yet

1. **Human review now:** use [the page-by-page content review](PRE_INDEXING_CONTENT_REVIEW.md). Start with Home, then Offers and cross-page product positioning, then YourAI, About Us, Contact and Privacy. Decide the header alternative and any Articles navigation treatment. Review every section, hidden product panel, FAQ answer, package and shared footer.
2. **Approved local revisions:** implement only accepted copy/metadata/appearance actions in focused commits. Keep `PUBLIC_SEARCH_INDEXING_ENABLED=false`, existing noindex directives and empty sitemap. Verify factual consistency, links, structured data, accessibility and layout; return for local review.
3. **Content publication:** after explicit publication approval, publish accepted content independently of search activation. Verify live content and the retained indexing block. Reconcile #32/#39 only after their actual acceptance criteria pass.
4. **Separate search-launch approval:** only after all required review is accepted, agree the eligible URL list (including YourAI/About Us if approved), Privacy eligibility and legacy/placeholder exclusions. Then implement and test the search-policy/sitemap change. This phase is **not authorized now**.
5. **Human account actions and submissions:** only with later approval, verify Google Search Console/Bing ownership, submit the populated sitemap, inspect priority URLs and monitor coverage. No guarantee of indexing speed, rankings or AI citations.

**Stop condition reached:** readiness evidence and the content-review brief are prepared. Do not enable indexing, populate/submit the production sitemap, change robots rules or request indexing until a separate explicit approval after human review.
