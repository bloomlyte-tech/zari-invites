# Zari — Animation & Next-Gen Interactive Design R&D Plan (`CR-08`)

> **Scope:** Evidence-backed toolchain audit + **18 distinct cultural design & animation concepts** (3 per culture: `Free` / `Classic` / `Royal`).  
> **Guardrails:** Mobile-first `max-w-[430px]`, `<350KB` per animated asset (4G budget), GPU-composited (`transform`, `opacity`, `clip-path`) at **60fps** on budget Android / WhatsApp WebView, **zero AI-drawn sacred text**, strict tradition isolation, and ₹0 local rendering where possible.

---

## 1. Available Toolchain Matrix (Verified Audit)

### Local CLIs & Runtimes (₹0, Immediately Usable)
| Tool / Runtime | Verified Status | Exact Zari Capability Unlocked |
| :--- | :--- | :--- |
| **`ffmpeg 9.1`** (`gyan.dev` full build) | Installed globally | Seamlessly looped ambient micro-loops (`<=180KB` animated WebP / VP9 alpha WebM), crossfade dust/petal overlays, video-to-poster extraction, and automated 9:16 `@zari_invites` Reels MP4 compression |
| **`hyperframes` CLI** (`hyperframes-cli` skill) | Installed (`AppData\Roaming\npm\hyperframes.ps1`) | *(Note: no skill named "Hyperloop" exists; **HyperFrames** is the installed timeline engine.)* HTML/CSS/SVG timeline previews, frame checks, and deterministic **9:16 Reels MP4** promo exports from live invite HTML |
| **Node `v26.15.0`** | Installed globally | Build-time SVG path optimization, deterministic procedural geometry scripts, QR/logo batch generation |
| **Python `3.13.17` (`numpy`)** | Installed (`PIL`/`cairosvg`/`cv2`/`manim` absent) | Fast numeric math for procedural bezier mandalas, Voronoi/kolam coordinates, and seamless Perlin noise tile generation (`numpy` arrays) |

### Installed Creative Skills & Subagents
| Skill / Agent | Scope | Role in Zari |
| :--- | :--- | :--- |
| `zari-invite-craft` | Workspace | Mobile-first `max-w-[430px]` canvas, 3-beat `~3s` ritual pacing, 50/50 3D hinges, RTL/LTR & cultural accuracy guardrails |
| `zari-firebase-security` | Workspace | Dependency vetting, `<250KB` WebP compression, Blaze `minInstances: 0` limits |
| `zari-og-and-social` | Workspace | Satori Flexbox `1200×630` OG cards & `wa.me` share copy |
| `emil-design-eng` & `make-interfaces-feel-better` | Global | Tactile spring physics, micro-interactions, hit-area & optical polish |
| `frontend-design-direction` & `liquid-glass-design` | Global | Editorial pacing, frosted/translucent glass-card depth (non-animated blur only!) |
| `image-generator` | Subagent | Bespoke orthographic WebP art plates *(currently quota-limited `HTTP 429`; schedule batch runs after reset)* |
| `kling-ai-generate-video` | Global (Paid API) | Optional approval-gated photoreal hero loops (e.g., candle flicker, silk drape) compressed via `ffmpeg` to `<300KB` |
| `ui-demo`, `manim-video`, `slideshow`, `canva-*`, `figma-shaders` | Global | Recording interactive demos, procedural geometric explainers, Instagram carousels & shader experiments |

### Already-Installed App Runtime (`package.json`, Zero Extra Install)
- **`motion`** (official) — Spring physics, `useScroll`/`useTransform` parallax, `pathLength` SVG drawing, `AnimatePresence`.
- **`gsap >= 3.15.1`** — ScrollTrigger choreographed multi-section timelines & SVG morphing/motion-path sequences.
- **`canvas-confetti`** — Theme-tinted open/RSVP celebration bursts (disabled under `prefers-reduced-motion`).
- **Native HTML5 `<canvas>` + Inline SVG** — Scratch-to-Reveal gold foil, particle embers/petals, dynamic lighting shaders (2D radial composite).

---

