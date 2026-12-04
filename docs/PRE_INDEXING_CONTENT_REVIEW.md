# Whole-website content review — before search launch

December 4, 2026 · Asia/Manila. **Review brief, not implemented copy.** Published baseline `e010278` at https://www.ezkyosk.com/. Companion: [readiness, acceptance and issue status](PRE_INDEXING_READINESS.md).

## Review contract

Read all public content together before enabling indexing. Preserve the approved layouts, original navigation, royal-blue brand, separate premium YourAI treatment and existing commercial terms unless a specific revision is accepted. No new content, price, capability, client endorsement, keyword-volume claim, article or schema fact is authorized by this document.

Each review unit follows: current wording → business/factual decision → exact proposed replacement → owner approval → local implementation/checks → owner review → separate publication approval. Content publication can happen while search remains blocked. Completing this review is not permission to activate indexing.

The purpose is clearer answers for actual buyers, not keyword repetition. Google recommends useful people-first content; descriptive titles and page-specific descriptions help communicate each page's purpose, but Google may generate different title links and snippets. These are editorial recommendations, not ranking or traffic promises. [Helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content), [title guidance](https://developers.google.com/search/docs/appearance/title-link), [description guidance](https://developers.google.com/search/docs/appearance/snippet).

## Order and page purpose

| Review unit | Intended visitor and purpose | Search decision later |
| --- | --- | --- |
| Home `/` | Philippine business buyer evaluating self-ordering, checkout, supported payments and operational fit | Proposed indexable after acceptance |
| Offers `/offers/` | Buyer comparing demo, Starter, Complete, separate costs and quotation needs | Proposed indexable after current commercial facts are reconfirmed |
| YourAI `/yourai/` | Buyer evaluating the working AI receptionist prototype, Yumi/custom avatar, guest registration/check-in and tailored quotation | Proposed indexable; add to eligibility only after approval |
| About Us `/about-us/` | Visitor verifying who Ez Kyosk PH is, its focus, process and contact | Proposed indexable; add only after approval |
| Contact `/contact/` | Visitor ready to request a demonstration or quotation | Proposed indexable after final wording acceptance |
| Privacy `/privacy/` | Visitor understanding actual information handling and making privacy requests | Public and linked either way; owner decides search inclusion, not a keyword landing page |
| Articles `/articles/` | Currently an empty reserved layout, not an article library | Keep noindex and out of sitemap until genuine content is approved |

Legacy `/features/`, `/solutions/` and `/how-it-works/` are compatibility pages that link/navigate to Home sections, not separate search landing pages. `/about/` links to `/about-us/`. Keep compatibility pages and the 404 document excluded; preserve useful old links. A literal 404 file being accessible is distinct from the tested missing URL correctly returning HTTP 404.

## Priority decisions across pages

1. **Inventory availability versus inclusion.** Home's product introduction says core inventory is operational, its metadata says real-time inventory, while Home FAQ/About say automation is included only when requested in the quotation. These can coexist if technically supported but commercially optional. Confirm that distinction; do not delete a real capability or imply every package includes it. Candidate bridge after confirmation: “Ordering, checkout and order tracking are at the core. Inventory automation, reporting and customer tools are configured to the requirements agreed in your quotation.” Reconcile the inventory panel, platform card, FAQ, About and metadata to that same fact.
2. **YourAI reception versus future ordering.** `/yourai/` correctly describes the working receptionist prototype. Offers still describes future conversational ordering and links there; About also calls it a proposed conversational-ordering enhancement. The owner previously explicitly preserved the Offers teaser, so **do not rewrite it automatically**. Decide whether to retain that teaser with a clearer destination label/context, or separately authorize revised wording. Recommended About wording, for approval: “YourAI is a working AI receptionist prototype with tap-to-talk conversations, guest verification and spoken welcomes. Reception configuration and avatar requirements are discussed through a tailored proposal and quotation.” Do not describe conversational ordering as already shipped.
3. **Commercial facts.** Reconfirm currently displayed packages, limits, one-time costs and what is extra. Do not invent VAT treatment, per-branch/device billing, setup timelines, included payment terminals, merchant approval or a new quotation amount.
4. **Supported payments.** Distinguish a payment QR from an optional order-tracking QR, and technical support from merchant/device-specific availability. Brand removal from an illustration does not by itself authorize removing supported payment methods from copy.
5. **Truthful visuals.** Retain accurate illustration/screenshot distinctions. The YourAI staff-dashboard wireframe is still explicitly not an actual product screenshot; replacing it requires a sanitized approved screenshot. Do not disguise illustrative dashboard values as business results.
6. **External demo destination.** Home hero, footer and final CTA still link “Explore Ez Kyosk” to `https://reniel-relearn.github.io/EZ-Kyosk/`. Confirm that this remains the intended public demonstration rather than silently changing it to a Home section. Request a Demo and quotation links should continue to Contact.

