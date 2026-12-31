# Zari — Engineering Hub & Single Source of Truth

> **Status:** `v1.0` Launch-Ready (`US-00` through `US-11` Complete)  
> **Hosting Stack:** **Vercel (`bom1` — Mumbai)** + **Firebase Backend (`zari-196fa` / `asia-south1`)** (Firestore, Auth, Storage)  
> **Parent Company:** Bloomlite Technologies  
> **Domain:** `zari.bloomlite.com`  
> **Social:** `@zari_invites` (Instagram)  
> **Master Logo:** [`public/brand/zari-logo.svg`](../public/brand/zari-logo.svg) / [`zari-logo.png`](../public/brand/zari-logo.png) (Transparent Gold Crest)  
> **Compact Crest / Favicon:** [`public/brand/zari-crest.svg`](../public/brand/zari-crest.svg) / [`zari-favicon.png`](../public/brand/zari-favicon.png)  
> **Animated Loader:** [`public/brand/zari-loader.gif`](../public/brand/zari-loader.gif) · Preview: [`public/brand/preview.html`](../public/brand/preview.html)

## Vision

**Zari** is an all-religions Indian multicultural interactive web invitations portal architected for global expansion — delivering mobile-first, heirloom-quality digital invites with multi-currency pricing (`INR`, `USD`, `AED`, `GBP`), IANA timezone-aware schedules and `.ics` exports, and RTL/LTR multi-script typography.

## Agent Boot Sequence

1. Read this file first before modifying code or planning work.
2. Check [`AGILE_TRACKER.md`](./AGILE_TRACKER.md) for the active `US-XX` / `CR-XX` / `BUG-XX` item and acceptance criteria.
3. Load only the relevant domain doc(s) and `.agent/skills/*/SKILL.md` below.
4. Keep changes scoped, single-pass, and verified without unnecessary E2E runs.

## Documentation Index

| Document | Purpose |
| :--- | :--- |
| [`ARCHITECTURE.md`](./ARCHITECTURE.md) | Tech stack, route map, Firestore schemas, security & Blaze cost guardrails |
| [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md) | Palette, multi-script typography, 38 themes, 17 opening rituals, opt-in 2.5D storybook modules & cultural rules |
| [`TEMPLATE_BLUEPRINT_35.md`](./TEMPLATE_BLUEPRINT_35.md) | Master 38-template catalog blueprint (incl. `CR-27` & `CR-30` flagship Royal editions) with distinct `experience` recipes |
| [`ANIMATION_RD_PLAN.md`](./ANIMATION_RD_PLAN.md) | Audited creative toolchain matrix, 18 next-gen cultural concepts & `US-09`–`US-11` R&D sprints |
| [`PRICING_AND_PAYMENTS.md`](./PRICING_AND_PAYMENTS.md) | 4-tier matrix (`config/app_settings`), UPI deep link + QR flow, UTR admin approval |
| [`DEPLOYMENT.md`](./DEPLOYMENT.md) | Vercel (`bom1`) + Firebase Backend (`asia-south1`) runbook, Base64 Admin key, DNS & rules deploy |
| [`AGILE_TRACKER.md`](./AGILE_TRACKER.md) | Classification rules (`US-XX`, `CR-XX`, `BUG-XX`), active sprint backlog & status log |

## In-Repo Antigravity Skills (`.agent/skills/`)

| Skill | When to Load |
| :--- | :--- |
| [`zari-invite-craft`](../.agent/skills/zari-invite-craft/SKILL.md) | Building themes, opening rituals, invite canvas (`max-w-[430px]`), animations, RTL/LTR scripts |
| [`zari-firebase-security`](../.agent/skills/zari-firebase-security/SKILL.md) | Firestore/Storage rules, secrets, `zod` validation, image compression, vetted deps & Gemini AI guardrails |
| [`zari-og-and-social`](../.agent/skills/zari-og-and-social/SKILL.md) | `next/og` WhatsApp/Instagram previews, `wa.me` sharing, caption templates |
| [`zari-payments-and-admin`](../.agent/skills/zari-payments-and-admin/SKILL.md) | UPI links/QR, UTR queue, server-side tier enforcement, `/admin` custom-claim auth & multi-currency |
| [`zari-agile-workflow`](../.agent/skills/zari-agile-workflow/SKILL.md) | Story execution, verification gates, tracker/doc updates & commit conventions |

