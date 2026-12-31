# Zari — Agile Backlog & Delivery Tracker

## Classification Rules

| Prefix | Meaning | Example |
| :--- | :--- | :--- |
| `US-XX` | **User Story** — planned feature or capability delivering user/business value | `US-02` |
| `CR-XX` | **Change Request** — scope adjustment, refinement, or enhancement to an existing story | `CR-01` |
| `BUG-XX` | **Bug** — defect, regression, security issue, or unexpected behavior | `BUG-01` |

### Status Definitions
- `Todo` — Defined and queued.
- `In Progress` — Actively being implemented.
- `Blocked` — Waiting on external input, credential, asset, or decision.
- `Done` — Implemented, verified (`tsc`, `lint`, `build`, `audit`), docs updated, and committed.

## Master Backlog

| ID | Type | Title & Scope | Status | Verification / Notes |
| :--- | :--- | :--- | :--- | :--- |
| `US-00` | Story | Docs (`/docs/`), all 5 Antigravity Skills (`.agent/skills/`), brand asset drop README & Agile Tracker setup | **Done** | Initial commit `docs(US-00): ...` |
| `US-01` | Story | Next.js (App Router, TS, Tailwind) + Firebase Blaze scaffold, `firestore.rules`, `storage.rules`, `apphosting.yaml` | **Done** | Vetted deps installed, Zod schemas, Firebase client/admin SDKs & Matte Black shell verified |
| `US-02` | Story | Interactive Theme Engine, 6 Multicultural Themes, 4 Opening Rituals, 6-Language i18n (RTL Urdu), Dark/Light Shell, `/demo` + `/demo/[themeId]`, `/i/[slug]` & `/api/rsvp` | **Done** | GPU-only motion, RTL/LTR, photo-optional monogram verified |
| `US-03` | Story | Self-Serve Creator Portal (`/create`), Filterable Landing (`/`), `/plans` Live Preview, Google Places venue picker, WebP Storage upload, Concierge Intake (`/concierge`), `/share/[slug]` placeholder & Host RSVP Dashboard (`/dashboard/[slug]`) | **Done** | Cultural guardrails added; client `<250KB` WebP compression, `.ics` export & CSV |
| `US-04` | Story | Dynamic WhatsApp OG Previews (`next/og`), Deterministic + Optional Gemini AI Caption Studio & Share Hub (`/share/[slug]`) | **Done** | 1200×630 Satori Flexbox OG card, `?to=` builder, 6-lang × 4-tone templates, pure-SVG QR |
| `US-05` | Story | Admin Console (`/admin`) — Feature Flags, AI Kill Switches, Multi-Currency Pricing, UPI Settings, Payment Approval Queue & Concierge Orders | **Done** | `/upgrade/[slug]` UPI + QR, 4 `/api/admin/*` endpoints, `scripts/set-admin.mjs` |
| `US-06` | Story | Optional AI Enhancements — Paste-to-Fill Card Extractor & Venue Watercolor Stylizer (`@google/genai`, `gemini-2.5-flash`) | **Done** | `/api/ai/extract-invite`, `/api/ai/stylize-venue`, `AiAssistPanel.tsx` gated by `/admin` |
| `US-07` | Story | Security Hardening, Blaze Cost Guardrails, Performance Audit & Firebase App Hosting Deployment (`docs/DEPLOYMENT.md`) | **Done** | CSP & security headers, branded 404, `robots.ts`, `sitemap.ts`, `DEPLOYMENT.md` |
| `US-08B` | Story | 5 New Opening Rituals (`royal-scroll`, `kolam-trace`, `veil-lift`, `celestial-eclipse`, `palm-fan`), 18-Theme Catalog (1 Free / 1 Classic / 1 Royal per culture) & Tier Badges | **Blocked (Art Quota)** | All 9 rituals, 18 themes, demo invites & tier badges live (zero 404s); 6 new WebP plates + 5 from `US-08A` await `image-generator` quota reset (~3h38m) |
| `US-09` | Story | 4 Zero-Quota Flagship Opening Rituals (`diya-ignition`, `jaali-shadow-sweep`, `sarovar-ripple`, `toran-pull`) & local `hyperframes` + `ffmpeg` 9:16 Reels Exporter | **Done** | Modular `rituals/*`, flagship defaults, `reels/zari-showcase.html`, `scripts/render-reel.mjs` |
| `US-10` | Story | 6 Editorial Inner Layout Archetypes (`arch-sanctuary`, `silk-folio`, `courtyard-mosaic`, `order-of-service`, `editorial-gazette`, `celestial-nocturne`) & Verified Opt-In Sacred/Poetic Verse Library | **Done** | Zero SaaS boxes, unique inner layouts per culture, Unicode verse picker in `/create` |
| `US-16` | Story (Phase 4) | Global Heritage Collection (6 themes: *Bosphorus Iznik & Tulip*, *Al-Andalus Majlis*, *Zagros Golden Kilim*, *Tuscan Villa & Amalfi*, *Château Toile & Lace*, *Kyoto Gold Kintsugi*) | Todo | Planned Phase 4 global expansion |