## Unit 1 — Home, section by section

Review: https://www.ezkyosk.com/. Source: `src/pages/index.astro`, shared components and `src/data/product.ts`.

1. **Hero:** current H1 “Self-Ordering Made Easy for Your Business.” Confirm audience (cafés, bakeries, restaurants and quick-service businesses), software/hardware positioning and CTA destination. Recommendation: keep the accepted H1/design; add clarity through supporting copy rather than force a location keyword into every line.
2. **A better way to take orders:** read Faster Ordering, More Order Capacity and Better Service Flow descriptions. Keep qualitative benefits, not unverified percentage/ROI claims. Preserve the approved icon/layout/text-color changes.
3. **One Connected Platform:** review all five expandable cards, not only their collapsed headings: Self-Ordering & Payments; Order Queue & Tracking; Inventory & Availability; Reports & Insights; Cashier. Keep configurability and optional cash assistance explicit. Do not reopen held four-card restructuring.
4. **Five areas. One adaptable system:** review all five native tabs and their left-hand explanations/checklists: Self-Ordering, POS & Checkout, Inventory, Reports & Analytics, Customers. Resolve inventory wording above; distinguish working core features from configurable loyalty/reports. Illustrative order counts and graphs are interface examples, not measured client results. Preserve working quantity totals and no actual payment processing.
5. **Payments with AltPayNet:** read both Terminal integration and QR/e-wallet checkout. Confirm per-deployment support, approved relationship wording and whether the displayed methods remain current. Keep terminal hardware/fees subject to quotation; do not promise universal integration.
6. **How It Works:** verify all six stages against the actual system: Start & Select; Review & Edit Order; Choose How to Pay; Scan Your Tracking QR; Track Your Queue Status; Collect Your Order. Clarify that tracking scanning is optional even though it is shown as a stage; cash confirmation must precede a successful paid order. Do not make scanning compulsory to collect.
7. **Industries:** read Hospitality & food, Retail & shops, Wellness & beauty, Services & B2B. Confirm which are established deployments versus suitable configurable use cases. Do not imply verified clients/installations or add unapproved client names.
8. **FAQ:** read all ten answers, including closed disclosures. Check definition; ordering/collection; cashier; payment methods; tracking; optional automated inventory; compatibility; business types; customization; pricing. Keep payment QR/tracking QR and quoted extras consistent with sections and Offers.
9. **Home About:** retain the concise company summary and its single Learn more about us button to `/about-us/`. Preserve the four principles and do not restore the removed Discuss your requirements CTA.
10. **Final CTA and shared footer:** verify both demonstration/inquiry routes, the external Explore link, product/industry section navigation, About/Articles/Privacy destinations, brand statement and copyright. Do not add guessed social links or certifications.

### Home metadata review

Current title: **Self-Ordering Kiosk Philippines | Ez Kyosk** — recommendation: retain, subject to owner acceptance of the Philippine buyer focus.

Current description: “Ez Kyosk connects self-ordering, POS checkout, AltPayNet payments, real-time inventory, and order tracking for Philippine businesses. Explore the product or request a demo.”

Candidate after inventory/payment confirmation: **“Explore Ez Kyosk self-ordering kiosks for cafés, bakeries and restaurants in the Philippines. Discuss checkout, payment options and a tailored quotation.”** Do not change until factual scope and wording are approved. No search-volume research was performed.

## Unit 2 — Plans & Pricing

Review: https://www.ezkyosk.com/offers/. Source: `src/pages/offers.astro`, `src/data/offers.mjs`.

Current H1: **Find the right Ez Kyosk for your business.** Current title: **Plans & Pricing | Ez Kyosk**. Current description: “Compare the free Ez Kyosk software demo, Starter and Complete plans, kiosk costs, setup and quotation requirements.”

