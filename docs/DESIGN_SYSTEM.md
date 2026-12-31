# Zari — Design System ("Tactile Digital Luxury")

## 1. Brand Identity & Aesthetic

Zari blends the warmth of handmade archival cotton paper, metallic zari embroidery, and editorial print typography with smooth, mobile-first web choreography.

- **Canvas Frame:** Centered mobile-first invite card (`max-w-[430px]`) on a subtly tinted desktop backdrop featuring gentle ambient texture and optional watermark crest (`public/brand/zari-logo.png`).
- **Tactile Cues:** Fine SVG paper-grain overlay (low opacity, `pointer-events-none`), hairline gold rules (`1px` translucent `#C8A24A`), subtle inner bevels, generous negative space.

### Brand Assets (`public/brand/`)

| Asset | Dimensions | Format | Usage |
| :--- | :--- | :--- | :--- |
| `zari-logo.svg` | `1024×1024` viewBox | Transparent SVG (vector) | Master gold crest + `Z` monogram + `ZARI` wordmark (hero, print, high-DPI UI) |
| `zari-crest.svg` | `1024×1024` viewBox | Transparent SVG (vector) | Crest + `Z` monogram only (compact mobile navbar, wax seals, badges) |
| `zari-logo.png` | `1024×1024` | Transparent RGBA PNG | Raster master for OG overlays, email/social, Free-tier watermark |
| `zari-favicon.png` | `512×512` | Transparent RGBA PNG | Favicon, Apple touch icon & PWA icon source |
| `zari-loader.gif` | `480×480` (24 fps, 2.0s loop) | Transparent GIF (`<400KB`) | Rotating 16-fold filigree + diagonal shimmer + glints (skip on `prefers-reduced-motion`) |
| `zari-logo-black.svg` | `1024×1024` viewBox | Matte Black SVG (`#0B0B0C`) | Obsidian grain/vignette backdrop + bright antique gold foil crest & wordmark |
| `zari-logo-black.png` | `1024×1024` | Matte Black PNG (`#0B0B0C`) | `@zari_invites` dark avatar, Reels cover, WhatsApp Business DP |
| `zari-logo-light.svg` | `1024×1024` viewBox | Deep Bronze SVG (transparent) | Razor-sharp Light Mode logo (`#7A5612` → `#4E3508`) on `#FFFDF8` porcelain ivory |
| `zari-loader-black.gif` | `480×480` (24 fps, 2.0s loop) | Matte Black GIF (`<400KB`) | Dark hero/Reels animated crest loader with rotating filigree, shimmer & soft glints |
| `preview.html` | Responsive | Static HTML | 5-swatch contrast & transparency inspection (`#FAF6F0`, `#0B3B2E`, `#4A102A`, `#0F3D3E`, `#0B0B0C`) |

Gradient stops: `#F2D88F` → `#C8A24A` → `#8F6B24` (vector path glyphs — zero font dependency).

## 2. Core Color Palette

| Token | Name | Hex | Usage |
| :--- | :--- | :--- | :--- |
| `--zari-ivory` | Warm Archival Ivory | `#FAF6F0` | Primary paper background, card surfaces |
| `--zari-gold` | Burnished Zari Gold | `#C8A24A` | Foil borders, monogram crests, ornamental dividers, active accents |
| `--zari-emerald` | Deep Emerald | `#0B3B2E` | Primary dark luxury theme base, CTA accents |
| `--zari-burgundy` | Mulberry Burgundy | `#4A102A` | Ceremonial accent, wax seals, royal highlights |
| `--zari-teal` | Deep Peacock-Teal | `#0F3D3E` | Contrast panels, coastal/modern royal accents |

Ensure WCAG AA text contrast (`>=4.5:1`) for body copy and interactive controls across every theme variant.

## 3. Typography & Multi-Script System

| Role | Font Family | Styling |
| :--- | :--- | :--- |
| Editorial Headings / Couple Names | `Cormorant Garamond` / `Playfair Display` | High-contrast serif, tight leading, optical sizing |
| Metadata / Labels / Buttons | `Montserrat` | Uppercase, tracked (`0.12em–0.2em`), `11px–13px` |
| Body / Story Copy | `Cormorant Garamond` or clean sans pairing | Comfortable line-height (`1.6–1.75`) |

