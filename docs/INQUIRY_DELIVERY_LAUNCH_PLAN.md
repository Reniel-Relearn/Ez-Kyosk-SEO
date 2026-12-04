# Website inquiries — separate delivery launch

December 4, 2026 · Asia/Manila. Branch `feat/inquiry-delivery-preparation`, worktree `inquiry-delivery-preparation`, based on published design commit `b4bb042`.

**Current status — December 4:** [PR #61](https://github.com/Reniel-Relearn/Ez-Kyosk-SEO/pull/61) merged as `e010278`; [Pages deployment succeeded](https://github.com/Reniel-Relearn/Ez-Kyosk-SEO/actions/runs/47343521495). The real Contact form, approved processing notice and enabled production Worker are live. Owner confirmed the normal-browser flow works, then explicitly confirmed **Reply-To and SPF/DKIM/DMARC all pass**, and approved the manual monitoring routine. These private acceptance results are owner-confirmed, not independently inspected message headers. Search indexing stays off. See [current readiness and human content-review gate](PRE_INDEXING_READINESS.md). The `4353` preview remains a historical no-send snapshot; earlier preparation/test failures below are historical and not rewritten as passing tests.

## Current facts and boundaries

- The approved design is published through [PR #60](https://github.com/Reniel-Relearn/Ez-Kyosk-SEO/pull/60). [Deployment](https://github.com/Reniel-Relearn/Ez-Kyosk-SEO/actions/runs/47296994914) passed. Home, About Us, Offers, YourAI, Contact and Privacy are live under https://www.ezkyosk.com/.
- Public Contact now submits through the validated Cloudflare Worker/Brevo path to `info@ezkyosk.com`; a secondary email link opens the visitor's email application and still requires them to send there.
- The owner confirmed a restricted Brevo API key was created and saved privately. The earlier phone-code/key-creation blocker is superseded. No private key was read, copied or requested in chat.
- Domain authentication, verified info@ sender, working GoDaddy send/receive and public Turnstile site key were previously owner-confirmed. The provider-only test established one inbox receipt. The subsequent public-form acceptance, visitor Reply-To and passing message authentication were separately confirmed by the owner after publication.
- No database is planned: Cloudflare validates/security-checks, Brevo sends, and GoDaddy stores delivered email. Failed attempts can be lost. No durable retry queue or exactly-once guarantee.
- No DNS/nameserver migration, paid upgrades, marketing enrollment, SMS, auto-replies, CRM or automated failure alerts are included. Search launch remains separate.

## B1 — isolated local preparation

Historical preparation checkpoint; it does not describe the currently published Contact/Privacy integration.

Transferred only the existing Worker handler/config/tests and frontend helper/config/tests from the dirty original `EZ KYOSK` worktree. Original files and unrelated assets remain untouched. The old form/Privacy drafts were deliberately **not** copied over the newly approved public pages.

The frontend helpers are staged code, not yet imported by Contact. Contact/Privacy and the Pages deploy workflow remain byte-for-byte unchanged from the design release. There is no inactive public form. A future focused frontend change must integrate these helpers and be reviewed.

Backend defaults: `ENABLE_INQUIRIES=false`, blank sender, no credentials. Browser launch requires independent endpoint, enabled and privacy-approved flags. Secret-file patterns are ignored. CI includes the mock tests. All **54 Node tests passed** after reconciling the deployment guard with the approved direct-email page. Tests cover validation, fixed recipient, Reply-To, origins, token checks, limits, failures, ambiguous acceptance and no blind resend. No provider requests or real sends occur in these tests.

Pinned command-line tooling for this launch: `wrangler@4.171.0`, checked against the official npm package on December 4. Package lock and website dependencies are unchanged. The disabled Worker **dry-run passed**: 8.32 KiB upload / 2.96 KiB gzip, declared rate-limit binding, false enable flag and blank sender. A dry-run is not a Cloudflare deployment or proof of real token/email behavior.

Initial `wrangler whoami` reported not authenticated. **Superseded December 4:** owner completed device login and the developer verified usable Wrangler OAuth access to the intended account. No temporary account, cloud Worker, remote secrets, private key reads, live sends or public form activation was performed. The staging modules are committed locally only; no inquiry PR has been published.

### Optional agent setup requested after login

Read the owner's supplied [official Cloudflare setup prompt](https://developers.cloudflare.com/agent-setup/prompt.md). Installed only relevant `cloudflare`, `workers-development`, `workers-best-practices` and `wrangler` skills using the Codex skill installer, pinned to official `cloudflare/skills` commit `47dfc2ce969bf62acf8bc231198ade4bb02712e0`. They live under the owner's Codex skills directory, not the website source. The optional beta `cf` CLI and unrelated skills were not installed.

Registered `cloudflare` MCP at `https://mcp.cloudflare.com/mcp`, preserving the other MCP entries. Its automatic broad OAuth request was stopped before completion. The replacement owner authorization **succeeded**, verified by `Successfully logged in to MCP server 'cloudflare'`, with explicitly restricted read-only `user:read`, `account:read`, `workers-scripts.read`, `workers-scripts.metadata_read` scopes (plus OAuth offline access). No billing or write access was requested in this replacement flow. Reload the agent to load the newly registered MCP tools; authenticated CLI registration does not mean those tools are already present in the current conversation. Installed skills become available on the next turn. Wrangler's verified login is independent and sufficient for the planned Worker CLI workflow.

## B2 — owner authentication and disabled Worker

### December 4 approved deployment preflight — resolved human prerequisite

Owner approved deploying the disabled Worker. The authenticated Cloudflare account currently lists **no Workers**, so no existing Worker will be overwritten and no deployed rate-limit binding conflicts with namespace `1001` were found. The account's Workers subdomain lookup returned error `10007`: no `workers.dev` subdomain exists. Cloudflare's response explicitly directs the owner to open **Workers & Pages** for the first time to initialize it. No deploy command was run, no remote Worker was created and no website/DNS/email settings changed.

**Initial owner action — now complete:** in the already authenticated browser, open Workers & Pages to initialize the account subdomain. The owner confirmed this step; Cloudflare now returns `ezkyosk` as the account subdomain. No website repository import, DNS change or paid upgrade was requested by this work.

Following the Wrangler skill, pinned `wrangler@4.171.0` in a separate backend `workers/inquiries/package.json` and lockfile; the website's package and lockfile are unchanged. Local dependency install and `npm run check:package` passed, with disabled sending, blank sender and the expected rate binding. All 54 mock tests passed again. Observability remains off per the approved privacy gate, despite the production best-practices recommendation for logs/traces; access, retention and sampling must be reviewed before live inquiry activation. No queue or new storage was added.

For any future login, avoid automatically opening the default browser:

```powershell
npx.cmd --yes wrangler@4.171.0 login --device --browser=false
```

Open only the fresh terminal-generated Cloudflare verification URL in the browser/profile already signed in, and privately enter the displayed device code. Keep the terminal running until success. An existing session does not guarantee that Cloudflare will skip MFA; use a configured authenticator or security key when required. Recovery codes are single-use emergency access, not a routine authentication method. No current re-login is needed. [Login options](https://developers.cloudflare.com/workers/wrangler/commands/general/#login), [2FA and backup codes](https://developers.cloudflare.com/fundamentals/user-profiles/2fa/).

1. Owner confirms in Brevo that transactional sending is allowed and `info@ezkyosk.com` remains a verified sender. Share status only, not API key screenshots.
2. If Wrangler is not authenticated, open a local terminal and run:

   ```powershell
   Set-Location 'C:\Users\galan\Projects\EZ -KYOSK-SEO-Website\inquiry-delivery-preparation'
   npx.cmd --yes wrangler@4.171.0 login
   ```

   Complete Cloudflare's browser sign-in/consent and MFA yourself. Do not provide passwords, recovery codes, tokens or account-wide API credentials in chat. Tell the developer when login is complete. Do not run a production deployment or enable sending yet.
3. Developer checks the selected account and uniqueness of rate namespace `1001`, confirms the free-plan binding and deploys **only** `workers/inquiries/wrangler.jsonc`, still disabled. The repository's root Wrangler config is unrelated and must not be used. Keep observability off until access/retention is reviewed.
4. Developer reports the exact disabled Worker and its workers.dev endpoint before private credential entry. No website hostname/DNS changes are required.

## B3 — owner-only private secret entry

### B2 deployed and verified — December 4

- Target: the verified business account; Worker `ezkyosk-inquiries`, top-level configuration `workers/inquiries/wrangler.jsonc`. The account listed no existing Workers before deployment; namespace `1001` had no deployed binding conflicts. Account default usage model reported `standard`; no subscription, paid-plan or billing mutation was made.
- Command from the isolated backend package: `npm.cmd run deploy -- --strict --no-autoconfig`, pinned Wrangler `4.171.0`, explicit verified account selected in process environment. Existing compatibility date `2026-12-02` preserved. No root Astro/static website configuration was deployed.
- Code checkpoint: `81a7197`. Deployed version: `08343e68-13d6-4c9d-bc23-d8784b26ba8d`.
- Worker URL: https://ezkyosk-inquiries.ezkyosk.workers.dev . Future form endpoint: https://ezkyosk-inquiries.ezkyosk.workers.dev/inquiry . These are backend URLs, not replacements for https://www.ezkyosk.com/; opening their root in a browser is not a product/demo page.
- Remote settings verified through read-only MCP: `ENABLE_INQUIRIES=false`; sender blank; zero secret bindings; rate binding `INQUIRY_RATE_LIMITER`, namespace `1001`, 5 per 60 seconds. This approximate per-location rate limit is not a global daily quota guard.
- `scripts/verify-inquiry-disabled.mjs` passed six remote checks: empty allowed-origin POST rejected with 503/unavailable; missing/disallowed origin rejected; GET rejected; valid preflight accepted; invalid preflight rejected. No-cache/CORS/reference contract checks passed. No names, email addresses, message, token or provider API request was submitted. This verifies disabled operation, not email delivery.
- Website files/workflow, DNS and GoDaddy mailbox settings were not changed. Source observability remains intentionally off until the separate privacy/access/retention review. No inquiry PR or public form was published.

### Immediate owner-only steps

1. In Cloudflare **Workers & Pages**, open **ezkyosk-inquiries → Settings → Variables and Secrets → Add**.
2. Select type **Secret**, name `BREVO_API_KEY`, and privately enter the restricted Brevo API key.
3. Add a second **Secret**, name `TURNSTILE_SECRET_KEY`, and privately enter the secret for the existing Turnstile widget. Do not enter its public site key here.
4. Save/deploy the secret changes to this Worker only. Leave `ENABLE_INQUIRIES=false` and the sender unchanged. A secret change publishes a version, but the false switch must remain in place.
5. Tell the developer **“Both Worker secrets saved”** and whether Brevo permits transactional sending. Do not share secret values, screenshots of entries or credential files. The developer will inspect names/types only and recheck disabled behavior.

Never use plain-text vars, source, shell command arguments, chat, screenshots, issues, or `PUBLIC_` build variables for secrets. The public Turnstile site key is not a secret. [Cloudflare secret-entry documentation](https://developers.cloudflare.com/workers/configuration/secrets/#via-the-dashboard).

Use verified `SENDER_EMAIL=info@ezkyosk.com`; recipient stays fixed to that inbox and visitor email becomes Reply-To. Do not enable `ENABLE_INQUIRIES` yet. Do not grant unrelated Brevo resources. Secret existence alone does not pass delivery acceptance.

## B4 — frontend, privacy and operational review

### December 4 local implementation complete — review gate

Owner approved local form/Privacy implementation after confirming both production Worker secrets were saved. Read-only remote metadata verified both exact names as `secret_text`; no values were read. The deployed switch remains `false`, sender blank, and six disabled-state checks passed after secret entry. Brevo API-key scope was owner-confirmed, not tested as account activation or delivery proof. No new remote Worker deployment or mutation was performed during B4.

Added two scoped Astro components, `InquiryForm.astro` and `InquiryPrivacy.astro`, retaining the published Contact hero/aside and flush-left Privacy layout. Fields cover both ordering and reception, have explicit labels and original validation limits, and retain the direct-email/no-JavaScript alternative. Turnstile uses flexible sizing with compact below 300px, expiry/error/retry and explicit theme changes; real verification is loaded only in fully enabled mode. Acceptance wording is not a delivery claim. Failure responses keep entries; duplicate clicks and blind automatic resends are prevented.

**Safe rendering map:** default configuration retains the approved direct-email Contact and current Privacy notice. `INQUIRY_LOCAL_REVIEW=true` is a build-time review switch that displays the form and draft, but sets no submission URL, loads no real challenge and sends nothing. It is absent from the Pages deploy workflow. Live mode separately requires both explicit public approval switches, the exact approved Worker endpoint and a public site key. The endpoint allowlist rejects unrelated HTTPS hosts as well as credentials/query/hash variants. A review flag never grants privacy approval or delivery access.

The draft describes Ez Kyosk PH, purpose, required/optional data, Cloudflare/Turnstile/Brevo/GoDaddy processing, Reply-To, mailbox storage, failure uncertainty, preferences and the approved six-/twelve-month retention rule. Provider retention/log access, operational ownership, monitoring cadence, tracking settings and manual deletion remain activation prerequisites, not invented completed facts. This is not a claim of legal certification.

Verified: **55 unit tests**, **six normal website configurations plus four inquiry build configurations**, **100 existing-site/YourAI layouts**, **14 mocked-widget layouts**, **32 local form/Privacy layouts**, and **41 total sampled WCAG scans** passed. Protected asset checks passed for 72 assets. Keyboard labels, no-JS, Privacy alignment, missing/expired/failed verification, nine delivery failure scenarios, uncertain submission, duplicate clicks and value retention passed. Browser tests block/intercept external APIs; mocked challenges are not real Cloudflare verification. No unexpected external requests, page errors or missing assets were observed. The enabled-shape build is a test fixture only and is not served or deployed. Final review snapshot has empty endpoint, live/Privacy flags false, noindex.

The Sites workflow influenced the responsive/visual/accessibility validation and preservation of the current production email fallback. Wrangler guidance preserved private credential boundaries and the independent backend/frontend activation gates. No framework/dependency, root website deployment workflow, shared navigation, unrelated section, pricing or image changes were made in this local implementation.

Review server serves a fixed generated snapshot under ignored `artifacts/inquiry-review-site`; it will not flip modes when another build runs. Reports/screenshots: ignored `artifacts/inquiry-local`, `artifacts/inquiry-review`, `artifacts/approved-release`, `artifacts/inquiry-builds` and `artifacts/domain-phase-c`. [Handoff and restart instructions](INQUIRY_FORM_LOCAL_REVIEW.md).

Next: owner reviews layout/copy and processing notice. Then agree on a protected, controlled real-test method and explicitly authorize the test; verify actual Turnstile, Brevo acceptance, receipt/spam placement, Reply-To and authentication. Final activation remains a separate approval after operations/Privacy review. Do not turn on `ENABLE_INQUIRIES` merely because local tests passed.

1. Reconcile the staged responsive Turnstile form with the current Contact ordering/YourAI copy. Keep direct email as fallback. Preserve all unrelated design/navigation content.
2. Test widget flexible/compact behavior, themes, keyboard, expiry/error/retry, validation, duplicate clicks and uncertain outcomes with mocks. Do not claim mock iframe checks validate real Cloudflare behavior.
3. Describe actual Cloudflare/Turnstile/Brevo/GoDaddy processing before collection. Preserve approved inquiry retention: review six months after the last exchange, delete within twelve months; later correspondence resets the period. This does not automatically delete provider logs/backups.
4. Owner confirms the person responsible for inbox, Brevo failures, privacy requests and manual deletion. Review provider message/log retention and access; disable unnecessary email open/click tracking. No invented operational owner or legal compliance guarantee.
5. Obtain owner approval for harmless controlled live tests. Do not silently activate the public form for testing.

## B5 — controlled real acceptance

### Real-widget failure — December 4, next gate NOT passed

Owner reported the real widget showing **Verification failed**. The private session expired at 21:04:54 Asia/Manila with **zero forwarded submissions**, no provider send and remote development stopped. Production was not activated. Do not interpret the earlier 71 mock tests or remote readiness as real Turnstile acceptance.

A separate minimal widget-only diagnostic (`scripts/diagnose-turnstile-readonly.mjs`) reproduced **600010** at `www.ezkyosk.com` in the same kind of Playwright-controlled headed Edge browser at approximately 21:07. It had no form, Worker endpoint, customer fields, email request or CAPTCHA clicks; the real public key and Cloudflare script were used, and no verification token was retained. Evidence: ignored `artifacts/inquiry-e2e/widget-diagnostic.json`.

Cloudflare classifies `600*` as generic challenge failure. Its official testing documentation states that automated browsers such as Playwright may be detected as bots. The controlled browser is the leading explanation, **not a proven exclusive root cause or proof the production widget configuration is correct**. [Error codes](https://developers.cloudflare.com/turnstile/troubleshooting/client-side-errors/error-codes/), [automated-testing limitations](https://developers.cloudflare.com/turnstile/troubleshooting/testing/).

The read-only Cloudflare MCP connection could not list non-secret widget settings: API returned 403 for missing Turnstile-read scope. This is separate from the already working Wrangler Workers login. No permissions were expanded, secrets retrieved, hostnames added, keys rotated, browser protections hidden or CAPTCHA checks bypassed.

**Proposed correction, requires publication approval:** test in the owner's ordinary, uninstrumented browser on the real HTTPS domain. A narrowly scoped temporary, noindex **verification-only** page could show the real widget at an unlinked path such as `/inquiry-verification/`, with no form, message fields or email delivery. It would be publicly reachable, not private merely because it is unlinked. Publish it independently from the unfinished inquiry branch, leave Contact/backend unchanged, record only success/public error code, then remove it after validation. This is a proposal, not a deployment or a passing end-to-end result. A real one-message form test and final public activation would still follow after successful normal-browser verification.

### Verified provider-only acceptance — December 4, 2026

Owner confirmed they will monitor inquiries/failures/privacy requests, reported completing the proposed sender-specific one-month log retention and Never store previews settings, and explicitly approved one harmless test. These settings are owner-reported, not independently inspected. No other sender's retention settings were changed by the developer. The mailbox six-/twelve-month retention rule remains unchanged; no deletion automation or scheduled monitoring was installed.

The test ran using pinned Wrangler 4.171.0 **remote development**, with existing Worker secrets retained remotely. No production version was uploaded/deployed. The temporary probe required a cryptographically random authorization token whose hash alone entered the Worker bundle, expired after two minutes, exposed no key values, ignored incoming content and fixed all mail fields. The local proxy bound only to `127.0.0.1`; its process tree was stopped after each run. Read-only mode could not invoke its send path. No new database, queue, subscription, DNS record or recipient was introduced. Never deploy `brevo-probe.mjs` as the production entry point.

The first local probe invocation failed **before a Brevo request**: the runtime rejected `redirect: 'error'` at compatibility date `2026-12-02` without `fetch_redirect_error`. No blind resend followed the initially uncertain result. Read-only diagnosis identified the exact runtime error; the targeted compatibility flag was added locally, preserving fail-closed redirect handling and the existing compatibility date. A read-only Brevo query then returned 200 with no matching test events. Only after resolving that pre-network failure was the approved provider request made. [Cloudflare's required compatibility flag](https://developers.cloudflare.com/changelog/post/2026-11-28-fetch-redirect-error/).

- One actual notification: subject **Ez Kyosk website - approved delivery test**, sender/recipient/Reply-To `info@ezkyosk.com`; no customer information, attachments, autoresponder or retries.
- Brevo returned **201**, message ID `<202612041210.58122246858@smtp-relay.mailin.fr>`; reference `0ea9a0c6-9a69-441a-af4d-d582cfb88f06`.
- Read-only event lookup for that exact message reported **delivered at December 4, 20:10:47 +08:00**. Owner subsequently confirmed **Arrived in inbox**. This establishes this notification's receipt, not a guarantee of future deliverability.
- Remote-dev test sessions stopped. Production active version remained `f0522717-fbf4-409b-b190-324b07b3d24b`, `ENABLE_INQUIRIES=false`, sender unset and both encrypted secrets present. Six remote disabled-state/CORS smoke checks passed afterward.
- **65 mocked/unit regression tests passed**; disabled production package dry run passed. New checks cover the compatibility flag, inactive/expired/unauthorized probe, read-only send prohibition, fixed content, sanitized errors and no retries. The real remote-dev read-only and sending requests establish that the flag works in Cloudflare's hosted runtime; Node mocks alone did not establish this.
- The compatibility fix is local and must be included in the eventual Worker release. No production observability, live form or search-indexing flag was enabled.

Evidence is under ignored `artifacts/inquiry-real-test/`. Historical records include the initial pre-network failure; do not count the local proxy POST counter as proof of a provider send. Only the accepted message above was sent.

### Remaining acceptance gate

**December 4, private test prepared:** owner approved continuing the exact end-to-end steps. Added `scripts/build-inquiry-real.mjs` (isolated, noindex enabled build under ignored artifacts), `scripts/review-inquiry-real.mjs` (dedicated headed Edge browser and authenticated remote-dev transport) and `workers/inquiries/e2e-session.mjs` (operator gate around the actual production handler, not a CAPTCHA bypass). Production entry point/configured switches and public website remain unchanged. The wrapper observes real Siteverify/Brevo response metadata only; no token or secret is returned to the browser. The browser transport permits one forwarded POST, preserves the browser's real Origin, removes hop-by-hop/compression headers as needed, and does not intercept Cloudflare challenge resources. There are no stealth browser modifications or automatic CAPTCHA interactions.

All **71 mocked/unit tests passed**, including six wrapper regressions for expiry, authorization, secret-presence-only readiness, disabled config, incorrect Origin, missing/failed verification and acceptance metadata. The isolated enabled build passed. The real remote-dev readiness check confirmed both secrets, enabled test-only vars and a real rate-limit binding. This is readiness, not end-to-end acceptance.

A dedicated **PRIVATE FORM TEST** Edge window opened with harmless name/business-type/message fields prefilled and the email left for the owner. Session started December 4, 20:49:54 Asia/Manila and expires at 21:04:54 unless completed/closed earlier. At handoff, zero submissions were forwarded. The browser-control native connection was unavailable, so the actual widget appearance/result has not been independently inspected. Owner must enter an email they control, complete actual security verification, click Send inquiry once and report the page result/inbox status. Never share the private test by opening the same URL in an ordinary tab: only the dedicated browser context contains this test build/transport. `http://127.0.0.1:4354/status` exposes sanitized local session status, not a public form link. The existing `4353` preview remains no-send.

Runtime status/receipt evidence goes to ignored `artifacts/inquiry-e2e/session.json`, not logs of visitor fields. The remote session stops after the attempt; the browser remains briefly to show its result, or everything closes after the fifteen-minute expiry. Private test metadata is not a guarantee of exactly-once provider delivery. The final real result and inbox receipt remain pending; do not merge or activate on readiness alone.

The additional harmless form test is now authorized and its private infrastructure is implemented as described above. Actual verification and submission remain the owner's next action. Do not replace a Turnstile result, weaken Origin checks, expose an enabled public form or automate a human challenge. After the one attempt, confirm real server verification, single acceptance, inbox receipt, visitor Reply-To and authentication. Implementation/readiness is not a passing end-to-end result or permission to activate production.

Account access and unnecessary tracking still require review. Record an actual monitoring cadence and manual retention/deletion procedure before public launch. API permissions do not prove these operational decisions.

### December 4 — local review accepted; remaining human decisions

Read-only Worker settings recheck: `ENABLE_INQUIRIES=false`, sender unset, both `BREVO_API_KEY` and `TURNSTILE_SECRET_KEY` present as encrypted Secret bindings. No sending, remote configuration change, secret retrieval or frontend publication occurred.

- Confirm the responsible person for inbox delivery checks, Brevo failures, privacy requests and manual correspondence deletion. Proposed launch cadence: daily during the first week and after a release; ongoing cadence remains an owner decision. The already-approved six-/twelve-month mailbox policy is unchanged.
- In Brevo, review **Settings → Transactional emails → Retention rules**. Proposed for the website's verified sender only: one-month log retention and **Never store previews**, subject to owner approval and availability in this account. Do not apply account-wide changes blindly: log-retention changes are retroactive and may permanently delete older records. Preview changes affect future messages only. Record actual saved settings, not assumptions. [Brevo retention documentation](https://help.brevo.com/hc/en-us/articles/4415743225746-Configure-a-custom-retention-period-for-your-transactional-logs-and-email-previews).
- Review authorized account access and unnecessary tracking before activation. Do not promise that a tracking-disable option exists on this account's plan or that provider backups follow the mailbox policy.
- Obtain explicit authorization for a maximum of one harmless initial notification to `info@ezkyosk.com`, with no customer information, autoresponder or automatic retry. Agree on a protected test method first; real Turnstile hostname/action and Origin validation must remain enforced. Public Contact remains direct-email during the prepublication check. Additional sends, temporary enabling and rollback must be included in the agreed test procedure, not inferred from local review.

No operational owner, retention-setting change, scheduled reminder or delivery result is claimed completed by this checkpoint.

With authorization, enable controlled testing; test actual Turnstile hostname/action, fixed recipient and unique reference. Verify Brevo acceptance **and actual GoDaddy inbox/spam receipt**. Owner replies and confirms Reply-To routes correctly; inspect authentication results without exposing private message contents. Provider acceptance is not inbox delivery. Ambiguous failures are not automatically retried.

Return sending to disabled if review is incomplete. No automated loss-recovery or independent failure notification exists in this version. Start with an owner-agreed manual launch check cadence; do not claim a reminder is scheduled.

## B6 — public activation approval, release and rollback

### Acceptance recorded after publication — December 4

Owner first reported “Everything is working now,” then answered **“all pass”** when specifically asked about visitor Reply-To and delivered-message SPF, DKIM and DMARC. Record that as owner-confirmed real acceptance; no private email/header content was retrieved and this readiness pass sent no extra notification. Publication and read-only live-page checks are verified separately from that owner report.

Owner also approved daily Inbox/Spam/Brevo-failure checks for the first week and after releases, weekly delivery/quota checks afterward, and manual correspondence review six months after the last exchange with deletion within twelve months. This is an approved manual routine, not an installed reminder, automated loss alert or deletion job. Actual renewal/key dates still need owner account review. Search activation is explicitly held for the all-page human review in [the readiness report](PRE_INDEXING_READINESS.md).

### December 4 — approved direct production release

Owner asked to deploy directly to `www.ezkyosk.com` and test in their ordinary browser; the trade-off that real visitors could encounter the form before the first complete live acceptance test was explained. Owner replied **Okay, proceed**. This explicitly supersedes the earlier test-before-activation gate and the proposed temporary verification page. No temporary public test page is being published. The failed private-browser result remains failed, not waived into a passing test.

- Backend deployed with pinned Wrangler 4.171.0, the existing account and `workers/inquiries/wrangler.jsonc`, explicit public configuration overrides `ENABLE_INQUIRIES:true` and `SENDER_EMAIL:info@ezkyosk.com`, strict mode and automatic configuration disabled. Production entry point remains `src/index.mjs`, never a probe/session wrapper.
- **Enabled Worker version:** `4c0c92f6-2adf-4f3e-a04b-7b5314d6e241` at 100%. Read-only settings verified the flag `fetch_redirect_error`, fixed sender and both existing encrypted secrets. No secret values were retrieved or supplied through CLI arguments.
- **Captured disabled rollback version:** `f0522717-fbf4-409b-b190-324b07b3d24b`. Commands are in `workers/inquiries/README.md`. Rollback does not erase correspondence/provider records.
- Six live safety checks passed: missing/foreign Origin, GET and JSON submissions rejected, allowed preflight, and otherwise-valid harmless fields rejected without a verification token. They make no legitimate email request and do not prove real Turnstile acceptance.
- The owner-approved Pages workflow has explicit endpoint, inquiries-enabled and Privacy-approved flags. Source/runtime defaults remain off for unconfigured builds. Removing the inquiry-enabled flag restores direct email; retaining Privacy approval preserves the notice for earlier online processing.
- **72 unit/regression tests**, five inquiry builds including rollback, and **14 responsive/theme layouts with four sampled WCAG scans** passed for this final code. Browser provider responses were mocked. No unrelated website assets, navigation, pricing, DNS, mail routing or search-indexing setting changed.
- Public verification failures now display only a validated six-digit error code, never arbitrary callback details, credentials or a verification token. Direct email and no-JavaScript fallback remain.
- Observability remains off under the existing privacy decision; no new request/body logging, traces, queue, database, auto-responder or automatic retry was added. Owner performs inbox/Brevo failure monitoring; no automatic alert or reminder is claimed.

Frontend publication is performed through the inquiry branch PR, passing GitHub checks and the existing Pages workflow. The final PR comment/Actions deployment records the published commit and result. After publication, the owner opens **https://www.ezkyosk.com/contact/** in an ordinary browser (not the Playwright test window), uses harmless details and an email they control, completes real verification and clicks Send inquiry once. Confirm accepted reference, inbox receipt, Reply-To destination and authentication status without posting message contents or credentials. If verification or delivery fails, stop repeated submissions, diagnose the displayed code and restore direct email/disable sending as appropriate.

Earlier intended sequence (superseded by the owner's direct-deploy approval above): only after real acceptance and Privacy review, obtain activation approval, publish a focused PR and configure the public endpoint/explicit frontend flags. Search indexing remains off. Close only independently verified issue scope; no issue closure is authorized or claimed by this release.

Rollback: disable backend sending, remove frontend activation flags/endpoint and redeploy the approved direct-email Contact experience. Preserve accurate Privacy for data already processed. Disabling is not deletion. No DNS changes or cancellation of the working mailbox.

## Sources rechecked December 4

- [Cloudflare Worker encrypted secrets](https://developers.cloudflare.com/workers/configuration/secrets/)
- [Cloudflare rate-limit bindings: approximate and per-location](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/)
- [Brevo sender and transactional email API](https://developers.brevo.com/docs/send-a-transactional-email)

No new automatic monitoring, database, live credentials or collection is established merely by this plan.
