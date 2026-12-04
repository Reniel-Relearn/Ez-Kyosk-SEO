# Domain Name Link and Deployment Plan December 1 2026 GoDaddy

Planning date and owner-confirmed purchase date: **1 December 2026**, Asia/Manila. Target website: **https://www.ezkyosk.com**. Business mailbox: **info@ezkyosk.com**, GoDaddy Professional Email. Target renewal review: **before the actual next charge date; December 1, 2027 is tentative until the account confirms it**.

This is the single end-to-end plan: purchase, mailbox, ownership verification, website configuration, DNS/HTTPS cutover, demo-request email delivery and ongoing renewal. Creating this plan does not authorize code implementation, DNS edits, paid services, cancellation, form activation, indexing or publication. Work is approved and reviewed phase by phase.

**Current checkpoint — December 4:** Phases A–E are complete for the deployed domain/mailbox scope. The approved Cloudflare Worker/Brevo implementation and Privacy notice are published through [PR #61](https://github.com/Reniel-Relearn/Ez-Kyosk-SEO/pull/61), merge `e010278`; owner has confirmed live form operation, visitor Reply-To and SPF/DKIM/DMARC all pass. Manual monitoring is approved. Search indexing remains off, and the next required gate is [whole-website human content review](PRE_INDEXING_CONTENT_REVIEW.md), not another provider selection or DNS cutover. See [current readiness, operational details and issue status](PRE_INDEXING_READINESS.md). Earlier dated instructions/history below do not override this checkpoint.

## 1. Outcome and current status

The website stays on GitHub Pages; GoDaddy supplies the registered domain, DNS and mailbox. No extra website hosting or custom database is proposed for the initial inquiry flow. Keep the existing approved design, logo, accents, photos and pricing unchanged.

| Item | Status on December 1 | Evidence or remaining action |
| --- | --- | --- |
| Domain ezkyosk.com purchased | Complete, owner confirmed | Purchased December 1, 2026; expiry/next charge still need the account |
| info@ezkyosk.com purchased | Complete, owner confirmed | Product is GoDaddy Professional Email, not assumed Microsoft 365 |
| Mailbox sends and receives | Complete, owner tested before and after DNS edits | Both directions work after cutover DNS changes; actual website-form delivery remains separate |
| GitHub ownership TXT verification | Complete, owner confirmed | Keep the verification TXT; its long hostname is not the public website address |
| Website DNS backup | Complete, owner confirmed | Export saved privately; Forwarding screenshot shows domain/subdomains not set up |
| Preferred www address | Complete | https://www.ezkyosk.com is the verified HTTPS destination; apex redirects to it |
| Root-path website build | Published via PR #57 | Merge 04329ca; Pages run 46679777316 and four main CI checks passed; target DNS still parked |
| Website DNS and HTTPS | Complete, verified December 2, 2026 | Valid certificate covers both names; HTTPS enforced; entry/deeper-path/old-link redirects and live browser/asset checks passed |
| Real demo-request delivery | Published December 4; owner-confirmed acceptance | Cloudflare Worker + Brevo to info@; owner confirms receipt, Reply-To and message authentication |
| Form provider and privacy terms | Approved and published | Required/optional fields, processors, manual retention and privacy contact match the live notice; no database or paid upgrade added |
| Search indexing | Separate launch gate | Keep review restrictions until explicitly approved |
| 2027 renewal/cancellation decision | Unconfirmed | No cancellation or scheduled reminder has been performed |

Baseline last approved website release: `9fe5fda` / PR #56. Prior review address: https://reniel-relearn.github.io/Ez-Kyosk-SEO/. Domain settings can affect that address; do not assume it is unaffected during cutover. Current status entries are owner reports, supplied screenshots and inspected source, not a claim that the new domain is already serving a fully tested site.

## 2. Decisions about CTAs, email and a database

### Recommended visitor journey

```text
Request a Demo or product inquiry CTA
  → https://www.ezkyosk.com/contact/
  → visitor fills in details and explicitly presses Send demo request
  → approved HTTPS form service validates and filters the submission
  → formatted notification is delivered to info@ezkyosk.com
  → staff reply to the visitor using the notification's Reply-To address
```

Clicking a CTA must not silently send an inquiry. A visitor supplies the message and submits it. Keep the current /contact/ CTA destination; a secondary **Email us** link may use `mailto:info@ezkyosk.com`. Context-specific links can preselect a topic only through an allowlisted, user-visible field; do not put personal data in URLs or analytics.

### Is a database necessary?

**No custom application database is required** to deliver an inquiry as email. GitHub Pages serves the static website; sending needs an external managed form endpoint or a separately hosted backend. A database alone does not send email. GitHub describes Pages as static hosting and does not provide server-side application execution for this purpose. [GitHub Pages overview](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) and [server-side limitation](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site).

| Approach | Automatic email after form submission? | Custom database? | Decision |
| --- | --- | --- | --- |
| Approved managed form service | Yes, subject to delivery checks | No | Recommended initial implementation; provider/cost/retention need approval |
| Direct mailto link | No; opens the visitor's configured mail application and requires them to send | No | Secondary fallback only; not a working automatic form |
| Separately hosted serverless email handler | Yes, with approved server-side mail provider | Not necessarily | Alternative only if managed service requirements cannot be met; separate technical scope |
| Lead dashboard/CRM with stored records | Depends on implementation | Possibly | Not needed for this launch; create a separate plan only if later requested |

An email link opens a mail application, not an automatic background delivery channel. [MDN email-link behavior](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/a#linking_to_an_email_address).

No custom database does **not** mean no storage: the GoDaddy mailbox holds email, and a form provider may retain submissions/logs. Confirm that retention, access, deletion and any regional processing are acceptable. Do not claim zero storage or zero data sharing without verifying the selected service.

## 3. Delivery and approval rules

Owner: domain/mail account access, billing, provider selection, factual/legal confirmation and approvals. Developer: scoped website/test changes, PR, deployment and verification. Never share passwords, mailbox credentials, API keys or recovery codes in chat, issue comments or public Git history.

For each pending phase: exact brief → owner approval → scoped local work/testing → owner review → publication approval → one focused PR/squash commit → successful Pages deployment → live verification → source-linked issue update. Keep unrelated dirty notes, unused assets and paused experiments out of commits. DNS changes are coordinated separately and require a saved rollback record. Domain launch and form launch can be separate releases.

## Phase A. Purchase and activate the mailbox

Status: owner reports these actions completed. Record them so a successor can repeat or audit the setup; **do not purchase again**.

1. Register ezkyosk.com in the business-controlled GoDaddy account; verify the registrant contact through GoDaddy's instructions if outstanding.
2. Purchase Professional Email and create info@ezkyosk.com. Confirm who administers and monitors the mailbox; configure secure account recovery and MFA where supported.
3. Privately record the invoice, subscription term, renewal price, next charge and expiration dates for domain and mailbox separately. Do not commit receipts or payment details.
4. Send from info@ to a separate authorized mailbox; reply back and confirm both arrive. Owner has already confirmed this basic check.
5. Keep all working provider-generated email DNS records. Record a clean send/receive baseline with time and result, not private message contents.

Acceptance: domain under confirmed owner control; mailbox accessible; send/receive works; billing owner identified. Purchase date is confirmed; renewal/expiry dates remain pending until the account is checked.

## Phase B. Back up DNS and verify ownership

1. GoDaddy → domain ezkyosk.com → DNS: export/save the full zone and existing forwarding settings privately before any changes. Capture record type, host, value, priority and TTL. The screenshot is helpful but not a complete recovery export.
2. Record the current GitHub Pages custom domain, HTTPS status, deployed SHA and current website build settings.
3. GitHub owner account settings → Pages → Add a domain → ezkyosk.com. Copy GitHub's generated TXT host/value into a **new** GoDaddy TXT record; do not replace the SPF TXT. The host is `_github-pages-challenge-Reniel-Relearn`; GoDaddy appends the domain.
4. Return to GitHub and Verify. **Owner has completed this. Keep the TXT record afterward.** Do not repeat verification or guess/reuse an old code if GitHub supplies a different one. [GitHub domain verification](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages).

Acceptance: saved complete DNS backup plus verified-domain status. The verification record is separate from www and does not change the public address or mail routing.

## Phase C. Prepare the website without changing DNS yet

Status: **implemented and locally reviewed/approved on December 1, 2026.** Phases D/E publication and cutover are authorized. Owner confirmed the zone backup is saved and supplied a Forwarding screenshot showing no domain/subdomain forwarding. Release preparation can continue; actual GoDaddy DNS editing and mailbox checks require owner action. See [Phase C implementation and review record](DOMAIN_PHASE_C_LOCAL_REVIEW.md). Local review: http://127.0.0.1:4340/. Real form delivery remains off.

1. Create a clean domain-migration branch from current main; preserve unrelated local documentation/assets.
2. Plan the deployment configuration:

   ```text
   BASE_PATH=/
   SITE_URL=https://www.ezkyosk.com
   PUBLIC_SEARCH_INDEXING_ENABLED=false
   PUBLIC_CONTACT_EMAIL=info@ezkyosk.com
   PUBLIC_FORM_ENDPOINT=             # stays unset until Phase G is approved
   ```

3. Introduce an explicit indexing/launch switch, default **off** (`PUBLIC_SEARCH_INDEXING_ENABLED=false`, now implemented locally). Separate it from SITE_URL: the previous Layout and robots behavior would otherwise remove review restrictions simply by setting the canonical site URL. Keep noindex, robots blocking and an empty sitemap while public search launch remains unapproved.
4. Update `.github/workflows/deploy-pages.yml` to use the root path/canonical domain and the approved public configuration. Confirm actual Actions build settings; a local .env file does not automatically configure Actions.
5. Audit `astro.config.mjs`, `src/lib/sitePath.ts`, metadata/schema, sitemap, navigation, images, SVG filters and form success/error links. Internal destinations must not depend on /Ez-Kyosk-SEO/ at the new domain. Keep root-relative asset URLs HTTPS-compatible and use the existing path helper.
6. Update test helpers for both root production and the old subpath preview. In particular, `scripts/phase2-preservation.mjs` and `scripts/serve-review.mjs` contain old-prefix assumptions. Normalize only URL/base differences for golden comparisons; preserve original asset hashes and content checks. Update robots/sitemap assertions in `scripts/verify-build.mjs` for the explicit indexing gate; do not weaken tests or reset fixtures to hide failures.
7. Check the reserved Articles page remains excluded from the public search-launch sitemap until real content is approved. Verify one canonical domain, sensible heading hierarchy, accurate schema and no invented production claims.
8. Build/test root-domain configuration locally and regression-test the old review-base configuration. Check navigation/section landings, Contact/Privacy, 404, responsive images, typography, logo/filter, accents, keyboard, themes and reduced motion. No visual redesign.
9. Review the local result and exact release diff with the owner; obtain publication/cutover approval. Do not publish a root-only build under the old subpath and call that migration complete.

Acceptance: root-ready build passes checks, review indexing remains blocked and real form delivery remains off. GitHub Pages can continue hosting the static site; no additional GoDaddy website-hosting purchase is proposed.

## Phase D. Coordinate GitHub and website DNS cutover

Have the root-ready PR approved before switching. Save the old configuration; choose a cutover window and avoid unrelated deployments. A temporary routing/certificate transition is possible; do not promise zero downtime.

1. Repository → Settings → Pages → Custom domain: set **www.ezkyosk.com**, not a URL with https:// or a path. Save before pointing the website DNS to GitHub.
2. Merge/deploy the prepared root-ready website configuration in the same coordinated window; confirm the Actions build uses the intended settings. This project deploys with Actions: a repository CNAME file is not required to control the custom domain.
3. In GoDaddy, change only the website records below. Edit the existing parked A record into the first IP, add the other three A records, and edit the existing www CNAME instead of creating a duplicate. Keep the displayed/default TTL unless a specifically approved DNS plan changes it.

   | Type | Host/name | Target/value | Action against supplied screenshot |
   | --- | --- | --- | --- |
   | A | @ | 185.199.108.153 | Replace Parked value |
   | A | @ | 185.199.109.153 | Add |
   | A | @ | 185.199.110.153 | Add |
   | A | @ | 185.199.111.153 | Add |
   | CNAME | www | reniel-relearn.github.io | Replace ezkyosk.com target |

4. Do not enter https://, repository name or /Ez-Kyosk-SEO/ in the CNAME value. Inspect unexpected competing website A/AAAA or forwarding rules before modifying them; do not assume unshown records are absent. Avoid wildcard records.
5. Wait for propagation, query public A/CNAME answers and use GitHub Pages → Check again. DNS may take up to 24 hours. [GitHub custom-domain instructions and current DNS values](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).

**Preserve exactly:** MX @ smtp.secureserver.net priority 0; MX @ mailstore1.secureserver.net priority 10; SPF TXT; both secureserver DKIM CNAMEs; _dmarc; email CNAME; autodiscover SRV; GitHub verification TXT; NS/SOA and _domainconnect. Do not replace the DNS zone or change nameservers. Preserve exact provider values from the backup; do not reconstruct DKIM/SPF from abbreviated notes.

Acceptance: intended public DNS answers appear, GitHub domain check succeeds and the expected root-ready release is served. Check email again before proceeding.

## Phase E. HTTPS and domain acceptance

**Complete — December 2, 2026.** Authoritative/public DNS is correct. After confirming both hostnames were HTTPS-eligible, one documented Pages binding reset (remove/immediately restore www) restarted the stalled request. GitHub issued a certificate for www and apex; strict TLS passed and HTTPS enforcement is enabled. Live HTTPS checks passed: 36 responsive layouts, 24 sampled accessibility scans, six documents, 67 asset-byte comparisons, reduced-motion/no-JavaScript fallback and preview-only form behavior. Owner confirmed post-DNS email sending/receiving. Eight entry/deeper-path/old-review-link checks reach HTTPS www. The last cached uncompressed HTTP response expired and plain GET/HEAD redirect checks passed. No insecure certificate bypass, real form submission or new service was used.

1. Allow GitHub to provision the certificate; enable/confirm Enforce HTTPS when available. Diagnose DNS conflicts before repeatedly deleting/re-adding the domain. [GitHub HTTPS guidance](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https).
2. Test all four entry points: http://ezkyosk.com, https://ezkyosk.com, http://www.ezkyosk.com and https://www.ezkyosk.com. Final destination must be the HTTPS www version without redirect loops or certificate warnings. Test /offers/, /contact/ and /privacy/ as well as Home; inspect legacy route behavior and old review-link redirects.
3. Confirm HTML, CSS, scripts, images, font files and logo filter load without old-prefix 404s or mixed HTTP content. Compare referenced live asset hashes with the clean approved build.
4. Repeat mobile/desktop and light/dark checks, navigation, card expansion, product quantities, FAQs and form-preview behavior. Run scoped accessibility checks; do not claim the separate known scrolled-header contrast concern is fixed by moving domains.
5. Retest info@ send/receive with authorized messages. If mail fails, compare protected DNS records to backup; do not change MX/SPF as a speculative website fix.
6. Record the live link, final SHA/PR/workflows, DNS/HTTPS results and mail-retest result. Update focused issues #40 and #41 only for genuinely completed scope. Domain working is not proof of production form delivery or public search readiness.

Acceptance: www website, apex redirect, HTTPS and existing mailbox work. Phase F/G may remain pending without blocking this domain-only milestone.

## Phase F. Approve the automatic demo-email service and CTA behavior

**Completed through the later inquiry-delivery plan.** Selected implementation is Cloudflare Worker validation/Turnstile plus Brevo transactional sending to the existing GoDaddy mailbox. The original evaluation steps below are retained for traceability, not a request to select or buy another service.

1. Confirm this intended behavior with the owner: primary Request a Demo opens /contact/; form submission automatically sends its details to info@; Email us is the optional mail-client fallback. No automatic message just from visiting/clicking a CTA.
2. Select a managed HTTPS form service that supports the existing browser FormData POST and JSON response. Evaluate recipient verification, domain restrictions, spam/rate controls, quota/overflow behavior, email authentication/deliverability, provider retention/access/deletion, accessibility and cost. Verify current terms at selection time; no vendor, plan or new paid subscription is selected by this document.
3. Use an owner-controlled account, verify info@ as destination, enable appropriate security controls and record who monitors failures/spam/quota. Do not expose mailbox credentials or private mail API keys in browser code or any PUBLIC_ environment setting.
4. Confirm required fields remain name, email, business type and message; business name/phone optional. Confirm no attachments, payment information, IDs, medical or other sensitive data. Do not add fields unnecessarily.
5. Approve processing purpose, provider disclosures, mailbox/provider retention and deletion procedure, privacy contact and any needed consent/notice wording before real collection. Update issue #43 with those factual decisions. Mailbox receipt itself is storage; a provider may also retain copies/logs.

Acceptance: provider/recipient/privacy/security/cost decisions approved; test-mode endpoint available. If a managed provider cannot meet requirements and a custom handler/CRM/database is desired, pause and write a separately approved technical plan rather than building one silently.

## Phase G. Implement the form-to-info@ delivery

**Published through PR #61; owner-confirmed live acceptance.** Actual notification uses the fixed subject `New Ez Kyosk website inquiry`, validated visitor Reply-To, real server-side security checks and explicit acceptance/uncertain-failure handling. The original proposal below is not authority to replace that implementation or repeat real sends. Search remains disabled.

1. Separate branch/PR from domain migration; keep existing CTA copy/destinations unless the owner approves a specific change. Audit header/hero/final CTA, Offers, payment/product inquiries, FAQ, About and Industries links. Topic context must be visible/editable; do not put visitor contact information in query strings. This applies to inquiry CTAs, not every button: preserve the external Explore Ez Kyosk destination and native product checkout visualizations; they must not silently send inquiry emails.
2. Set PUBLIC_CONTACT_EMAIL=info@ezkyosk.com and the approved PUBLIC_FORM_ENDPOINT in the intended deployment environment. These two values are public. Never put SMTP credentials or private API keys in Astro client code, the repository or public build output. GitHub Pages cannot safely act as a secret-bearing mail server.
3. Connect `src/pages/contact.astro` to the approved endpoint using its existing POST flow. Preserve browser and provider-side validation, length limits, honeypot, accessible labels/status, pending state and double-submit prevention. Confirm CORS/domain permissions, anti-spam and rate-limiting behavior actually work; a hidden honeypot alone is not sufficient assurance.
4. Keep the submission URL based on fixed approved configuration, not visitor input. Recipient is fixed provider-side to info@ezkyosk.com; never accept arbitrary visitor-supplied destinations.
5. Format the notification as a readable email. Proposed subject: `Ez Kyosk demo request - [business name or visitor name]`. Safely validate/escape fields and reject newline/header injection. Include name, visitor email, optional business/phone, business type, message and clearly labeled request topic if collected. If the provider supplies a request ID/timestamp, include those as provider metadata, not user-controlled headers.
6. Use the provider's authenticated sender (or a separately verified business sender). Set Reply-To to the validated visitor email; do not spoof the visitor as From or change GoDaddy mail-authentication DNS merely to receive notifications. Any sender-domain DNS change needs its own approved provider instructions; preserve existing SPF/DKIM/DMARC and avoid duplicate SPF records.
7. Show a success state only after endpoint acceptance; do not claim inbox delivery solely from HTTP 200. Prove inbox receipt in end-to-end tests. On failure retain entered text, re-enable Send, show an accessible error and offer Email us as fallback. Check no-JavaScript provider POST/return behavior and approved success-page URLs.
8. Remove preview-only wording only in the live-enabled environment. Update `src/pages/privacy.astro` throughout: current text still describes no transmission/local review and must accurately name the real process, responsible business/contact, processors, retention and request handling. Obtain owner/qualified legal review as appropriate; do not fabricate compliance claims.
9. Keep real form endpoints disabled in ordinary local/CI tests; use mocks to avoid emailing the mailbox during every test. Only explicitly authorized end-to-end tests use real, consented test data. Do not create an automatic visitor receipt/autoresponder until separately approved.

Acceptance: every intended CTA reaches the right route, submitted fields reach info@ in a readable email, Reply works, failure behavior is honest and privacy matches actual processing.

## Phase H. End-to-end review, publication and search-launch gate

1. Run root and subpath build/static checks; test mobile/tablet/desktop, themes, keyboard, no-JavaScript handling and accessible validation/success/failure states.
2. Test authorized successful form submissions from at least phone and desktop; verify complete field values in info@ Inbox/Junk, authenticated sender and correct Reply-To. Use unique harmless test IDs and record results without publishing personal messages.
3. Mock failed network, rejected submission, invalid/missing fields, repeated clicks and quota/rate-limit responses. Keep input on failure; no false success, open mail relay or sensitive logging.
4. Review locally, obtain explicit form-publication approval, merge the focused PR, monitor both workflows and compare the live build. Repeat a small consented live submission/reply check. Receiving manual email does not substitute for this form test.
5. Close #42 only after verified delivery; #43 after approved accurate privacy wording. Keep #44 indexing gated until content/launch readiness is accepted. Then separately enable the indexing switch, verify robots/canonicals/sitemap/schema, omit reserved Articles and proceed with search-engine submission if approved.
6. Document the final URL, provider owner/configuration location, billing/quota, rollback instructions, tests, issue links and staff responsibility for incoming inquiries. Do not mark deployment complete just because a PR merged.

Final working outcome: https://www.ezkyosk.com works over HTTPS; apex redirects; info@ works; demo requests arrive without requiring visitors to open a mail app; no custom database introduced. Public search visibility remains a separate approved decision.

## Phase I. Renewal review and the December 1 2027 question

**Do not treat “cancel before December 1, 2027” as an instruction or a confirmed billing deadline.** The domain and Professional Email may have different charge/expiry dates and renewal prices. Verify each under GoDaddy Renewals and Billing → Manage Subscriptions using the receipt/account, and record exact dates privately. [GoDaddy renewal settings](https://www.godaddy.com/help/turn-on-auto-renew-20007).

1. Record domain and email subscription terms, next charge, expiry, auto-renew status, amount/currency and responsible person separately. Include the form service if eventually purchased.
2. Keep domain/email renewed while relying on them. Do not cancel/delete the domain to stop an unrelated add-on charge; losing the domain can disrupt both website and email. Export needed mail before any approved termination.
3. Plan an owner review comfortably before the **earliest actual charge date**; suggested review points are 60 and 30 days beforehand. If December 1, 2027 is later confirmed as the relevant charge date, October 2 and November 1, 2027 are illustrative review dates, not automatic cancellation dates. No reminders have been scheduled by this plan.
4. If keeping the services, confirm renewal method/funds and complete renewal. If transferring or ending them, approve a migration/backup plan and use the applicable account cancellation/nonrenewal controls only after reading the displayed effective date and consequences. Account UI/product terms determine timing; do not assume a refund or grace period. [GoDaddy subscription cancellation guidance](https://www.godaddy.com/help/cancel-a-subscription-for-my-godaddy-product-20008).

## 4. Rollback and troubleshooting

- Wrong/missing website assets: inspect build base and asset URLs; revert the scoped website PR if necessary. If restoring the previous review address, also restore the matching Pages custom-domain/build configuration in a coordinated window. Reverting code alone does not undo DNS or guarantee the old URL works.
- DNS/HTTPS failure: compare the exact website records with the saved zone; check propagation/conflicts/certificate state. Restore only the explicitly changed website records if rollback is approved. Do not remove the permanent verification TXT or touch working mail records. Do not leave dangling website DNS pointed at an unclaimed GitHub domain during teardown.
- Form failure/spam/quota: disable the configured endpoint/revert form release, restore truthful preview/temporarily-unavailable wording and retain a working mailto fallback. Keep domain and mailbox online. Disclose any already collected data correctly even after disabling submissions.
- Mail failure after DNS work: preserve evidence and compare MX/SPF/DKIM/DMARC/SRV to backup; contact the actual mail provider if needed. Do not speculate by replacing values.
- Independent releases permit a targeted revert, but DNS caching, mail queues and certificate provisioning mean rollback is not instantaneous. Retest website and email after any change.

## 5. Completion checklist and immediate next action

- [x] Owner confirmed domain and Professional Email purchase.
- [x] Owner confirmed mailbox sends/receives.
- [x] Owner confirmed GitHub domain verification succeeds.
- [x] Save complete DNS backup (owner confirmed before cutover).
- [ ] Record actual domain/mail renewal/charge dates and key-expiry review dates privately.
- [x] Approve and implement root-domain configuration with explicit indexing gate locally.
- [x] Review root build, approve publication and coordinate custom-domain/DNS cutover; PR #57 deployed and owner saved website DNS edits.
- [x] Verify www/apex/HTTPS, pages/assets and mailbox after cutover (December 2, 2026).
- [x] Approve form provider, CTA behavior, privacy and spam controls; no paid upgrade added.
- [x] Implement/test automatic demo emails to info@ and secondary mailto fallback.
- [x] Approve/publish the form release; owner confirms live receipt, Reply-To and SPF/DKIM/DMARC pass.
- [ ] Separately approve production indexing; update relevant focused issues accurately.
- [x] Record owner responsibility, approved manual monitoring/retention routine and rollback evidence.
- [ ] Confirm actual account quota/renewal/key-review dates; no reminders are automatically scheduled.

**Next gate: human content/design review before search activation.** Domain/HTTPS/mailbox and the published form/Privacy workflow are complete for approved scope. Message authentication and Reply-To are now owner-confirmed passing. About Us and YourAI design revisions are already published through PR #60; do not recreate the superseded two-product prototype. No further website DNS or forwarding edits are needed. Indexing and sitemap submission remain explicitly unapproved; owner account renewal/key dates still need confirmation. Use the current readiness and content-review documents above.

## 6. What the DNS records mean, and whether they are secret

DNS is the public address book for the domain, not the website source code or a credential store. The edited A records direct ezkyosk.com to GitHub Pages' four published IPv4 addresses; these are shared hosting infrastructure addresses, not the owner's personal IPs or four separate websites. The www CNAME gives www.ezkyosk.com the GitHub account's Pages hostname as its DNS alias. GitHub's custom-domain binding selects this website, and GitHub's HTTP service handles the apex/www redirect; a DNS alias itself is not an HTTP redirect.

TTL is the cache lifetime in seconds (600 = 10 minutes, 3600 = one hour), not a password, renewal term or guarantee of worldwide convergence by that time. Nameservers remain at GoDaddy, so GoDaddy still manages DNS while GitHub serves the website. MX routes mail to the email provider; SPF/DKIM/DMARC help recipients authenticate mail and apply anti-spoofing policies. These working email records were intentionally preserved.

The published A/CNAME/NS/MX/TXT records, DKIM public information and ownership-verification DNS record are publicly queryable. Reading them does not grant account access. Their integrity is important: only authorized account administrators should change them. Keep passwords, MFA/recovery codes, API tokens, SMTP credentials, private cryptographic keys and domain transfer authorization codes secret; do not post those or billing/account screens publicly. The supplied DNS values are not secret login credentials.
