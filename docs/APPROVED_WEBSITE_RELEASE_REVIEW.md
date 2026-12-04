# Clean website design release — local approval handoff

December 4, 2026 · Asia/Manila.

**Publication update:** Local review was approved. [PR #60](https://github.com/Reniel-Relearn/Ez-Kyosk-SEO/pull/60) merged, and [GitHub Pages deployment succeeded](https://github.com/Reniel-Relearn/Ez-Kyosk-SEO/actions/runs/47296994914). Live: https://www.ezkyosk.com/yourai/. Live regression repeated all 100 responsive/theme layouts and 29 accessibility scans successfully. HTTPS/apex redirects, public metadata and direct-email Contact passed. Automatic inquiry collection and search indexing remain off. The remaining text records the original local-review handoff, not an outstanding publication gate.

Branch: `release/approved-website-design`. Based on remote main `b40434e`. Original prototype stays separate at `prototype/ordering-yourai` / `264b18d` and port 4350.

## Review links

- Release Home: http://127.0.0.1:4352/
- YourAI receptionist: http://127.0.0.1:4352/yourai/
- Dedicated About Us: http://127.0.0.1:4352/about-us/
- Plans & Pricing: http://127.0.0.1:4352/offers/
- Direct-email Contact: http://127.0.0.1:4352/contact/
- Updated public Privacy notice: http://127.0.0.1:4352/privacy/

This preview serves this clean worktree's `dist`. It is not the deployed website. No push, PR, merge, DNS, deployment, secrets or email submissions have occurred during this preparation.

## Included approved changes

- Home About retains its approved content and one Learn more button; redundant inquiry link removed.
- Header/footer About Us opens the dedicated page; old `/about/` offers a compatibility link.
- Header horizontal bands/borders fixed with transparent initial surface and existing 50% glass on scroll.
- Pricing package visual placeholders removed; original YourAI teaser/image/copy retained, with Explore YourAI opening its dedicated page.
- YourAI uses the approved premium receptionist presentation, quotation-first CTAs, avatar customization, actual screenshots and one explicitly illustrative staff wireframe. Real working-prototype status and usage/quotation boundaries remain.

## Public cleanup to review

- No prototype review banner or public-facing local-preview disclaimer.
- No unconditional global prototype noindex override. Existing explicit indexing flag/route policy governs; the **actual deployment flag remains false**. New About Us/YourAI are not silently added to search eligibility. This is not an SEO launch.
- No unused `/our-products/`, old cart illustration/model/script/style, PrototypeNotice component or prototype-only CSS imported into the shared layout.
- Contact provides `info@ezkyosk.com` and **Email your requirements**. The link opens the visitor's email application and explicitly requires them to review/send there. No inactive online form, fake submit success, provider endpoint or backend is deployed.
- Contact language supports ordering and YourAI inquiries. Privacy names Ez Kyosk PH, direct-email purpose, GitHub hosting/GoDaddy email roles, browser preferences, six-month review/twelve-month deletion policy and privacy requests. It does not claim automatic mailbox deletion or no provider storage. Please review this factual notice before publication.

Privacy provider references checked December 4: [GitHub privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement) and [GoDaddy privacy notice](https://www.godaddy.com/legal/agreements/privacy-policy). This is an operational description, not a claim of legal certification or provider retention verification for the forthcoming online form.

## Preserved / excluded

Published Home source, Benefits white-heading revision, native product interfaces, industry/journey art, pricing data, original assets, dependency versions/lockfile, search policy and deployment workflow are preserved. Source checks compare approved YourAI/Offers/header files against `264b18d`, and untouched site/config files against `b40434e`. Four supplied image hashes are protected.

No uncommitted Worker/Brevo/form changes from the original `EZ KYOSK` worktree were included or altered. No unused cover, old generation artifacts or source-project files were included. The original prototype and external YourAI design folder remain untouched.

## Verification record

All six configuration builds passed, including root/project-subpath and the test-only indexing-enabled case. Final dist is root-domain, indexing disabled and form endpoint empty. Three existing search-policy unit tests, source-scope/approved-asset checks and all 72 protected assets passed. The discarded cart experiment and its test/model are intentionally not included.

Browser results: 84 website layouts across six pages/two themes/seven widths, 16 YourAI layouts under both stored theme preferences, 24 website plus five YourAI WCAG scans, and 60 shared-header pixel/scroll cases passed. Zero accessibility violations, page errors, missing assets or unexpected requests. Keyboard/menu/no-JS flows, About routes, pricing entry, screenshot controls, direct email href and theme-storage isolation passed. Mailto was inspected, not used to send a test email.

Contact light/desktop, dark/phone and Privacy light/desktop screenshots were visually inspected; YourAI screenshots confirm the approved design and public footer. Artifacts are ignored under `artifacts/approved-release/` and `artifacts/domain-phase-c/`. Scripts: `verify-approved-release-scope.mjs`, `verify-build.mjs`, `check-preservation.mjs`, `check-domain-builds.mjs`, `qa-approved-release.mjs`, `qa-yourai-receptionist.mjs`, `qa-approved-top-chrome.mjs`.

## Next approval and follow-on work

1. Owner reviews the release preview, particularly the Contact/Privacy cleanup.
2. After approval: push this focused release branch, open PR, pass checks, merge, monitor existing Pages deployment and inspect live www/apex HTTPS, pages/images/navigation/Contact. Report PR/deployment links. Previous live commit `b40434e` is the rollback reference; use a scoped revert/new deployment, not destructive history reset.
3. Only then isolate the separate Worker/Brevo inquiry release. Owner enters private Worker secrets, confirms sending permission, approves harmless test emails and confirms inbox/reply results. Activate publicly only after successful acceptance/privacy review and owner approval.
4. Search launch, provider monitoring/retention administration and optional automated alerts remain separate gates in [the release plan](APPROVED_WEBSITE_RELEASE_PLAN.md).

The staff-dashboard screenshot remains the one YourAI visual placeholder. It is clearly labeled an illustrative layout; no fake guest records or usage metrics are presented.