1. Read the introduction without implying one universal all-in price.
2. Reconfirm Free Software Demo: PHP 0, up to 10 menu items, own branding, interactive demo/cart, consultation, no commitment/payment and software preview only.
3. Reconfirm Starter: PHP 1,990/month; kiosk PHP 89,000; setup/onboarding PHP 9,900; up to 50 menu items; exactly the listed setup/training and ordering functions.
4. Reconfirm Complete: PHP 3,990/month; kiosk PHP 89,000; setup/integration PHP 14,900; listed POS, supported payment methods, printers, tracking and support. Do not reinterpret “printer connectivity” as free included printers.
5. Read Quotation details: separate terminal hardware, transaction fees, printers/equipment, compatibility and billing units. Resolve genuine ambiguity through owner facts, not invented fine print.
6. Decide the future-ordering teaser versus receptionist destination using priority decision 2. Respect the earlier instruction to preserve the teaser until a new explicit decision.
7. Verify the three package CTAs and bottom free-demo CTA reach Contact. No removed pricing visual placeholders should reappear.

Recommended metadata candidate: title **Self-Ordering Kiosk Plans & Pricing | Ez Kyosk**; keep the current factual description unless reconfirmed package terms require changes. Both are proposals, not implemented replacements.

## Unit 3 — YourAI AI Receptionist

Review: https://www.ezkyosk.com/yourai/. Source: `src/pages/yourai.astro`, `src/layouts/YourAIReceptionistLayout.astro`.

Current H1: **A welcome worth remembering.** Current title: **YourAI AI Receptionist System | Ez Kyosk**. Current description: “Meet Yumi, the digital attendant in YourAI. Explore a working AI receptionist prototype with voice conversations, guest verification and spoken welcomes. Request a tailored quotation.” Recommendation: retain the descriptive title and receptionist-focused metadata unless the owner requests a targeted wording change; the H1 need not mechanically repeat the title.

1. Hero and Engage/Verify/Welcome signature: working prototype, client presentations, quotation/demonstration CTAs; not a fully deployed unlimited service.
2. Meet Yumi/conversation states: tap-to-talk, approved information, follow-up questions and idle/listening/processing/speaking. No active microphone/voice service runs on this marketing page.
3. Custom avatar: visual identity, attire, voice/tone, greetings and business context are scoped and priced; no instant avatar editor or blanket voice/person likeness rights promise.
4. Arrival flow: staff-created registration/QR passes; QR or exact-name alternative; deterministic application/database verification; first/returning welcomes. AI must not invent registration decisions.
5. Portrait/landscape screenshots: verify images still represent current approved interfaces and retain screenshot labels. These are not functioning check-in controls.
6. Staff workspace: actual described management features versus the explicitly labeled illustrative wireframe. Sanitized real screenshot is a later asset task, not a condition to invent one now.
7. Business customization and quotation process: discuss needs → agree scope → configure/validate. Do not advertise every business integration as immediately available.
8. Read all seven FAQ answers, including equipment/language validation, internet/credits, one simultaneous conversation, 90-second sessions and a shared 30-session daily prototype limit. Reconfirm these limits are current before search publication; do not remove them merely for stronger marketing.
9. Final CTA/footer: quote/demonstration lead to Contact; Back to Ez Kyosk remains small. Keep the dedicated logo-only masthead and premium palette, with no main-site nav added.

Keep appointment booking, calendar/CRM, WhatsApp and unlimited multi-user use out of existing-feature claims. Future conversational self-ordering must not replace the approved current receptionist positioning.

## Unit 4 — About Us

Review: https://www.ezkyosk.com/about-us/. Source: `src/pages/about-us.astro`, `src/data/company.ts`.

Current H1: **Practical technology. Clearer customer journeys.** Title: **About Us: Ez Kyosk PH | Ez Kyosk**. Description: “Learn about Ez Kyosk PH, our self-ordering-first approach and the simplicity, hospitality, adaptability and clarity that guide our work.”

