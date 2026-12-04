# Website inquiries — separate delivery launch

December 4, 2026 · Asia/Manila. Branch `feat/inquiry-delivery-preparation`, worktree `inquiry-delivery-preparation`, based on published design commit `b4bb042`.

**Current status:** B2 disabled Worker deployment and remote safety checks complete. Backend: https://ezkyosk-inquiries.ezkyosk.workers.dev/inquiry . Waiting for B3 owner-only secret entry and confirmation of Brevo transactional-sending permission. This is not public form activation or verified email delivery. Earlier preparation/preflight records below are historical.

## Current facts and boundaries

- The approved design is published through [PR #60](https://github.com/Reniel-Relearn/Ez-Kyosk-SEO/pull/60). [Deployment](https://github.com/Reniel-Relearn/Ez-Kyosk-SEO/actions/runs/47296994914) passed. Home, About Us, Offers, YourAI, Contact and Privacy are live under https://www.ezkyosk.com/.
- The public Contact page currently opens the visitor's email application. The visitor must send the message there. It is not yet automatic website-to-inbox delivery.
- The owner confirmed a restricted Brevo API key was created and saved privately. The earlier phone-code/key-creation blocker is superseded. No private key was read, copied or requested in chat.
- Domain authentication, verified info@ sender, working GoDaddy send/receive and public Turnstile site key were previously owner-confirmed. Actual transactional-sending permission and real notification delivery still need verification.
- No database is planned: Cloudflare validates/security-checks, Brevo sends, and GoDaddy stores delivered email. Failed attempts can be lost. No durable retry queue or exactly-once guarantee.
- No DNS/nameserver migration, paid upgrades, marketing enrollment, SMS, auto-replies, CRM or automated failure alerts are included. Search launch remains separate.

## B1 — isolated local preparation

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

1. Reconcile the staged responsive Turnstile form with the current Contact ordering/YourAI copy. Keep direct email as fallback. Preserve all unrelated design/navigation content.
2. Test widget flexible/compact behavior, themes, keyboard, expiry/error/retry, validation, duplicate clicks and uncertain outcomes with mocks. Do not claim mock iframe checks validate real Cloudflare behavior.
3. Describe actual Cloudflare/Turnstile/Brevo/GoDaddy processing before collection. Preserve approved inquiry retention: review six months after the last exchange, delete within twelve months; later correspondence resets the period. This does not automatically delete provider logs/backups.
4. Owner confirms the person responsible for inbox, Brevo failures, privacy requests and manual deletion. Review provider message/log retention and access; disable unnecessary email open/click tracking. No invented operational owner or legal compliance guarantee.
5. Obtain owner approval for harmless controlled live tests. Do not silently activate the public form for testing.

## B5 — controlled real acceptance

With authorization, enable controlled testing; test actual Turnstile hostname/action, fixed recipient and unique reference. Verify Brevo acceptance **and actual GoDaddy inbox/spam receipt**. Owner replies and confirms Reply-To routes correctly; inspect authentication results without exposing private message contents. Provider acceptance is not inbox delivery. Ambiguous failures are not automatically retried.

Return sending to disabled if review is incomplete. No automated loss-recovery or independent failure notification exists in this version. Start with an owner-agreed manual launch check cadence; do not claim a reminder is scheduled.

## B6 — public activation approval, release and rollback

Only after real acceptance and Privacy review, obtain activation approval, publish a focused PR and configure the public endpoint/explicit frontend flags. Deploy and repeat one consented live submission/reply. Keep search indexing off. Document actual status and close only independently verified issue scope.

Rollback: disable backend sending, remove frontend activation flags/endpoint and redeploy the approved direct-email Contact experience. Preserve accurate Privacy for data already processed. Disabling is not deletion. No DNS changes or cancellation of the working mailbox.

## Sources rechecked December 4

- [Cloudflare Worker encrypted secrets](https://developers.cloudflare.com/workers/configuration/secrets/)
- [Cloudflare rate-limit bindings: approximate and per-location](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/)
- [Brevo sender and transactional email API](https://developers.brevo.com/docs/send-a-transactional-email)

No new automatic monitoring, database, live credentials or collection is established merely by this plan.