### Multi-Script Support (Google Noto)
Load scripts lazily per invitation `language` to keep bundles lean:

| Script / Language | Google Font | Direction |
| :--- | :--- | :--- |
| Devanagari (Hindi / Marathi) | `Noto Serif Devanagari` / `Noto Sans Devanagari` | `LTR` |
| Nastaliq / Arabic (Urdu / Arabic) | `Noto Nastaliq Urdu` / `Noto Naskh Arabic` | **`RTL`** |
| Kannada | `Noto Serif Kannada` | `LTR` |
| Tamil | `Noto Serif Tamil` | `LTR` |
| Telugu | `Noto Serif Telugu` | `LTR` |
| Gurmukhi (Punjabi) | `Noto Serif Gurmukhi` | `LTR` |
| Gujarati | `Noto Serif Gujarati` | `LTR` |
| Bengali | `Noto Serif Bengali` | `LTR` |

### Option A — India-First 6-Language Pack (`src/locales/` + `LanguageProvider.tsx` — `BUG-03`, `CR-11`)
- Portal & guest chrome labels ship in 6 identical 75-key JSON dictionaries (`en`, `hi`, `ur` **RTL**, `kn`, `ta`, `te`), guarded by `npm run check:i18n`.
- Global `LanguageProvider` syncs `lang`, `dir`, `data-script` (`latin | indic | rtl`), `localStorage`, and `?lang=` across every route with zero reload.
- Script-safe CSS (`globals.css`) zeroes `letter-spacing` & disables `text-transform` on Indic/Urdu scripts (`line-height: 1.65` Indic, `1.9` Urdu Nastaliq) with graceful button wrapping.
- Dynamic event copy auto-translates via cached `POST /api/translate` (`invitations/{slug}.translations.{lang}` + session memory cache; flagship demo includes pre-mapped 5-language sample translations).

### Portal Dark / Light Shell (`ThemeProvider.tsx` + `uiConfig.ts` — `CR-10`)
- Default portal UI (Dark): **Matte Obsidian (`#0B0B0C`) + Antique Gold (`#C8A24A`)**.
- Light Mode toggle (WCAG AA/AAA): **Archival Porcelain Ivory (`#FFFDF8`)**, `#FFFFFF` cards with `#E5D8C0` border, Deep Espresso ink (`#1A1512`, **17.9:1**), Deep Burnished Antique Bronze (`#855E14`, **5.7:1**).
- **Always-Obsidian Logo Plaque (`ZariBrandMark.tsx`):** Both Light & Dark modes frame `zari-logo-black.svg` / `zari-crest.svg` inside a Matte Obsidian (`#0B0B0C`) plaque with a `1px` antique-gold hairline border for constant jewel-box contrast.
- **Shimmering Obsidian Primary CTAs (`ShimmerButton.tsx`):** Matte Obsidian gradient (`#1B1A18 → #0B0B0C`), gold rim (`rgba(200,162,74,0.55)`), ivory text (`#FAF6F0`), GPU-composited metallic sheen sweep (toggled via `config/app_settings.ui.cta.shimmerEnabled` & respects `prefers-reduced-motion`).
- **Config-Driven UI (`src/lib/config/uiConfig.ts`):** Brand, CTA, header nav, hero actions, gallery tabs & card aspect, and highlighted plan tier all resolve from Firestore `config/app_settings.ui` merged over `DEFAULT_PORTAL_UI_CONFIG`.
- Persisted in `localStorage` (`zari-portal-theme`, honoring `prefers-color-scheme` on first visit). Invitation routes (`/i/[slug]`, `/demo/[themeId]`) remain locked to their chosen cultural theme palette.

**RTL Rule:** Set `dir={isRtl ? 'rtl' : 'ltr'}` on the invite root and use Tailwind logical utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `text-end`) exclusively.

## 4. Six Starter Multicultural Themes

