# Inquiry backend

This package is separate from the Astro website and its root Wrangler config. Target Worker: `ezkyosk-inquiries`. Deployment is owner-approved but paused until Workers & Pages initializes the account's `workers.dev` subdomain; see `docs/INQUIRY_DELIVERY_LAUNCH_PLAN.md` at the repository root.

From this folder:

```powershell
npm.cmd ci --no-audit --no-fund
npm.cmd test
npm.cmd run check:package
```

`check:package` is a dry-run, not a deployment. Wrangler is pinned to `4.171.0` in this package and its lockfile. Deployment uses `npm.cmd run deploy`, only after the correct account, free-plan status, name and bindings have been checked.

Keep `ENABLE_INQUIRIES=false`, sender blank and credentials absent during the initial disabled deployment. Never use `--secrets-file`, plaintext config values or command arguments to supply private credentials. The owner enters secrets directly after the exact disabled Worker exists. Secret changes may themselves publish a Worker version; verify disabled state first.

The deployed URL will be public, but the handler must reject submissions while disabled. No custom-domain/DNS changes, root website deployment, paid upgrade or actual email is authorized by a packaging check. The current runtime compatibility date remains `2026-12-02`; no incidental runtime-date upgrade was made.