## Core Brand Assets

- [`public/brand/zari-logo.svg`](../public/brand/zari-logo.svg) — Vector master Transparent Gold Crest + `ZARI` wordmark (`1024×1024` viewBox, metallic `#F2D88F → #C8A24A → #8F6B24`).
- [`public/brand/zari-crest.svg`](../public/brand/zari-crest.svg) — Compact crest + `Z` monogram vector (`1024×1024` viewBox, favicon / wax seal / mobile navbar).
- [`public/brand/zari-logo.png`](../public/brand/zari-logo.png) — Transparent RGBA PNG raster (`1024×1024`) for OG overlays, navbar, and Free-tier watermark.
- [`public/brand/zari-favicon.png`](../public/brand/zari-favicon.png) — Transparent RGBA PNG favicon/app icon (`512×512`).
- [`public/brand/zari-loader.gif`](../public/brand/zari-loader.gif) — Seamless looping transparent loader (`480×480`, 24 fps, 2.0s, `<400KB`; skip when `prefers-reduced-motion`).
- [`public/brand/zari-logo-black.svg`](../public/brand/zari-logo-black.svg) / [`zari-logo-black.png`](../public/brand/zari-logo-black.png) — Matte black (`#0B0B0C`) + gold foil variants (`1024×1024`) for `@zari_invites` avatar, Reels cover & WhatsApp Business DP.
- [`public/brand/zari-loader-black.gif`](../public/brand/zari-loader-black.gif) — Seamless looping matte black animated loader (`480×480`, 24 fps, 2.0s, `<400KB`).
- [`public/brand/preview.html`](../public/brand/preview.html) — Standalone 5-swatch contrast & transparency inspection page.
- See [`public/brand/README.txt`](../public/brand/README.txt) for drop-in guidance.

## Repository Layout