| `themeId` | Culture / Mood | Visual Motif & Palette Direction | RTL Ready |
| :--- | :--- | :--- | :--- |
| `rajputana-jharokha` | Hindu / Royal Rajasthani | Scalloped jharokha archways, warm ivory `#FAF6F0`, burgundy `#4A102A`, burnished gold `#C8A24A` | No |
| `mughal-jaali` | Islamic / Nikah & Walima | Geometric jaali latticework, emerald `#0B3B2E`, ivory `#FAF6F0`, gold `#C8A24A` | **Yes** |
| `cathedral-stained-glass` | Christian / Classic Cathedral | Pointed lancet arches, stained-glass jewel accents, deep teal `#0F3D3E`, ivory & gold | No |
| `golden-phulkari` | Sikh / Anand Karaj | Embroidered diamond phulkari borders, deep saffron-gold `#C8A24A`, ivory `#FAF6F0`, emerald accent | No |
| `dilwara-lotus` | Jain / Buddhist | Carved marble lotus petals, serene archival ivory `#FAF6F0`, muted gold `#C8A24A`, soft stone | No |
| `minimal-editorial` | Pan-Indian / Global | Pure typographic print layout, hairline rules, zero religious motifs, customizable ink | **Yes** |

## 5. Four Opening Rituals (3-Beat Tactile 3D Choreography)

Every ritual uses **3-beat choreography**: (1) **Living Idle** (breathing gold halo, drifting dust motes/petals, periodic metallic sheen sweep), (2) **Tactile Tap Feedback** (spring recoil + gold ripple ring + themed confetti), (3) **3D Perspective Reveal** (`perspective: 1400px`, `preserve-3d`, warm golden light bloom, staggered hero entrance). All animations remain GPU-composited (`transform`, `opacity`, `clip-path`) and bypass directly to revealed state when `prefers-reduced-motion: reduce`.

| `openingStyle` | Layered SVG Architectural Concept | Availability |
| :--- | :--- | :--- |
| `wax-envelope` | 4-piece stationery envelope with botanical inner liner, 3D embossed gold wax seal, `rotateX(180deg)` flap & rising invitation card | All tiers (incl. Free) |
| `bifold-doors` | Theme-specific carved shutters (Rajputana sandstone jharokha + marigold toran; Mughal 8-pt jaali + glowing amber backlight + swaying fanoos lanterns; Cathedral stained-glass lancet + sunbeams) swinging `rotateY(±108deg)` | Classic, Royal, Concierge |
| `velvet-curtains` | Multi-pleat draped velvet curtains, Phulkari gold hem border, tassel tie-backs & scalloped valance parting via `scaleX`/`translateX` + golden spotlight | Classic, Royal, Concierge |
| `lotus-bloom` | 3 concentric layers of gold-veined SVG petals unfurling sequentially (`outer → middle → inner`) with spring physics around a golden core | Classic, Royal, Concierge |

## 6. Bespoke Illustrated Art Layers (`public/themes/`)

Front-facing orthographic master plates optimized for 4G mobile (`<=900×1600` WebP `<180KB`; `wax-seal.png` `320×320` `<60KB`):

| Asset | Format | Used By |
| :--- | :--- | :--- |
| `public/themes/shared/wax-seal.png` | `320×320` Transparent PNG | 3D sculpted gold wax seal tap trigger across rituals |
| `public/themes/shared/cotton-paper.webp` | `900×1600` WebP | Envelope body & `ScrollStory` blend overlay (`multiply`/`soft-light`, `0.14`) |
| `public/themes/rajputana-jharokha/doors.webp` | `900×1600` WebP | 50/50 3D hinged carved sandstone palace doors + toran |
| `public/themes/mughal-jaali/doors.webp` | `900×1600` WebP | 50/50 3D hinged emerald backlit jaali shutters + fanoos |
| `public/themes/cathedral-stained-glass/doors.webp` | `900×1600` WebP | 50/50 3D hinged ivory cathedral doors + pastel transom |
| `public/themes/golden-phulkari/curtains.webp` | `900×1600` WebP | 50/50 gathering navy & saffron velvet curtains + Phulkari hem |
| `public/themes/dilwara-lotus/backdrop.webp` | `900×1600` WebP | Hand-painted marble sanctuary arch beneath 3-layer lotus petals |
| `public/themes/minimal-editorial/liner.webp` | `900×1600` WebP | Watercolor botanical silk envelope inner liner |
| `public/themes/marigold-courtyard/liner.webp` | `756×1344` WebP | Watercolor marigold, mango leaves & ivory courtyard border (`101.9 KB`) |

