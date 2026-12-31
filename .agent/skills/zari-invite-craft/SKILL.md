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
- **3-Beat Opening Choreography:**
  1. **Living Idle State:** Subtle breathing gold halo behind the seal/latch, drifting ambient dust motes/petals, and a periodic diagonal metallic foil sheen sweep across the seal/latch.
  2. **Tactile Tap Feedback:** Spring recoil (`scale: 0.90 → 1.08`), expanding concentric gold ripple ring, and themed `canvas-confetti` burst.
  3. **3D Perspective Grand Reveal:** `perspective: 1400px`, `transform-style: preserve-3d`, dynamic inner depth shadow, warm golden light bloom surging from behind the parted panels, and staggered hero entrance.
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
- Set `dir={isRtl ? 'rtl' : 'ltr'}` and `lang={language}` on the invitation container.
- Use Tailwind logical spacing/alignment exclusively (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `text-end`, `start-*`, `end-*`). Never hardcode `left`/`right` utilities in reusable invite components.
- Load Google Noto fonts conditionally for the invitation's script (Devanagari, Nastaliq/Arabic RTL, Kannada, Tamil, Telugu, Gurmukhi, Gujarati, Bengali). Give Nastaliq extra vertical line-height (`>=2.0`) to prevent glyph clipping.

## Cultural Flexibility Rules
- **Sacred headers must be toggleable**, including `none` ("None / Minimal"). Never bake religious icons directly into theme background frames.
- **Photo-optional monogram mode:** When `photoOptionalMode === true` (or `images[]` is empty), render a balanced editorial monogram crest instead of empty placeholders or broken image boxes.
- Keep component labels inclusive and ceremony-agnostic ("Host Names", "Celebration", "Events", "Blessings").

## Verification Checklist
- Works cleanly at `375px`, `390px`, `430px`, and desktop framed view.
- Every theme supports both photo and monogram-only modes.
- `mughal-jaali` and `minimal-editorial` render properly with `isRtl: true`.
- Countdown and `.ics` download respect the invitation's IANA `timezone`.