1. Company introduction/focus: official name Ez Kyosk PH and business email; keep factual, with no invented founding date, office address, awards, team size or client list.
2. Approach/markets: self-ordering-first; distinguish initial food/hospitality focus from configurable use cases and extras.
3. Principles: Simplicity, Hospitality, Adaptability, Clarity; retain unless the business wants substantive changes.
4. Working process: listen, agree scope, validate; avoid unsupported delivery timelines or integration guarantees.
5. YourAI paragraph: recommended receptionist rewrite is in priority decision 2. Current paragraph describes a future ordering enhancement, while the destination is a current receptionist showcase.
6. Final contact CTA and Home link: confirm both fit the business journey.

Recommendation: simplify the browser title to **About Ez Kyosk PH | Self-Ordering Kiosk Solutions** if approved. Retain factual description and the accepted heading/layout; do not add founder credentials or search keywords without evidence.

## Unit 5 — Contact

Review: https://www.ezkyosk.com/contact/. Source: `src/pages/contact.astro`, `src/components/InquiryForm.astro`.

Current H1: **Let's shape your next experience.** Title: **Contact Ez Kyosk PH: Demos and Quotations**. Description: “Contact Ez Kyosk PH for a self-ordering kiosk demo, YourAI receptionist presentation or a quotation tailored to your business requirements.” Recommendation: keep the descriptive metadata and review the supporting text for clarity rather than replace the form design.

1. Introduction/process points: include both self-ordering and receptionist inquiries, and quotation-based scope.
2. Form labels/required fields/optional business and phone: preserve approved data minimization. Do not add attachments, sensitive information, marketing enrollment or product-context fields without approval.
3. Security verification and failure/uncertain-send messages: preserve honest states, manual retry, retained inputs and direct-email fallback. No claims of guaranteed inbox delivery, instant responses or 24/7 human support.
4. Aside: review supported discussion topics versus existing features. Keep avatar requirements distinct from a promised instant customization service.
5. Privacy link and email fallback: keep visible, accurate and usable without JavaScript.

Owner has now confirmed live submission, receipt, Reply-To and message authentication; no repeat real send is needed solely for this editorial review.

## Unit 6 — Privacy

Review: https://www.ezkyosk.com/privacy/. Source: `src/pages/privacy.astro`, `src/components/InquiryPrivacy.astro`.

Current H1: **Your information. Handled with clarity.** Title: **Privacy Notice | Ez Kyosk**. Current description mentions website visits and email inquiries. Optional accuracy refinement for approval: **“How Ez Kyosk PH handles website visits, online inquiries and email correspondence, including service providers, retention and privacy requests.”** This is not keyword optimization of legal text.

Read all seven sections: responsible business/contact; provided fields/purpose; online/direct email; security/technical information; authorized access/manual retention; browser preferences/other features; privacy requests/changes. Check against actual Cloudflare/Turnstile/Brevo/GoDaddy/GitHub handling and the now-approved manual routine. Keep provider retention qualified; no automatic deletion or legal-compliance certification is claimed. Do not rewrite factual safeguards simply to make the text more promotional. Qualified legal review is a separate owner decision, not something this engineering audit supplies.

## Unit 7 — Articles, legacy pages and shared content

1. Articles is an honest but visibly unfinished wireframe with three reserved spaces. **Do not index it.** Decide whether to keep it as-is, replace its public body with a concise coming-soon state, or hide its navigation link temporarily. No choice is implemented here, and original navigation remains intact.
2. Actual sourced posts remain held under #46. Editorial research stays separate from this technical/content consistency audit; no fabricated posts, dates, authors, testimonials or search-volume claims.
3. Keep compatibility links usable and excluded from the eventual sitemap. Do not misrepresent JavaScript navigation as a server-side permanent redirect.
4. Review shared footer, logo alt text, image descriptions, contextual link labels and structured data. Machine-readable claims must match visible, approved facts. Keep schema limited to applicable facts; do not invent organization addresses, ratings, prices, certifications or rich-result eligibility.

## Owner review response and next action

Start with **Unit 1 — Home**. For each section, reply **Keep** or identify the exact sentence and requested factual change. Settle inventory inclusion, supported payments and intended demonstration destination first. Then review Offers prices and the YourAI cross-page distinction before approving exact replacement copy.

The header's 94% scrolled-background proposal is a separate appearance choice in the readiness report. Actual renewal/key dates still require owner account access, but are not a reason to redesign these pages.

After content/design approval, implement the accepted revisions locally with search still disabled, return for visual/content review and obtain publication approval. **No indexing activation or sitemap submission is included in that approval unless explicitly stated later after acceptance.**