## 2. Top 3 Out-of-the-Box Concepts per Culture (18 Total)

Every culture has **3 genuinely distinct mechanics** (no recycled stripes or triple-duplicate doors). All Islamic concepts are strictly geometric/architectural/botanical and **RTL-ready**.

### 2.1 Hindu (3 Concepts)
| Concept Name | Tier | Unique Opening / Interactive Mechanic | Exact Tool / Tech | Est. Payload | 60fps Mobile Safety |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Marigold Toran Pull** | `Free` | Overhead garland gently bounces as guests pull a hanging brass bell-tassel downward (`drag="y"`), triggering a soft golden chime + cascading marigold paper petals revealing the card | `motion` drag spring + SVG toran + `canvas-confetti` | **~12 KB** (or `+102 KB` w/ `liner.webp`) | **High** — `transform` only; tap fallback included |
| **Diya Wick Ignition** | `Classic` | Dark-lit *mandap* silhouette with an unlit brass lamp at dead-center; guest taps to spark a living warm flame (`radial-gradient` glow expansion) that organically illuminates painted sandstone arches outward | `motion` scale/opacity glow + `ffmpeg` `120KB` seamless flame WebP micro-loop (static SVG fallback) | **~110–140 KB** | **High** — single composited layer; no heavy blur loop |
| **Kanjeevaram Zari Loom Reveal** | `Royal` | Real-time silk-loom shuttle sweeps across a maroon Kanjeevaram canvas tracing geometric zari border threads before parting into a scrolling heritage temple-silk folio | `gsap` ScrollTrigger + SVG `stroke-dashoffset` + CSS `clip-path` | **~18 KB** (+ `~140 KB` silk texture WebP) | **High** — `clip-path` & SVG stroke are hardware-safe |

### 2.2 Islamic — Strictly Geometric, Zero Figurative Icons, RTL-Ready (3 Concepts)
| Concept Name | Tier | Unique Opening / Interactive Mechanic | Exact Tool / Tech | Est. Payload | 60fps Mobile Safety |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Archway Folding Ribbon** | `Free` | Tactile cream-and-gold pointed-arch folio tied with an ivory silk ribbon; tap unties the ribbon horizontally while twin geometric side flaps unfold flat like handmade stationery | `motion` 3D `rotateY` + SVG arabesque corner lines + `cotton-paper.webp` | **~75 KB** | **High** — 2 hinged layers, `backface-visibility: hidden` |
| **Backlit Jaali Shadow Sweeper** | `Classic` | Warm afternoon sun moves across an intricate 8-point *jaali* cutout, casting crisp shifting geometric lattice shadows over emerald stone — guests can also scrub the light angle via a Sun/Lantern slider | `motion` `useTransform` + dual-layer SVG mask + `mughal-jaali/doors.webp` | **~165 KB** | **High** — translates shadow SVG layer only; zero CSS `filter` animation |
| **Lantern Sky & Geometric Tessellation** | `Royal` | Midnight dome opens as 12 interlocking antique-gold geometric stars bloom outward via synchronized radial symmetry while glowing *fanoos* lanterns float upward into a candlelit Walima card | `gsap` timeline + `numpy`-generated star polygon SVG + `ffmpeg` bokeh dust WebP (`<140KB`) | **~150–190 KB** | **High** — SVG `<g>` `transform` + single tiny looping overlay |

### 2.3 Christian (3 Concepts)
| Concept Name | Tier | Unique Opening / Interactive Mechanic | Exact Tool / Tech | Est. Payload | 60fps Mobile Safety |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Deckled Wax Letterpress** | `Free` | Physical deckled-edge linen card slides smoothly out of an embossed azulejo-blue envelope liner as a delicate botanical blind-emboss fades into sharp ink | `motion` `rotateX` flap + `cotton-paper.webp` + SVG deckled border | **~85 KB** | **High** — 3GPU layers, crisp at `360px` |
| **Cathedral Sunbeam Prism** | `Classic` | Warm angled sunbeams sweep slowly across pastel stained-glass lancet panes, casting shifting rose, sage, and gold chromatic light bands onto the altar card as the doors part | `motion` `opacity`/`x` gradient beam layers + `cathedral-stained-glass/doors.webp` | **~155 KB** | **High** — additive `mix-blend-mode: screen` on static bitmap |
| **Chantilly Veil Breeze** | `Royal` | Translucent frosted ivory lace veil catches an upward breeze, undulating via subtle `skewY`/`y` curve while tiny pearl motes and blush rose petals drift across sunlit garden vows | Static frosted blur layer (`translateY` only!) + SVG lace hem + `canvas` drifting petals | **~95–145 KB** | **Med-High** — never animate `blur()` radius; move the layer via `transform` only |

