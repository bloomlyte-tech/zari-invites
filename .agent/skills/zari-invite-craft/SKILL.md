---
name: zari-invite-craft
description: Craft mobile-first multicultural Zari digital invitations with max-w-[430px] canvas, GPU-only animations, tactile archival paper/gold styling, RTL/LTR multi-script support, photo-optional monograms, and toggleable sacred headers.
---

# Zari Invite Craft

Use when building or editing invitation pages (`/i/[slug]`, `/demo/[themeId]`), themes, opening rituals, scroll sections, or shared invite UI primitives.

## Layout & Canvas Rules
- Render invitations inside a centered mobile-first frame: `max-w-[430px] mx-auto min-h-dvh relative overflow-x-clip`.
- On desktop viewports (`md:`+), frame the card against a calm, tone-matched archival backdrop without distorting mobile proportions.
- Keep touch targets `>=44px` and bottom RSVP/tab actions comfortably reachable with one thumb.

## Animation & Performance Rules
- Animate **only GPU-composited properties**: `transform`, `opacity`, and `clip-path`. Never animate `width`, `height`, `top`, `left`, `margin`, or heavy `filter`/`backdrop-filter` loops.
- Use official `motion` and `gsap` (`>=3.15.1`) only. Never install `@motionlib/*`.
- **3-Beat Ceremonial Opening Choreography (~2.8s–3.2s):**
  - Lock the Tap-to-Open trigger (`wax-seal.png` / ornate gold medallion) at **exact dead-center** (`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40`, `>=64×64px` touch target) right over the door seam / curtain meeting line / envelope flap tip.
  1. **Living Idle State:** Subtle breathing gold halo behind the seal/latch, drifting ambient dust motes/petals, and a periodic diagonal metallic foil sheen sweep across the seal/latch.
  2. **Beat 1 — Tactile Tap (`0.45s`):** Spring recoil (`scale: 0.90 → 1.07 → 0.68`), expanding concentric gold ripple ring, and themed `canvas-confetti` burst.
  3. **Beat 2 — Slow 3D Grand Reveal (`2.2s`, ease `[0.16, 1, 0.3, 1]`):** Dramatic 3D door swing (`rotateY(±108deg)`), velvet curtain gather, envelope flap unfold (`rotateX(180deg)`) + card glide, or staggered 3-layer lotus unfurl with warm golden light bloom.
  4. **Beat 3 — Hero Settle (`1.0s`, overlapped):** Underlying hero card scales `0.95 → 1.0` smoothly so guests savor the reveal without jarring jumps.
- **Layered Architectural SVG Craft:** Never render flat colored rectangles for doors, envelopes, or curtains. Use multi-layered inline SVGs with cusped arches, carved lattice *jaali* cutouts, brass latches/knockers, swaying toran/lantern accents, multi-pleat draped curtain folds with embroidered hems & tassels, and realistic 4-piece envelope pocket geometry with patterned inner liners.
- **Raster Art Layer & 50/50 3D Hinge Pattern:** Store bespoke illustrated orthographic plates under `public/themes/` (portrait plates `900×1600` WebP `<180KB`; `wax-seal.png` `320×320` transparent PNG `<60KB`). For symmetrical double doors/curtains, clip one master image cleanly into two `w-1/2 overflow-hidden` 3D hinged panels (`w-[200%] max-w-none` anchored `left: 0` / `right: 0`) with dynamic darkening inner shadows on swing — always providing an `onError` fallback to the SVG layers.
- Honor `prefers-reduced-motion: reduce`: bypass opening ritual animations immediately into the revealed invitation state and disable confetti/parallax loops.
- Trigger `canvas-confetti` on explicit open and RSVP confirmation only (restrained theme-matched palette).

