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
- Honor `prefers-reduced-motion: reduce`: bypass opening ritual animations immediately into the revealed invitation state and disable confetti/parallax loops.
- Trigger `canvas-confetti` once on explicit RSVP confirmation only (restrained gold/ivory/theme-accent palette).

## Tactile Aesthetic
- Ground surfaces in Warm Archival Ivory (`#FAF6F0`), Burnished Zari Gold (`#C8A24A`), Deep Emerald (`#0B3B2E`), Mulberry Burgundy (`#4A102A`), and Deep Peacock-Teal (`#0F3D3E`).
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