### Complete 18-Theme Tier Matrix (`US-08B` — 1 Free, 1 Classic, 1 Royal per Culture)
| Culture | Free | Classic | Royal |
| :--- | :--- | :--- | :--- |
| Hindu | `marigold-courtyard` (`wax-envelope`) | `rajputana-jharokha` (`bifold-doors`) | `kanjeevaram-temple-silk` (`royal-scroll`) |
| Islamic (RTL) | `pearl-crescent-envelope` (`wax-envelope`) | `mughal-jaali` (`bifold-doors`) | `royal-dakhni-velvet` (`celestial-eclipse`) |
| Christian | `goan-heritage-villa` (`wax-envelope`) | `cathedral-stained-glass` (`bifold-doors`) | `ivory-lace-pearl` (`veil-lift`) |
| Sikh | `kesari-floral-envelope` (`wax-envelope`) | `golden-phulkari` (`velvet-curtains`) | `darbar-marble-arch` (`royal-scroll`) |
| Jain / Buddhist | `serene-stupa-envelope` (`palm-fan`) | `sandalwood-sanctuary` (`bifold-doors`) | `dilwara-lotus` (`kolam-trace`) |
| Milestones / Global | `minimal-editorial` (`wax-envelope`) | `botanical-garden-bloom` (`lotus-bloom`) | `midnight-starlight` (`celestial-eclipse`) |

### Composable Asset Library (`public/assets/library/` + `src/lib/assets/catalog.ts` — `CR-12`)
Organized into `papers/`, `seals/`, `florals/`, `frames/`, `scenes/`, and `tiles-borders/`. Shared assets (`cotton-paper.webp`, `wax-seal.png`) live in `public/assets/library/`; existing theme plates remain indexed in `ASSET_CATALOG` with `traditionSafe` tags. Always inspect `catalog.ts` before generating new images.

### Opt-In 2.5D Storybook Modules (`src/components/invite/experience/` — `CR-12`)
**Rule:** Never apply the same visual effects globally. Every theme declares a unique `experience` manifest in `src/lib/themes/registry.ts`:
- `atmosphere`: `'none' | 'marigold-sparks' | 'lantern-embers' | 'rose-petals' | 'dawn-mist' | 'starlight-glint'` (`LivingAtmosphere.tsx`, `<=22` canvas particles, DPR `<=2`, pauses on `document.hidden`, honors `prefers-reduced-motion`).
- `heroMode`: `'framed' | 'fullbleed-parallax'` (`DepthParallaxHero.tsx`, 3-plane `0.2x / 1.0x / 1.15x` scroll depth).
- `innerGatefold`: `boolean` (`ThumbGatefoldCard.tsx`, scroll-scrubbed `rotateY(0 → -132deg)` left-hinged 3D card + 1-tap Open/Close toggle).
- `pocketDockStyle`: `'none' | 'obsidian-pill' | 'ivory-minimal'` (`GuestPocketDock.tsx`, auto-dimming `45%` on scroll floating Music • Language • Quick-Jump dock).
- `showSkipOpening`: `boolean` (`SkipOpeningPill` in `OpeningStage.tsx`).

### Fourteen Ceremonial Opening Rituals (`OpeningStage.tsx` + `src/components/invite/rituals/`)
All rituals use dead-center Tap-to-Open trigger, `~2.8s–3.2s` ease `[0.16, 1, 0.3, 1]`, GPU-only motion, zero CSS `repeating-linear-gradient` stripes, and `prefers-reduced-motion` bypass:
1. `wax-envelope` (Free+) · 2. `toran-pull` (**Free+**, drag/tap marigold pull) · 3. `palm-fan` (Free+) · 4. `diya-ignition` (**Classic+**, brass lamp ignition) · 5. `jaali-shadow-sweep` (**Classic+**, translating geometric shadow + `doors.webp`) · 6. `bifold-doors` (Classic+) · 7. `velvet-curtains` (Classic+) · 8. `lotus-bloom` (Classic+) · 9. `sarovar-ripple` (**Royal**, 2D `<canvas>` rings, DPR<=2, auto-stops `rAF`) · 10. `royal-scroll` (Royal) · 11. `kolam-trace` (Royal) · 12. `veil-lift` (Royal) · 13. `celestial-eclipse` (Royal) · 14. **`latkan-ribbon-untie` (`CR-12`, drag/tap gold beaded silk *latkan* untying draped ribbons)**.