## Tactile Aesthetic & Contrast
- Ground Dark Mode portal UI in Matte Obsidian (`#0B0B0C`) + Antique Gold (`#C8A24A`); ground Light Mode portal UI in bright Archival Porcelain Ivory (`#FFFDF8`, `#FFFFFF` cards, `#E5D8C0` border), Deep Espresso ink (`#1A1512`), and Deep Burnished Bronze (`#855E14`, WCAG AA `>=4.5:1`).
- Use `/brand/zari-logo-black.svg` on Dark Mode and `/brand/zari-logo-light.svg` on Light Mode for razor-sharp crest legibility.
- Use lightweight SVG noise grain overlays with `pointer-events-none` and low opacity (`<=0.06`).
- Pair `Cormorant Garamond` / `Playfair Display` headings with tracked uppercase `Montserrat` metadata.

## Multi-Script & RTL/LTR Rules
- Set `dir={isRtl ? 'rtl' : 'ltr'}` and `lang={language}` on the invitation container and keep global `data-script` (`latin | indic | rtl`) synced via `LanguageProvider`.
- **Indic & Urdu Script-Safe Typography:** Always enforce `letter-spacing: 0 !important; text-transform: none !important;` on Indic (`hi`, `kn`, `ta`, `te`) and Urdu (`ur`) scripts so conjuncts and Nastaliq ligatures never break. Use `line-height >= 1.65` for Indic and `>= 1.9` for Urdu Nastaliq. Allow pills/buttons to wrap gracefully (`white-space: normal; min-h-[44px] h-auto`) on `360px` screens.
- Use Tailwind logical spacing/alignment exclusively (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `text-end`, `start-*`, `end-*`). Never hardcode `left`/`right` utilities in reusable invite components.
- Load Google Noto fonts conditionally for the invitation's script (Devanagari, Nastaliq/Arabic RTL, Kannada, Tamil, Telugu, Gurmukhi, Gujarati, Bengali).

## Cultural & Religious Accuracy Guardrails
- **Zero AI-Drawn Sacred Text:** Never render sacred calligraphy, mantras, or religious verses inside AI-generated raster images. Render all sacred headers strictly via verified Unicode + Google Noto fonts or clean architectural/botanical vector geometry.
- **Strict Tradition Isolation:** Never mix cross-faith motifs inside the same theme or card. Use zero figurative or human icons on Islamic Nikah themes.
- **Opt-In Sacred Headers:** Default new invitations to `none` or `botanical`; sacred headers (`ganesha`, `om`, `bismillah`, `cross`, `ik-onkar`, `lotus`) are explicitly opt-in by the host and filtered strictly to the chosen tradition.
- **Mainstream & Host-Editable Copy:** Suggest respectful, non-sectarian mainstream greetings only; keep every name, greeting, ritual label, date, and venue 100% editable with mandatory host review confirmation before publishing.

## Cultural Flexibility Rules
- **Sacred headers must be toggleable**, including `none` ("None / Minimal"). Never bake religious icons directly into theme background frames.
- **Photo-optional monogram mode:** When `photoOptionalMode === true` (or `images[]` is empty), render a balanced editorial monogram crest instead of empty placeholders or broken image boxes.
- Keep component labels inclusive and ceremony-agnostic ("Host Names", "Celebration", "Events", "Blessings").

## Permanent Architecture Rules (`CR-12`)
- **Never Enforce Uniform UI or Effects Across Templates:** Every theme MUST define its own distinct `experience` manifest in `src/lib/themes/registry.ts` (`atmosphere`, `heroMode`, `innerGatefold`, `pocketDockStyle`, `showSkipOpening`). Quiet minimalist themes (`minimal-editorial`, `dilwara-lotus`) must stay serene (`atmosphere: 'none'`, `innerGatefold: false`), while festive themes opt into sparks, embers, parallax heroes, gatefolds, or pocket docks intentionally.
- **Always Check the Asset Library Before Generating Images:** Inspect `src/lib/assets/catalog.ts` (`public/assets/library/{papers,seals,florals,frames,scenes,tiles-borders}/`) and reuse culture-safe (`traditionSafe`) papers, seals, florals, frames, and scenes before invoking image generation for any new template.

## Verification Checklist
- Works cleanly at `375px`, `390px`, `430px`, and desktop framed view.
- Every theme supports both photo and monogram-only modes.
- `mughal-jaali` and `minimal-editorial` render properly with `isRtl: true`.
- Countdown and `.ics` download respect the invitation's IANA `timezone`.