## Change Requests (`CR-XX`)

| ID | Related | Description | Status | Date |
| :--- | :--- | :--- | :--- | :--- |
| `CR-02` | `US-00` | Generate production-ready Zari SVG/PNG logo kit (`zari-logo.svg`, `zari-crest.svg`, `zari-logo.png`, `zari-favicon.png`), seamless looping `zari-loader.gif` (`480×480`, 24 fps, `<400KB`), and 4-swatch `preview.html` | **Done** | 2026-12-31 |
| `CR-03` | `CR-02` | Add matte black (`#0B0B0C`) gold crest variants (`zari-logo-black.svg`, `zari-logo-black.png`, `zari-loader-black.gif` `<400KB`) and Black swatch in `preview.html` | **Done** | 2026-12-31 |
| `CR-04` | `US-02` | Upgrade `zari-invite-craft` skill & rebuild all 4 opening rituals into 3-beat tactile 3D layered SVG choreography, add hero scroll parallax + upgraded Day-to-Night slider | **Done** | 2026-12-31 |
| `CR-05` | `CR-04` | Generate 8 bespoke illustrated orthographic raster plates under `public/themes/` (WebP `<180KB`, `wax-seal.png` `<60KB`) & wire 50/50 3D hinged doors/curtains/envelope/lotus + cotton paper overlay | **Done** | 2026-12-31 |
| `CR-06` | `US-02` | Center Tap-to-Open trigger & slow all 4 opening rituals to ~3s ceremonial cadence; add `planFeatures.ts` tier gating, `?to=` personalized greeting, one-tap blessings (`/api/reactions`), dress code swatches, song request, story timeline, travel concierge, voice welcome & `/demo/[themeId]` tier preview pill | **Done** | 2026-12-31 |
| `CR-08` | `US-08B` | Audit local CLIs (`ffmpeg 9.1`, `hyperframes`, Node 26, Python 3.13) & installed creative skills; author `/docs/ANIMATION_RD_PLAN.md` with 18 distinct cultural design & animation concepts + `US-09`–`US-11` roadmap | **Done** | 2026-12-31 |
| `CR-09` | `US-09` | Upgrade `reels/zari-showcase.html` from static text slides into a live obsidian iPhone-mockup Reel showing tap-ripples opening real painted `doors.webp` art + couple names/countdown/RSVP; eliminate 0–2s static dead air; embed actual `public/brand/zari-logo-black.svg` crest; replace unlaunched `zari.bloomlite.com` CTA with `@ZARI_INVITES · DM "DEMO"` | **On Hold** — Deferred until Inner Card Redesign completes | 2026-12-31 |
| `CR-10` | `US-03` | Config-driven portal UI (`src/lib/config/uiConfig.ts` + `config/app_settings.ui`), Always-Obsidian logo plaque (`ZariBrandMark.tsx`), shimmering Obsidian CTAs (`ShimmerButton.tsx`), `PortalHeader.tsx`, animated `layoutId` filter tabs & `/admin` Portal UI Controls | **Done** | 2026-12-31 |
| `CR-11` | `BUG-03` | Cached on-demand auto-translation (`/api/translate`, Firestore `translations.{lang}` + session memory cache, `useLocalizedInvite` hook) and pre-mapped 5-language sample translations on flagship `rajputana-jharokha` demo | **Done** | 2026-12-31 |
| `CR-12` | `US-10` | Composable asset library (`public/assets/library/` + `catalog.ts`), per-theme opt-in `experience` manifest, 4 2.5D storybook modules (`LivingAtmosphere`, `ThumbGatefoldCard`, `DepthParallaxHero`, `GuestPocketDock` + `SkipOpeningPill`), `latkan-ribbon-untie` ritual & `docs/TEMPLATE_BLUEPRINT_35.md` | **Done** | 2026-12-31 |
| `CR-13` | `CR-12` | Local dev-only Gemini + `ffmpeg` `<150KB` WebP asset generator CLI (`scripts/generate-asset.mjs`, `npm run asset:gen`) with strict path confinement, zero shell injection & cultural prompt guardrails | **Done** | 2026-12-31 |
| `CR-14` | `CR-13` | Config-driven Admin Asset Prompt Studio (`/admin/assets`) with tradition/slot/finish/palette matrix, mandatory guardrails, 1-click AI app deep links & `CR-13` CLI copy | **Done** | 2026-12-31 |
| `CR-15` | `CR-14` | Added `'ribbons'` category to `catalog.ts` & `generate-asset.mjs`, registered `silk-latkan-gold.webp`, and batch-generated 14 culturally distinct `<150KB` WebP assets (24 total catalog entries) | **Done** | 2026-12-31 |
| `US-11` | `US-10` | Complete 35-template multicultural catalog (5 Hindu, 5 Islamic, 5 Christian, 5 Sikh, 5 Jain/Buddhist, 10 Modern/Secular) with bespoke `experience` manifests, `ComposableLayers`, opt-in sacred header defaults & `/templates` route | **Done** | 2026-12-31 |
| `US-13` | `US-03` | Signed-in header `AccountMenu`, dedicated `/account` hub (Profile, Drafts & Designs, Settings, Sign Out), `users/{uid}` Firestore rules & 6-locale parity | **Done** | 2026-12-31 |
| `US-12` | `US-11` | 7 curated zero-Firestore live showcase demos (`/demo/[slug]` via `[themeId]`), `1200×630` WhatsApp OG cards, floating conversion pill, `robots.ts` & `sitemap.ts` | **Done** | 2026-12-31 |
| `BUG-04` | `US-12` | Dark-only Obsidian brand lock, opaque `#0B0B0C` PWA icons + `sw.js` `zari-v2`, `z-[9999]` splash, religion-free aesthetic filters + compact 2-col gallery w/ composed previews, global `<ZariSelect />`, locked demo tiers & non-overlapping demo bar | **Done** | 2026-12-31 |
| `BUG-05` | `BUG-04` | Video QA fixes: scaled icons +12%, aligned splash, 111-key 6-locale parity, aligned language dropdown, shared `TemplateCardPreview`, ritual non-overlap, fold-card backface fix, swatch contrast ring, curated `DressCodeSwatchPicker`, `/create` Step 1–4 & preview polish | **Done** | 2026-12-31 |
| `BUG-06` | `BUG-05` | Lock UI chrome LTR for Urdu (`ur`), rebalance all 35 template tiers (`10 Free / 14 Classic / 11 Royal`), frosted Obsidian demo top buttons, remove duplicate demo language switcher, AAA active language contrast, remove duplicate fallback card title, `.ICS` → `Add to Calendar`, translate `Chapter` across 6 locales & `Intl.Segmenter` grapheme monograms | **Done** | 2026-12-31 |
| `CR-17` | `US-07` | Migrate Next.js hosting from Firebase App Hosting (`apphosting.yaml` removed) to **Vercel (`bom1`)** keeping Firebase backend (`asia-south1`), hardened lazy Admin SDK credentials, `src/lib/siteUrl.ts`, updated `.env.example` & `DEPLOYMENT.md` | **Done** | 2026-12-31 |
| `CR-18` | `CR-17` | Installable mobile PWA (`manifest.ts`, `public/icons/*`, `public/sw.js`, `PwaRegister`, `InstallAppBanner`), once-per-session `AppLaunchSplash`, and global `ZariLoader` (`loading.tsx`) | **Done** | 2026-12-31 |
| `CR-20` | `US-03` | `/create` upgrade: compact aesthetic 2-col template picker (max 8 + Show All, read-only tier badges), separate Bride/Groom inputs, 5MB JPG/PNG/WebP/PDF card AI reader (`/api/parse-card` + `CardReaderBox`), collapsible verse & sticky bottom nav | **Done** | 2026-12-31 |

