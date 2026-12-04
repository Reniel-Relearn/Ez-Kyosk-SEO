# Inquiry form and Privacy — local review

December 4, 2026 · Asia/Manila. Branch `feat/inquiry-delivery-preparation`. Local-only; no push, merge, frontend publication or email sending.

## Review links

**Owner review completed — December 4, 2026:** the owner confirmed “Review done, continue.” Local layout/copy review is complete. This does not approve public activation or establish provider-retention settings, monitoring ownership or real delivery acceptance. Read-only remote verification after this confirmation found sending disabled, the sender unset, and both required credentials present as Secret bindings; no private values were retrieved.

- Form: http://127.0.0.1:4353/contact/
- Privacy draft: http://127.0.0.1:4353/privacy/
- Existing site context: http://127.0.0.1:4353/

These links serve the isolated worktree, not the live website or original YourAI prototype. Current live website remains https://www.ezkyosk.com/ with its direct-email Contact page. The Cloudflare backend remains disabled; no real test emails have been sent by this work.

## What to review

1. Desktop and phone layouts, field labels and spacing in both light and dark mode. Contact's existing hero, margins, aside and shared navigation are retained.
2. The inquiry wording covers self-ordering, YourAI reception, or both. Only name, email, business type and message are required; business/organization and phone are optional. No new feature, price, response-time or delivery guarantees.
3. Try required-field validation, then fill harmless text and click **Send inquiry**. The local review confirms that nothing was submitted and leaves your entries in place. Do not enter real customer information or private credentials.
4. The real security widget is deliberately not loaded here. Responsive flexible/compact sizing, expired/error states, retry and sending outcomes were checked using intercepted test doubles. This is not real Turnstile or Brevo acceptance.
5. Privacy stays flush left with its Hero and explains the proposed online processing. Review the business identity, providers, purpose and approved policy to review correspondence six months after the last exchange and delete it within twelve months. Provider logs/backups are separate; automatic deletion is not installed.

Local-only notices disappear in fully approved live mode. Missing launch flags instead render the approved direct-email page, not a public inactive form or local-review disclaimer.

## Checks completed

- 55 Node tests passed, all provider requests mocked.
- Ten builds passed: six existing root/subpath/domain/search configurations, plus review subpath, endpoint without privacy approval, enabled HTML shape (test-only), and final root local review. Tests do not change deployment settings.
- 146 responsive/theme layouts: 84 existing pages, 16 YourAI, 14 mocked-widget, 32 local Contact/Privacy. 41 sampled WCAG scans passed with zero violations. Explicit field labels, keyboard order, phone widths down to 320px, no overflow, no-JavaScript email fallback and Privacy alignment passed.
- Nine mocked failure outcomes, missing/expired/error verification, blocked script/retry, pending duplicate clicks and acceptance-only clearing passed. Uncertain responses are not automatically resent or claimed undelivered.
- No form details in URL or browser storage, no unexpected external requests, missing assets or browser exceptions observed. 72 protected assets preserved. Contact/form and Privacy screenshots visually inspected.
- Read-only Cloudflare metadata verified both required secret names and disabled sending; private values were never read or included in website assets.

Reports live in ignored `artifacts/` directories. No real delivery, actual token validation, automated alerts, persistent queue or legal compliance certification is claimed by these local results.

## Still required before public activation

1. **Complete:** owner reviewed the local layout/copy and confirmed continuation on December 4.
2. Confirm operational responsibility for inbox/Brevo failures/privacy requests, initial monitoring cadence, provider record retention/access, unnecessary tracking and manual review/deletion procedure.
3. Explicitly approve a controlled harmless live test. Agree on its isolated method before enabling anything; the production hostname/origin checks must not be bypassed simply to test on localhost.
4. Verify Brevo acceptance **and actual GoDaddy receipt**, Reply-To and authentication. API-key permission alone does not prove account-level sending activation. If activation is missing, follow Brevo support's legitimate review process rather than bypass it.
5. Only after acceptance and Privacy/operational review: approve a focused activation PR, deploy the form and retest a consented submission. Keep search launch separate and retain direct-email rollback.

## Restart local review

The current server serves a stable ignored snapshot rather than the changing `dist` folder. If the existing server stops:

```powershell
Set-Location 'C:\Users\galan\Projects\EZ -KYOSK-SEO-Website\inquiry-delivery-preparation'
$env:REVIEW_PORT='4353'
$env:REVIEW_ROOT='artifacts/inquiry-review-site'
$env:REVIEW_BASE_PATH='/'
node scripts/serve-review.mjs
```

If the ignored snapshot is missing, build locally with `INQUIRY_LOCAL_REVIEW=true`, `BASE_PATH=/`, `SITE_URL=https://www.ezkyosk.com`, indexing false, both activation flags false and endpoint empty; run `npm.cmd run build` and `npm.cmd run verify`, then copy generated `dist` contents to `artifacts/inquiry-review-site`. Never copy a test-only enabled fixture into this review snapshot or a deployment artifact.

## Source references checked

[Cloudflare Turnstile sizing, themes and callbacks](https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/widget-configurations/), [Brevo account activation is distinct from credentials](https://help.brevo.com/hc/en-us/articles/115000188150-Troubleshooting-Issues-with-Brevo-SMTP), [Brevo delivery logs](https://help.brevo.com/hc/en-us/articles/360021533839-Manage-your-transactional-logs-and-email-previews), [Astro build-time environment handling](https://docs.astro.build/en/guides/environment-variables/). Provider privacy links are included in the draft; exact account retention settings remain to be reviewed.