### Six Editorial Inner Layout Archetypes (`src/components/invite/layouts/` — `US-10`)
Every theme inside each culture maps to a **different** boutique stationery architecture (zero SaaS cards, hairline `1px` antique-gold rules, bespoke SVG dividers, underline letterpress RSVP forms):
1. **`arch-sanctuary`:** Cusped palace/temple SVG arch hero → carved pill countdown → vertical gold-thread timeline → archway RSVP.
2. **`silk-folio`:** Vertical woven zari side borders → oversized italic serif countdown → horizontal swipeable silk chapter cards (`snap-x`) → royal *farman* RSVP.
3. **`courtyard-mosaic`:** Corner tile vignette → circular double-bordered medallion dials → postcard stack w/ postage-stamp map CTA → linen postcard RSVP.
4. **`order-of-service`:** Tall lancet arch whitespace → wide-tracked whisper-quiet countdown bar → 2-column letterpress program → ivory pocket-card RSVP.
5. **`editorial-gazette`:** Magazine masthead + oversized serif names → bold tabular ticker countdown → asymmetric 2-column grid → perforated tear-off ticket RSVP.
6. **`celestial-nocturne`:** Art-Deco sunburst halo + micro-stars → luminous hairline ring countdown → alternating dotted constellation timeline → velvet/parchment RSVP.

### Verified Opt-In Sacred & Poetic Verse Library (`src/lib/verses/registry.ts`)
Rendered strictly via verified Unicode + Google Noto fonts (default `none`, filtered by tradition + Universal Poetic, never AI-drawn or rasterized). Includes verified Islamic, Hindu, Christian, Sikh, Jain, Buddhist, and Universal Poetic entries (Rumi, Italian, Kurdish).

Flagship defaults (`US-09`): `marigold-courtyard` → `toran-pull`, `rajputana-jharokha` → `diya-ignition`, `mughal-jaali` → `jaali-shadow-sweep`, `darbar-marble-arch` → `sarovar-ripple`.

## 7. Scroll Storytelling Sequence (`/i/[slug]`)

1. **Hero / Monogram:** Optional sacred header, host/couple names or intertwined crest monogram, primary date + city, subtle photo or pure typographic centerpiece.
2. **Live Countdown:** Real-time countdown calculated against the event's UTC ISO timestamp & IANA `timezone` (with viewer-local fallback label when zones differ).
3. **Multi-Function Tabs:** Horizontal tab bar switching across `subEvents[]` (e.g., Haldi, Mehndi, Nikah, Ceremony, Reception), each showing time in event timezone, dress code, Google Maps Embed iframe, directions link, and **Add to Calendar (`.ics`)** download.
4. **Interactive Moments (Royal / Concierge):** Optional **Day-to-Night Slider** (venue ambience transition) and/or **Scratch-to-Reveal** (date, secret venue note, or couple hashtag).
5. **Photo Gallery:** Responsive swipe/grid layout with lightbox; automatically hidden cleanly when `photoOptionalMode === true` and no photos are provided.
6. **Blessings Wall + Envelope RSVP:** Curated guest blessings feed (opt-in) paired with a tactile envelope-styled RSVP card (`guestName`, `attending`, `guestCount`, `dietaryNotes`, `blessingMessage`) + subtle `canvas-confetti` celebration on submit.

## 8. Cultural Flexibility & Accuracy Guardrails

- **Zero AI-Drawn Sacred Text:** Never embed sacred calligraphy/verses in generated raster images; render sacred headers strictly via verified Unicode + Google Noto fonts or minimal SVG geometry.
- **Strict Tradition Isolation:** Never mix cross-faith motifs; zero figurative/human icons on Islamic Nikah themes.
- **Opt-In Sacred Headers:** New invitations default to `none` or `botanical` and filter presets strictly to the selected tradition.
- **Photo-Optional Monogram Mode:** Every theme must look complete, balanced, and luxurious when `photoOptionalMode === true` — replacing hero photography with an editorial serif monogram framed by the theme's ornamental SVG crest.
- **Inclusive Copy:** Keep UI labels religion-neutral ("Host Names", "Celebration", "Sacred Header", "Ceremony Details", "Blessings") rather than wedding-only or single-community terms.
