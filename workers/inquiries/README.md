# Inquiry backend

## Approved production activation — December 4, 2026

Owner approved direct deployment and subsequent testing in an ordinary browser on `www.ezkyosk.com`. The source defaults deliberately remain disabled. Approved production deployment, from this package only:

```powershell
$env:CLOUDFLARE_ACCOUNT_ID='d97925d548f0b9c4b254a55dee8811a7'
$env:WRANGLER_SEND_METRICS='false'
npm.cmd run deploy -- --strict --no-autoconfig --var ENABLE_INQUIRIES:true --var SENDER_EMAIL:info@ezkyosk.com
```

Keep secrets in the existing Cloudflare Secret bindings; these command-line overrides are public configuration, not credentials. Never deploy `brevo-probe.mjs` or `e2e-session.mjs`. Verify the resulting version and `fetch_redirect_error` flag. From the repository root, `node scripts/verify-inquiry-live-guard.mjs` checks rejection paths without a verification token; it does not test actual email delivery.

Emergency backend rollback to the captured disabled version (same account/config):

```powershell
npx.cmd --no-install wrangler rollback f0522717-fbf4-409b-b190-324b07b3d24b --config wrangler.jsonc --yes --message "Disable inquiries after failed live acceptance"
```

Then set `PUBLIC_INQUIRIES_ENABLED: 'false'` and empty `PUBLIC_FORM_ENDPOINT` in the Pages deploy workflow, retain `PUBLIC_INQUIRY_PRIVACY_APPROVED: 'true'` so the processing notice for earlier inquiries remains, and deploy that focused fix. Confirm direct email is restored and disabled backend rejects POSTs. Rollback does not delete already-sent correspondence or provider records.

The initial preparation/deployment history below is retained for context and does not describe current activation approval.

This package is separate from the Astro website and its root Wrangler config. Target Worker: `ezkyosk-inquiries`. The owner-approved **disabled** deployment completed December 4, 2026, version `08343e68-13d6-4c9d-bc23-d8784b26ba8d`. Six remote safety checks passed. Endpoint: https://ezkyosk-inquiries.ezkyosk.workers.dev/inquiry . See `docs/INQUIRY_DELIVERY_LAUNCH_PLAN.md` at the repository root for owner-only secret entry and all remaining activation gates.

From this folder:

```powershell
npm.cmd ci --no-audit --no-fund
npm.cmd test
npm.cmd run check:package
```

`check:package` is a dry-run, not a deployment. Wrangler is pinned to `4.171.0` in this package and its lockfile. Deployment uses `npm.cmd run deploy`, only after the correct account, free-plan status, name and bindings have been checked.

Keep `ENABLE_INQUIRIES=false`, sender blank and credentials absent during the initial disabled deployment. Never use `--secrets-file`, plaintext config values or command arguments to supply private credentials. The owner enters secrets directly after the exact disabled Worker exists. Secret changes may themselves publish a Worker version; verify disabled state first.

The deployed URL will be public, but the handler must reject submissions while disabled. No custom-domain/DNS changes, root website deployment, paid upgrade or actual email is authorized by a packaging check. The current runtime compatibility date remains `2026-12-02`; no incidental runtime-date upgrade was made.