```text
Zari/
├── .agent/skills/                # 5 repo-local Antigravity skills
├── docs/                         # Living architecture, design, pricing & Agile docs
├── public/
│   ├── brand/                    # Zari logo suite, favicons, loaders & preview.html
│   └── assets/library/           # Composable visual asset library (papers, seals, florals, frames, scenes, tiles-borders)
├── src/
│   ├── app/
│   │   ├── page.tsx              # Matte Black / Ivory filterable landing gallery
│   │   ├── plans/page.tsx        # Multi-currency pricing & live tier previews
│   │   ├── create/page.tsx       # 4-step self-serve creator wizard
│   │   ├── concierge/page.tsx    # Done-for-you bundle intake form
│   │   ├── share/[slug]/page.tsx # Full Share Hub (WhatsApp OG preview, ?to= links, captions, QR)
│   │   ├── upgrade/[slug]/page.tsx # Business UPI deep-link, dynamic QR & UTR checkout
│   │   ├── admin/page.tsx        # Custom-claim Admin Console (orders, settings, concierge, moderation)
│   │   ├── dashboard/[slug]/page.tsx # Owner RSVP, blessings & CSV dashboard
│   │   ├── demo/                 # 37-theme interactive showcase (/demo, /demo/[themeId])
│   │   ├── templates/page.tsx    # Filterable 38-template catalog page (tradition & tier filters)
│   │   ├── i/[slug]/
│   │   │   ├── page.tsx          # SSR published invitation renderer + OG metadata
│   │   │   └── opengraph-image.tsx # Dynamic 1200×630 next/og (Satori) preview card
│   │   └── api/                  # /api/rsvp, /api/reactions, /api/captions/generate, /api/ai/* & /api/admin/*
│   ├── components/
│   │   ├── invite/               # OpeningStage, ScrollStory, MonogramCrest, SacredHeaderMark, ScratchRevealCard, DayNightSlider
│   │   ├── providers/ThemeProvider.tsx  # Portal dark/light shell toggle
│   │   └── ui/LanguageSwitcher.tsx      # 6-language pill switcher
│   ├── locales/                  # en, hi, ur (RTL), kn, ta, te JSON dictionaries
│   ├── lib/
│   │   ├── verses/registry.ts    # Verified opt-in Unicode sacred & poetic verse library
│   │   ├── auth/verifyAdmin.ts   # Server-side Bearer token + admin custom-claim guard
│   │   ├── payments/upi.ts       # Percent-encoded UPI deep links & multi-currency helpers
│   │   ├── captions/templates.ts # Deterministic 6-language × 4-tone WhatsApp caption engine
│   │   ├── invite/loadPublished.ts # Shared SSR invitation loader & event summary helper
│   │   ├── config/
│   │   │   ├── defaultSettings.ts  # Multi-currency defaults + getAppSettings()
│   │   │   └── uiConfig.ts         # Config-driven portal UI schema & resolveUiConfig()
│   │   ├── firebase/             # client.ts (browser singleton) & admin.ts (server-only)
│   │   ├── themes/               # registry.ts + extraThemes.ts (38 unique templates) & demoData.ts
│   │   └── i18n.ts               # Locale & RTL direction helper
│   └── types/invitation.ts       # Strict Zod schemas & TypeScript contracts
├── scripts/
│   ├── set-admin.mjs             # One-time Firebase custom-claim admin bootstrap script
│   ├── generate-asset.mjs        # Dev-only Gemini + ffmpeg <150KB WebP asset CLI (CR-13)
│   └── render-reel.mjs           # Dev-only hyperframes + ffmpeg 9:16 Reels MP4 exporter
├── reels/zari-showcase.html      # 1080×1920 HyperFrames promo storyboard (@zari_invites)
├── firestore.rules               # Strict Firestore RLS (US-01)
├── storage.rules                 # Strict Storage RLS (US-01)
├── vercel.json                   # Vercel Next.js config (bom1 Mumbai region, 30s API maxDuration)
├── next.config.ts                # Security headers & Storage remotePatterns
└── .env.example                  # Required client & server-only env template
```

## Local Asset Generator (`CR-13`)

Generate culturally guarded `<150KB` WebP artwork into `public/assets/library/<category>/<name>.webp` using your local `GEMINI_API_KEY` (env or `.env.local`) and `ffmpeg` — zero extra npm packages:

```bash
# Dry run (validates args, path confinement, ffmpeg & guarded prompt)
npm run asset:gen -- --category florals --name marigold-test --prompt "watercolor marigold garland on warm ivory" --tradition hindu --dry-run

# Generate & compress real asset, then paste printed snippet into src/lib/assets/catalog.ts
npm run asset:gen -- --category scenes --name mussoorie-hills --prompt "misty Himalayan hills sunrise watercolor illustration" --tradition hindu --aspect 9:16 --max-width 900
```

## Live Showcase Demos & Launch SEO (`US-12`)

- **7 Zero-Firestore Showcase Demos (`/demo/[slug]`):** Static edge-rendered invitations spanning all traditions (`arjun-meera-udaipur`, `zoya-farhan-hyderabad`, `clara-daniel-goa`, `harpreet-simran-amritsar`, `aanya-rohan-mount-abu`, `tara-kabir-obsidian-soiree`, `maya-dev-botanical-garden`), plus all 35 theme IDs (`42` SSG pages).
- **WhatsApp OG Cards:** `src/app/demo/[themeId]/opengraph-image.tsx` renders `1200×630` Satori previews styled per demo palette.
- **SEO:** `src/app/robots.ts` and `src/app/sitemap.ts` use `getSiteUrl()` (`CR-17`) and expose `/`, `/templates`, `/plans`, `/concierge`, and all 7 showcase demos while disallowing `/admin`, `/account`, `/dashboard`, and `/api/`.

## User Account Hub & Drafts (`US-13`)