### 2.4 Sikh (3 Concepts)
| Concept Name | Tier | Unique Opening / Interactive Mechanic | Exact Tool / Tech | Est. Payload | 60fps Mobile Safety |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Silk Rumala Fold-Back** | `Free` | Warm saffron-ivory ceremonial silk cover folds back diagonally from the center crest like an heirloom keepsake cloth revealing crisp serif invitation details beneath | `motion` `clip-path: polygon(...)` + subtle metallic sheen sweep + `cotton-paper.webp` | **~75 KB** | **High** — single animated `clip-path` |
| **Phulkari Stitch-On Reveal** | `Classic` | Bold geometric *Phulkari* diamond embroidery stitches itself along vertical silk borders (`stroke-dashoffset`) before royal navy & kesari drapes gather outward | `gsap` SVG stroke timeline + `golden-phulkari/curtains.webp` | **~170 KB** | **High** — crisp vector stitches + existing optimized WebP |
| **Sarovar Dawn Ripple** | `Royal` | Serene white marble courtyard overlooking reflecting water: tapping triggers golden concentric water ripples radiating outward from dead-center as morning mist lifts to reveal a gold-inlaid scroll | Lightweight HTML5 `<canvas>` ring ripple (2D, `<15` draw calls) + `motion` scroll reveal | **~22 KB** (+ `~140 KB` marble WebP) | **High** — pauses `rAF` immediately after 2.6s reveal |

### 2.5 Jain & Buddhist (3 Concepts)
| Concept Name | Tier | Unique Opening / Interactive Mechanic | Exact Tool / Tech | Est. Payload | 60fps Mobile Safety |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Layered Olai Palm-Fan Cascade** | `Free` | Three embossed heirloom palm-leaf/parchment cards tied with a gold cord fan outward in a serene radial `rotateZ` arc before settling into the hero card | `motion` spring fan (`rotateZ`, `transformOrigin`) + SVG bodhi/lotus filigree | **~14 KB** (+ `70 KB` paper grain) | **High** — 3 card rects only; zero bitmap bloat |
| **Sand Mandala Sweep** | `Classic` | Delicate muted-gold concentric geometric rings appear softly outward like brushed sand while calm stone-ivory sanctuary doors glide aside silently | `motion` `pathLength` concentric SVG rings + low-opacity grain texture | **~90 KB** | **High** — ultra-low DOM node count |
| **Floating Water-Lotus Awakening** | `Royal` | Still marble basin with closed alabaster lotus buds; tapping sends warm concentric lantern light across the water as 3 concentric petal layers unfurl sequentially (`dilwara-lotus`) | `motion` 3-layer spring petals + `dilwara-lotus/backdrop.webp` + `ffmpeg` soft water glint micro-loop | **~160–220 KB** | **High** — uses existing optimized `125.6 KB` backdrop |

