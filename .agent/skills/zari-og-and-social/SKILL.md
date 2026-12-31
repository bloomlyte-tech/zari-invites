---
name: zari-og-and-social
description: Build reliable next/og (Satori) WhatsApp and Instagram link previews, encoded wa.me share links, and culturally respectful invitation caption templates for Zari.
---

# Zari OG Previews & Social Sharing

Use when building `opengraph-image.tsx` routes, social metadata in `generateMetadata`, `/share/[slug]`, or WhatsApp/Instagram caption templates.

## 1. `next/og` (Satori) Strict Rules
- **Flexbox Only:** Every container with more than one child **must** explicitly declare `display: 'flex'`. Never omit it.
- **Zero CSS Grid:** Do not use `display: 'grid'`, `gridTemplateColumns`, `gap` tricks requiring grid, or unsupported CSS properties (`clip-path`, complex `filter`, `mask-image`).
- **Font Format:** Load custom fonts as raw **TTF or WOFF** `ArrayBuffer`s only — **never WOFF2** (Satori crashes or silently falls back on WOFF2).
- **Dimensions & Weight:** Output exactly **`1200×630`**, targeting **`<300KB`** PNG/JPEG bytes so WhatsApp, iMessage, and Instagram crawlers render reliably without dropping previews. Avoid embedding full-resolution user photos inside the OG canvas.
- **Explicit OG Meta Tags:** Always emit `og:image`, `og:image:width` (`1200`), `og:image:height` (`630`), `og:title`, `og:description`, and `twitter:card: 'summary_large_image'`.
- **Safe Fallback:** Wrap dynamic OG generation so missing/broken user images or rare font glyphs degrade cleanly to an archival ivory + burnished gold monogram card (`#FAF6F0` / `#C8A24A`).

## 2. WhatsApp & Social Sharing
- Construct WhatsApp share links strictly with `encodeURIComponent`:
  ```ts
  const url = `https://wa.me/?text=${encodeURIComponent(`${message}\n\n${inviteUrl}`)}`;
  ```
- Include copy-to-clipboard buttons for both the raw invite URL (`https://zari.bloomlite.com/i/{slug}`) and formatted captions (for Instagram DM/Bio/Stories).
- Never leak private owner emails, draft links, or RSVP data into public OG metadata or share messages.

## 3. Culturally Respectful Caption Templates
- Always provide deterministic, zero-cost caption templates grouped by tone (`Formal & Traditional`, `Warm & Family-Led`, `Short & Modern`) and matched to the invitation's `eventCategory` and `religion`/`sacredHeader` setting.
- Avoid assuming wedding-only language or religious greetings when `sacredHeader === 'none'` or for secular/multi-faith celebrations.
- Preserve proper spelling of host names, event dates, IANA timezone labels, and city names.
- Never insert placeholder brackets (`[INSERT DATE]`) into final copied share copy — omit optional fields cleanly if empty.