## Bugs (`BUG-XX`)

| ID | Severity | Description | Status | Date |
| :--- | :--- | :--- | :--- | :--- |
| `BUG-01` | High | Light Mode contrast & logo legibility on archival ivory (`#FAF6F0` / pale gold) — upgraded to `#FFFDF8` porcelain ivory, `#1A1512` espresso ink, `#855E14` bronze accent, `#0B0B0C` CTAs & dedicated `zari-logo-light.svg` | **Done** | 2026-12-31 |
| `BUG-02` | Medium | Hardcoded guest/portal UI labels & missing i18n guardrail — synced 75 keys across all 6 locales (`en/hi/ur/kn/ta/te`), hardened `src/lib/i18n.ts` with typed `TranslationKey` + English fallback, wired `GuestInteractions`/`HomeShell`/layouts & added `npm run check:i18n` | **Done** | 2026-12-31 |
| `BUG-03` | High | Isolated per-page locale state & broken Indic/Urdu tracking — added global `LanguageProvider` (`lang`/`dir`/`data-script`), synced `LanguageSwitcher`, and added script-safe CSS (`letter-spacing: 0`, `text-transform: none`, Nastaliq `line-height: 1.9`) | **Done** | 2026-12-31 |

## Delivery Log

| Date | Item | Summary |
| :--- | :--- | :--- |
| 2026-12-31 | `US-00` | Initialized `/docs/` (`README`, `ARCHITECTURE`, `DESIGN_SYSTEM`, `PRICING_AND_PAYMENTS`, `AGILE_TRACKER`), 5 repo-local skills under `.agent/skills/`, and `public/brand/README.txt`. |
| 2026-12-31 | `CR-02` | Generated transparent gold crest brand kit (`zari-logo.svg`, `zari-crest.svg`, `zari-logo.png`, `zari-favicon.png`, `zari-loader.gif` at 389KB, `preview.html`) and updated brand docs. |
| 2026-12-31 | `CR-03` | Added matte obsidian black (`#0B0B0C`) logo variants (`zari-logo-black.svg`, `zari-logo-black.png`, `zari-loader-black.gif`) and updated `preview.html`, `DESIGN_SYSTEM.md`, and `README.md`. |
| 2026-12-31 | `US-01` | Scaffolded Next.js 16 App Router (TS, Tailwind v4), vetted deps (0 vulnerabilities), Firebase client/admin SDKs, `firestore.rules`, `storage.rules`, `apphosting.yaml`, Zod v4 schemas, `DEFAULT_APP_SETTINGS`, `.env.example`, and Matte Black + Gold landing shell. |
| 2026-12-31 | `US-02` | Built Dark/Light portal `ThemeProvider`, 6-language i18n (`en`, `hi`, `ur` RTL, `kn`, `ta`, `te`), 6 multicultural themes, 4 GPU-only opening rituals, `ScrollStory` (countdown, tabs, Maps, `.ics`, day/night, scratch, blessings, RSVP), `/demo`, `/demo/[themeId]`, `/i/[slug]`, and `/api/rsvp`. |
| 2026-12-31 | `BUG-01`, `CR-04` | Fixed Light Mode WCAG contrast (`#FFFDF8`/`#1A1512`/`#855E14` + `zari-logo-light.svg`), upgraded `zari-invite-craft` skill, rebuilt 4 layered SVG 3D tactile opening rituals, added hero `useScroll` parallax & enhanced Day-to-Night slider. |
| 2026-12-31 | `CR-05` | Generated 8 bespoke illustrated art plates (`public/themes/` WebP + transparent `wax-seal.png`), wired 50/50 3D hinged doors, curtains, envelope liner, lotus backdrop, and cotton-paper overlay with SVG fallback. |
| 2026-12-31 | `CR-06` | Dead-centered Tap-to-Open seal, slowed 4 rituals to ~2.95s ceremonial cadence, added `planFeatures.ts`, `/api/reactions`, `GuestInteractions.tsx`, enriched `demoData.ts` & live `/demo/[themeId]` tier switcher pill. |
| 2026-12-31 | `US-03` | Added cultural/religious accuracy guardrails, filterable landing gallery (`/`), `/plans` multi-currency preview page, 4-step `/create` wizard (Places, WebP compression, Storage), `/concierge`, `/share/[slug]`, and `/dashboard/[slug]` RSVP CSV dashboard. |
| 2026-12-31 | `US-04` | Built dynamic `next/og` 1200×630 WhatsApp preview (`opengraph-image.tsx`), updated `generateMetadata`, added 6-language × 4-tone deterministic caption studio + guarded `@google/genai` route (`/api/captions/generate`), pure-SVG downloadable QR code (`QrCodeCard.tsx`), and full `/share/[slug]` hub. |
| 2026-12-31 | `US-05` | Built percent-encoded UPI helper (`src/lib/payments/upi.ts`), `/upgrade/[slug]` checkout with dynamic local SVG QR & receipt upload, `verifyAdmin.ts`, 4 `/api/admin/*` endpoints with atomic Approve & Unlock transaction, 4-tab `/admin` console, and `scripts/set-admin.mjs`. |
| 2026-12-31 | `US-06` | Added optional Gemini routes (`/api/ai/extract-invite` with `gemini-2.5-flash` JSON schema + anti-injection/anti-scripture guards; `/api/ai/stylize-venue` auth-gated with `gemini-2.5-flash-image` + graceful fallback) and `AiAssistPanel.tsx` wired into `/create`. |
| 2026-12-31 | `US-07` | Hardened `next.config.ts` with CSP & security headers, audited all API routes/rules/secrets, added Zari-branded `not-found.tsx`, `robots.ts`, `sitemap.ts`, and wrote `docs/DEPLOYMENT.md` launch runbook. |
| 2026-12-31 | `US-08A` | Registered 6 new themes (`kanjeevaram-temple-silk`, `marigold-courtyard`, `royal-dakhni-velvet`, `pearl-crescent-envelope`, `goan-heritage-villa`, `ivory-lace-pearl`) with demo invites & `marigold-courtyard/liner.webp` (`101.9 KB`); 5 raster plates paused on HTTP 429 image-gen quota (zero-404 SVG fallback active). |
| 2026-12-31 | `US-08B` | Added 5 out-of-the-box rituals (`royal-scroll`, `kolam-trace`, `veil-lift`, `celestial-eclipse`, `palm-fan`), completed 18-theme catalog (3 per culture, 1 Free / 1 Classic / 1 Royal), wired tier badges across `/`, `/demo`, `/create` & `themeVisibility`; 6 new WebP plates await image-gen quota reset. |
| 2026-12-31 | `CR-08` | Audited local toolchain (`ffmpeg 9.1`, `hyperframes` CLI, Node `v26.15.0`, Python `3.13.17` + `numpy`) and skills; authored `docs/ANIMATION_RD_PLAN.md` with 18 cultural concepts, vetting notes & `US-09`–`US-11` sprints. |
| 2026-12-31 | `US-09` | Implemented 4 modular zero-quota rituals (`DiyaIgnition`, `JaaliShadowSweep`, `SarovarRipple`, `ToranPull`), wired flagship defaults in `registry.ts` & `/create`, and built local `hyperframes` + `ffmpeg` 9:16 Reel exporter (`scripts/render-reel.mjs`). |
| 2026-12-31 | `US-10` | Rebuilt `ScrollStory.tsx` into 6 bespoke editorial inner layout archetypes under `src/components/invite/layouts/`, added verified Unicode verse library (`src/lib/verses/registry.ts`), wired Verse Picker in `/create` Step 2, and logged Phase 4 `US-16` Global Heritage themes. |
| 2026-12-31 | `BUG-02` | Synced 75 identical keys across `en/hi/ur/kn/ta/te`, added typed `t()` with English fallback, wired hardcoded guest/portal labels across `GuestInteractions`, `HomeShell` & all 6 layouts, and added `scripts/check-i18n.mjs` (`npm run check:i18n`). |
| 2026-12-31 | `CR-10` | Added config-driven `uiConfig.ts` (`config/app_settings.ui`), Always-Obsidian `ZariBrandMark`, GPU metallic gold `ShimmerButton`, shared `PortalHeader`, `layoutId` culture tabs, and live Portal UI Controls in `/admin`. |
| 2026-12-31 | `BUG-03`, `CR-11` | Added global `LanguageProvider` (`lang`/`dir`/`data-script`), script-safe Indic/Urdu CSS, cached `POST /api/translate` (`gemini-2.5-flash`), `useLocalizedInvite` hook & flagship 5-language demo translations. |
| 2026-12-31 | `CR-12` | Established composable asset library (`public/assets/library/` + `catalog.ts`), added per-theme opt-in `experience` manifest across all 18 themes, built 4 2.5D storybook modules + `LatkanRibbonUntie` ritual, authored `TEMPLATE_BLUEPRINT_35.md` & updated permanent rules. |
| 2026-12-31 | `CR-13` | Added local dev-only `scripts/generate-asset.mjs` (`npm run asset:gen`) using `@google/genai` + `ffmpeg` `execFileSync` to output `<150KB` WebP assets into `public/assets/library/` with path confinement and cultural/non-figurative prompt guardrails. |
| 2026-12-31 | `CR-14` | Built config-driven `/admin/assets` Asset Prompt Studio (`src/lib/admin/asset-prompt-config.ts`) behind existing `admin: true` auth with 5 allowlisted AI app deep links, guardrail badges, and `CR-13` CLI copy. |
| 2026-12-31 | `CR-15` | Promoted `'ribbons'` category, registered `silk-latkan-gold.webp`, batch-generated 14 bespoke `<150KB` WebP assets via `npm run asset:gen` across all 7 categories (24 total catalog entries), and wired obsidian linen texture into `midnight-starlight`. |
| 2026-12-31 | `US-11` | Added 17 bespoke templates in `src/lib/themes/extraThemes.ts` (35 total: 5×5 cultural + 10 Modern/Secular), wired `ComposableLayers`, opt-in `defaultSacredHeader` across all 35 templates, demo bundles, tier filter pills & `/templates`. |
| 2026-12-31 | `CR-17` | Migrated hosting layer to Vercel (`vercel.json` pinned to `bom1`, 30s API `maxDuration`), hardened `src/lib/firebase/admin.ts` with Base64/JSON/split/ADC fallback order, added `src/lib/siteUrl.ts`, expanded `next.config.ts` for `*.firebasestorage.app`, removed `apphosting.yaml`, and rewrote `docs/DEPLOYMENT.md`. |
| 2026-12-31 | `CR-18` | Generated 4 PWA icons via `ffmpeg`, added `src/app/manifest.ts`, safe network-first `public/sw.js`, `InstallAppBanner` (Chrome + iOS hint, 14-day dismiss), `AppLaunchSplash`, and global `ZariLoader` / `loading.tsx`. |
| 2026-12-31 | `US-13` | Added header `AccountMenu`, `/account` hub (Account, Drafts & Designs, Settings), owner-scoped `users/{uid}` & draft-only delete rules via `firestore-rules-author`, and 6-locale keys. |
| 2026-12-31 | `US-12` | Added 7 static showcase demos (`src/lib/demos/showcase-demos.ts`), `DemoConversionPill`, `demo/[themeId]/opengraph-image.tsx`, landing **"Try a Live Demo"** strip, and updated `robots.ts` / `sitemap.ts` + 6 locales. |
| 2026-12-31 | `BUG-04` | Locked portal to Matte Obsidian dark-only (`ThemeProvider`), rebuilt opaque `#0B0B0C` PWA icons + `zari-v2` SW, fixed `AppLaunchSplash` (`z-[9999]`), switched gallery to religion-free aesthetic tabs + compact 2-col grid (10 initial + View More) w/ composed card previews, removed tier preview switcher, unified demo bottom bar, fixed `ThumbGatefoldCard`, and replaced all native `<select>` elements with `<ZariSelect />`. |
| 2026-12-31 | `CR-20` | Added auth-gated `/api/parse-card` (5MB JPG/PNG/WebP/PDF Gemini 2.5 Flash reader), `CardReaderBox` review/apply UI, separate Bride/Groom (or Host/Honoree) inputs with order toggle, compact Step 1 aesthetic template picker (8 initial + Show All), timezone `<ZariSelect />`, collapsible verse picker & sticky bottom nav. |
| 2026-12-31 | `BUG-05` | Fixed all 14 Android screen-recording QA glitches: +12% larger crest icons, seamless splash, 111/111 6-locale parity, left-aligned language menu w/ right code badges, shared `TemplateCardPreview`, `diya/toran/latkan` trigger separation, solid `ThumbGatefoldCard` backface & placement, swatch contrast ring, curated `DressCodeSwatchPicker`, and `/create` Step 1–4 polish. |
| 2026-12-31 | `BUG-06` | Locked global HTML/chrome `dir="ltr"` for Urdu (RTL strictly on text blocks), rebalanced 13 of 35 templates to `10 Free / 14 Classic / 11 Royal`, added frosted Obsidian pills for Replay/Sound, removed duplicate demo language switcher, boosted active language dropdown contrast, removed duplicate fallback card title, replaced `.ICS` with localized `Add to Calendar`, added `chapter` across 6 locales (`112/112`), and upgraded monograms to `Intl.Segmenter` graphemes. |