- **Header Dropdown (`AccountMenu.tsx`):** Shows **Sign In** when signed out; avatar/initials menu with **Account & Profile**, **My Drafts & Designs**, **Settings**, claim-gated **Admin Console**, and **Sign Out** when signed in (never shown on guest invite routes).
- **Account Hub (`/account`):** 3-tab mobile-first hub (`account`, `designs`, `settings`) synced with `?tab=`, owner-scoped Firestore queries (`invitations` by `ownerUid`, `users/{uid}` preferences), and inline 2-step draft deletion (`status == 'draft'`).

## Installable Mobile PWA, Launch Splash & Global Loader (`CR-18`)

- **Web App Manifest & Icons:** `src/app/manifest.ts` (`standalone`, `#0B0B0C`) + `public/icons/{icon-192,icon-512,icon-maskable-512,apple-touch-icon}.png`.
- **Safe Service Worker:** `public/sw.js` (registered via `PwaRegister.tsx`) uses network-first navigation with an offline fallback while bypassing `/api/*`, `/admin/*`, `/__/auth/*`, Firestore & Auth hosts.
- **Non-Intrusive Install Banner & Splash:** `InstallAppBanner.tsx` (Chrome `beforeinstallprompt` + iOS Safari hint, 14-day dismiss) and `AppLaunchSplash.tsx` (~1.2s once/session) never interrupt guest invitation routes (`/i/`, `/invite/`, `/demo/`).
- **Global Loader:** Reusable `<ZariLoader />` wired into `src/app/loading.tsx`.

## Admin Asset Prompt Studio (`CR-14`)

Authenticated admins (`admin: true` claim) can open **`/admin/assets`** (linked as **Asset Studio ↗** in `/admin`) to compose culturally guarded prompts (non-removable Zero AI Text + Islamic non-figurative locks), launch external AI image apps via allowlisted `https://` deep links (**Gemini, ChatGPT, Canva, Adobe Firefly, Ideogram**), or copy a ready-to-run `CR-13` `npm run asset:gen` command.

## Concierge Fulfillment (`CR-28`)

Turnkey studio workflow for the **Concierge Bundle (₹999)**:
- **Personal Voice Welcome Note (`VoiceWelcomePlayer.tsx`):** Non-auto-playing Matte Obsidian / Antique Gold pill with animated mini waveform bars & duration readout on `concierge` invites; audio uploaded to `invitations/{slug}/voice-note.<ext>` (MP3/M4A/WebM/WAV, max `3MB`, owner/admin write, published-only public read in `storage.rules`).
- **Custom Monogram Override:** `customMonogram` (2–4 chars, e.g. `R&K`) or transparent SVG/PNG `customMonogramUrl` rendered inside `MonogramCrest` and `OpeningStage` seal center (previewable in `/create`, saved via `/admin` Concierge fulfillment).
- **VIP Batch WhatsApp Links (`/dashboard/[slug]`):** `VipBatchLinksCard` (Classic/Royal/Concierge) generates up to 50 personalized `?to=` links with localized 1-click `wa.me` share and **Copy All Links**.
- **Studio Status Tracker (`/admin`):** `ConciergeFulfillmentCard` tracks `brief_received → in_styling → review_sent → approved_live`, `Revisions Used (0 / 2)`, and syncs attached audio/monogram assets straight to the host's invitation slug via `PATCH /api/admin/concierge`.

## Admin Claim Bootstrap (`US-05`)

Grant `{ admin: true }` once per admin account (reads `FIREBASE_SERVICE_ACCOUNT_JSON` from `.env.local`):

```bash
node scripts/set-admin.mjs your-email@gmail.com
```

Sign out and back into `/admin` afterward so Firebase refreshes the ID token custom claims.

## Non-Negotiable Principles

- **Zero Client Trust:** Never accept `planTier`, `watermarkEnabled`, payment status, or `aiCreditsUsed` from client payloads.
- **Cost-Disciplined Blaze:** `minInstances: 0`, `maxInstances: 3`, client-side WebP compression `<=250KB`, Firestore caching for AI outputs.
- **Cultural Respect:** Every sacred header is toggleable (including `None / Minimal`); every layout supports photo-optional monogram mode.
- **Global-Ready Core:** Store timestamps in UTC ISO + explicit IANA `timezone`; format prices from `config/app_settings` by `currency`.