### 2.6 Milestones / Global (3 Concepts)
| Concept Name | Tier | Unique Opening / Interactive Mechanic | Exact Tool / Tech | Est. Payload | 60fps Mobile Safety |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Passport Stamp / Save-the-Date Tear** | `Free` | Perforated boarding-pass / gallery ticket stub slides apart along a crisp gold perforation line (or stamps with a crisp editorial seal) — ideal for destination weekends & 25th/50th milestones | `motion` spring split + SVG perforated edge + `minimal-editorial/liner.webp` | **~45 KB** | **High** — pure minimalist CSS/SVG |
| **Botanical Pressed-Flower Album** | `Classic` | Two-page linen heirloom book opens from its vertical spine (`rotateY(-150deg)`) revealing pressed watercolor eucalyptus & blush peonies tucked inside vellum pockets | `motion` 3D book page turn (`preserve-3d`) + botanical WebP border | **~145 KB** | **High** — single 3D plane, `backface-visibility: hidden` |
| **Obsidian Champagne Eclipse & Parallax Reel** | `Royal` | Matte obsidian (`#0B0B0C`) black-tie sky with an Art-Deco gold eclipse ring expanding over twinkling constellations, transitioning into scroll-driven card chapters & exportable **9:16 Reels teaser MP4** | `gsap` ScrollTrigger + SVG constellations + `hyperframes` CLI for optional promo MP4 export | **~24 KB** (in-browser) | **High** — zero video loaded on guest page |

---

## 3. Security & Dependency Vetting Notes

| Candidate Tool / Package | Recommendation | Reason / Guardrail |
| :--- | :--- | :--- |
| `motion`, `gsap >= 3.15.1`, `canvas-confetti`, `qrcode-generator` | **Approved (Already Installed)** | Zero high/critical CVEs (`npm audit --audit-level=high` = `0`); MIT / standard licenses |
| **`ffmpeg` & `hyperframes` CLI** | **Approved (Dev/Build-Time Only)** | Runs locally at ₹0; **never** bundle into Next.js server runtime or invoke from API routes with user input |
| `@motionlib/*`, `@google/generative-ai` | **FORBIDDEN** | Typosquat / deprecated SDK (per `zari-firebase-security`) |
| `lottie-web` / `dotlottie` (if proposed later) | **Defer — Vet First** | Adds `~60–180KB` JS runtime + JSON parsing overhead; only consider if strict CSP `eval`-free build & CVE scan pass (`useSVG` renderer only) |
| `three` / WebGL shaders (if proposed later) | **Avoid on Free/Classic** | `~150KB+` gzipped bundle + high battery/GPU drain on budget Android WhatsApp WebViews; reserve strictly for desktop landing hero if ever needed |
| `kling-ai-generate-video` (external API) | **Optional / Approval-Gated** | Paid per generation; enforce zero text/scripture prompts, re-encode outputs locally via `ffmpeg` to `<300KB` WebP/WebM with static poster fallback |

---

## 4. Prioritized Implementation Sprints (`US-09` to `US-11`)

### Sprint `US-09` — High-Virality Flagships (Fastest `@zari_invites` Reels Growth)
1. **Diya Wick Ignition** (*Hindu Classic*) — unforgettable tap-to-light payoff for 9:16 Reels hooks.
2. **Backlit Jaali Shadow Sweeper** (*Islamic Classic, RTL*) — reuses existing `mughal-jaali/doors.webp` (`161.4 KB`) with zero new image quota!
3. **Sarovar Dawn Ripple** (*Sikh Royal*) — tiny `~22KB` canvas ring physics, zero waiting on image quota!
4. Generate **`hyperframes` 9:16 promo MP4 templates** showcasing these 3 for `@zari_invites`.

### Sprint `US-10` — Art-Quota Completion & Upgrade-Driving Royal Tier
1. Batch-generate the pending `US-08A`/`US-08B` orthographic WebP plates once `image-generator` quota resets (strictly 2 at a time).
2. Implement **Kanjeevaram Zari Loom Reveal** (*Hindu Royal*), **Chantilly Veil Breeze** (*Christian Royal*), and **Botanical Pressed-Flower Album** (*Milestones Classic*).

### Sprint `US-11` — Global Milestones, Micro-Loops & Interactive Polish
1. Produce `<=150KB` `ffmpeg` seamless ambient WebP micro-loops (gentle flame flicker, water glint, golden bokeh dust) with automatic `prefers-reduced-motion` static posters.
2. Implement **Passport Stamp / Ticket Tear** (*Milestones Free*) & **Marigold Toran Pull** (`drag="y"`, *Hindu Free*).
3. Add **Reels Export Spec** documenting one-command `hyperframes` rendering for concierge clients (`₹999` upsell).
