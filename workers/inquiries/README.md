# Inquiry backend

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
