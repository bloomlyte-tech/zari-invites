# Zari (`@zari_invites`) — Production Go-Live Audit & 10-Reel Launch Kit (`3:3:2:2`)

> **Domain:** `https://zari.bloomlite.com` · **Parent:** Bloomlite Technologies  
> **Audit Date:** 2026-12-31 (`US-14`) · **Catalog:** `37` unique templates (`10 Free / 14 Classic / 13 Royal`) · **Live Demos:** `9` curated zero-Firestore demos (`0` invalid)

---

## 1. Go-Live Technical Audit Checklist

| Check | Status | Evidence / Notes |
| --- | --- | --- |
| **`vercel.json`** | **PASS** | Valid JSON; `"regions": ["bom1"]` (Mumbai), `"maxDuration": 30` on `src/app/api/**/*.ts`, first-party Auth proxy rewrite `/__/auth/:path*` → `https://zari-196fa.firebaseapp.com/__/auth/:path*` |
| **`src/app/robots.ts`** | **PASS** | Allows `/`, `/templates`, `/plans`, `/concierge`, `/demo/`; disallows `/admin`, `/account`, `/dashboard`, `/api/`; links `sitemap.xml` via `getSiteUrl()` |
| **`src/app/sitemap.ts`** | **PASS** | Includes `/`, `/templates`, `/plans`, `/concierge`, `/demo`, and all `9` curated `/demo/[slug]` routes |
| **`firestore.rules`** | **PASS** | Zero `allow read, write: if true`; only `config/app_settings` has public `allow read: if true;` (non-sensitive flags/pricing). `CR-28` concierge & monogram rules compiled cleanly via `--dry-run` |
| **`storage.rules`** | **PASS** | Zero `allow read, write: if true`; only `invites/{uid}/{fileName}` has public image read (`<=512KB` write). `invitations/{slug}/voice-note.<ext>` enforces `<=3MB`, `audio/.*`, owner/admin write, published-only public read (`--dry-run` passed) |
| **Client Secrets / Test Emails** | **PASS (1 minor note)** | Zero hardcoded API keys, private keys, or `AIzaSy` literals in `src/`. All `GEMINI_API_KEY` & `FIREBASE_SERVICE_ACCOUNT_KEY*` reads are server-only. *Minor:* `src/app/admin/page.tsx:374` shows CLI hint `'your-email@gmail.com'` on the unauthorized screen (not a secret or live account) |
| **Demo Slug Mapping** | **PASS** | All `9` `SHOWCASE_DEMOS` entries map to valid template IDs (`INVALID=NONE`) |
| **Registered Asset Paths** | **PASS** | `0` broken image paths across all `37` templates (`BROKEN_ASSET_PATHS=0`) |
| **Pending Manual Deploys** | **WARN** | Run `firebase deploy --only firestore:rules,storage --project zari-196fa`; verify Google Cloud OAuth redirect URIs include `https://zari-invites.vercel.app/__/auth/handler` and `https://zari.bloomlite.com/__/auth/handler`; update `DEPLOYMENT.md` copy `35` → `37` templates |

---

## 2. Missing Cover Art Audit (`ROYAL` / `CLASSIC` Templates)

`17` paid templates (`6 Royal`, `11 Classic`) currently rely on paper textures + monogram/CSS fallback cards rather than bespoke `doorsImage` / `curtainsImage` / `backdropImage` WebP plates (`0` 404s, all render cleanly).

| Tier | Template ID | Tradition | Name |
| --- | --- | --- | --- |
| `ROYAL` | `kanjeevaram-temple-silk` | `hindu` | Kanjeevaram Temple Silk |
| `ROYAL` | `royal-dakhni-velvet` | `islamic` | Royal Dakhni Velvet |
| `ROYAL` | `noor-e-deccan-pavilion` | `islamic` | Noor-e-Deccan Pavilion |
| `ROYAL` | `obsidian-gold-soiree` | `secular` | Obsidian & Gold Soirée |
| `ROYAL` | `velvet-noir-soiree` | `secular` | Velvet Noir Soirée |
| `ROYAL` | `midnight-starlight` | `secular` | Midnight Starlight |
| `CLASSIC` | `ivory-lace-pearl` | `christian` | Ivory Lace & Pearl |
| `CLASSIC` | `darbar-marble-arch` | `sikh` | Darbar Marble Arch |
| `CLASSIC` | `sandalwood-sanctuary` | `jain` | Sandalwood Sanctuary |
| `CLASSIC` | `botanical-garden-bloom` | `secular` | Botanical Garden Bloom |
| `CLASSIC` | `candlelight-linen-editorial` | `christian` | Candlelight Linen Editorial |
| `CLASSIC` | `coastal-pearl-vows` | `christian` | Coastal Pearl Vows |
| `CLASSIC` | `patiala-saffron-paisley` | `sikh` | Royal Patiala Saffron & Paisley |
| `CLASSIC` | `art-deco-gatsby-brass` | `secular` | Art Deco Gatsby Brass |
| `CLASSIC` | `amalfi-botanical-watercolor` | `secular` | Amalfi Botanical Watercolor |
| `CLASSIC` | `kyoto-washi-ink` | `secular` | Kyoto Washi & Ink |
| `CLASSIC` | `champagne-silk-ribbon` | `secular` | Champagne Silk Ribbon |

> *Note:* `pearl-crescent-envelope` (Islamic) and `goan-heritage-villa` (Christian) are currently `FREE` tier starters (so not counted above), and can optionally receive bespoke artwork later.

### Top 6 Highest-Impact `CR-13` `asset:gen` Commands

Run locally with your `GEMINI_API_KEY` set (zero Antigravity quota, `<150KB` WebP, zero text, strictly non-figurative Islamic):

```bash
# 1. Kanjeevaram Temple Silk (Hindu · Royal)
npm run asset:gen -- --category frames --name kanjeevaram-temple-silk-curtains --prompt "Symmetrical front-facing South Indian temple-maroon Kanjeevaram silk curtains with woven antique gold zari borders, hanging jasmine garlands and soft brass lamp glow at lower corners, luxury editorial illustration, zero text, no human figures" --tradition hindu --aspect 9:16 --max-width 900

# 2. Royal Dakhni Velvet (Islamic · Royal · Non-Figurative)
npm run asset:gen -- --category frames --name royal-dakhni-velvet-curtains --prompt "Symmetrical front-facing deep Nizam burgundy velvet drapes with delicate antique gold 8-point Islamic geometric arabesque embroidery along vertical borders and gold braided tassel tie-backs meeting at center seam, strictly geometric and botanical, zero text, zero calligraphy, no figurative icons" --tradition islamic --aspect 9:16 --max-width 900

# 3. Noor-e-Deccan Pavilion (Islamic · Royal · Flagship CR-27 Demo · Non-Figurative)
npm run asset:gen -- --category scenes --name noor-e-deccan-pavilion-arch --prompt "Symmetrical front-facing Deccan midnight teal palace courtyard pavilion with scalloped ogee arch silhouette, warm hanging brass fanoos lanterns casting golden reflection over still dark water, dusk ivory horizon mist, strictly architectural and geometric, zero text, zero calligraphy, no human figures" --tradition islamic --aspect 9:16 --max-width 900

# 4. Velvet Noir Soirée (Secular · Royal · Flagship CR-27 Demo)
npm run asset:gen -- --category scenes --name velvet-noir-soiree-stage --prompt "Symmetrical front-facing Art Deco deep plum-obsidian theater proscenium arch with burnished champagne-gold geometric trim, soft velvet garnet drapes at outer edges and gentle diagonal golden spotlight rays meeting at center, luxury couture stationery backdrop, zero text, no human figures" --tradition secular --aspect 9:16 --max-width 900

# 5. Ivory Lace & Pearl (Christian · Classic · Launch Reel)
npm run asset:gen -- --category florals --name ivory-lace-pearl-backdrop --prompt "Airy symmetrical ivory silk and delicate Chantilly lace stationery frame adorned with pale dusty-rose garden roses, eucalyptus sprigs and subtle pearl accents on warm alabaster background, fine luxury wedding watercolor, zero text, no human figures" --tradition christian --aspect 9:16 --max-width 900

# 6. Obsidian & Gold Soirée (Secular · Royal · Flagship US-12 Demo)
npm run asset:gen -- --category frames --name obsidian-gold-soiree-curtains --prompt "Symmetrical front-facing matte obsidian black heavy silk curtains parted slightly at center revealing warm antique-gold champagne light glow, fine metallic zari piping along center seams, minimalist ultra-luxury black-tie stationery aesthetic, zero text, no human figures" --tradition secular --aspect 9:16 --max-width 900
```

After generating each WebP, register it in `src/lib/assets/catalog.ts` and attach `artAssets.curtainsImage` / `doorsImage` / `backdropImage` inside `registry.ts` or `extraThemes.ts`.

---

## 3. `@zari_invites` 10-Reel Launch Matrix (`3:3:2:2`)

Distribution: **Islamic (`3`) : Christian (`3`) : Hindu (`2`) : Others (`2`)** = **10 Reels** (`10–12s` vertical `9:16`, hook inside first `0–2s`, real mobile screen recordings of live `/demo/...` links).

| Reel # | Category | Flagship Template | Live Demo URL | 10–12s Shot Beat Sheet |
| --- | --- | --- | --- | --- |
| **1** | Islamic (1/3) | **Noor-e-Deccan Pavilion** (`ROYAL`) | `/demo/noor-e-deccan-pavilion` | `0–2s` Scalloped teal ogee-arch close-up w/ glowing fanoos + whisper hint → `2–6s` Drag flap upward into blur cross-dissolve revealing *Imran & Hiba* → `6–10s` Tap Urdu RTL switch + Chapter Dock → `10–12s` End frame: `DM "DEMO"` |
| **2** | Islamic (2/3) | **Mughal Jaali** (`ROYAL`) | `/demo/zoya-farhan-hyderabad` | `0–2s` Backlit emerald 8-point jaali shutters w/ glowing brass ring → `2–6s` Rotate ring `90°` to swing jaali open → `6–10s` Toggle **Evening Glow** + scalloped arch cards + Urdu RTL → `10–12s` `zari.bloomlite.com` |
| **3** | Islamic (3/3) | **Pearl Crescent Envelope** (`FREE`) | `/demo/pearl-crescent-envelope` | `0–2s` Crisp pearlescent ivory envelope + gold wax seal → `2–6s` Press & hold seal (`450ms` gold fill ring) → `6–10s` Letterpress Order of Service + RSVP → `10–12s` `"Start FREE in 3 mins"` |
| **4** | Christian (1/3) | **Cathedral Stained Glass** (`ROYAL`) | `/demo/clara-daniel-goa` | `0–2s` Ivory carved cathedral doors w/ stained glass → `2–6s` Swipe doors open smoothly in 3D → `6–10s` Coastal Goan chapel itinerary, dress-code swatches & Add to Calendar → `10–12s` `DM "GOA"` |
| **5** | Christian (2/3) | **Ivory Lace & Pearl** (`CLASSIC`) | `/demo/ivory-lace-pearl` | `0–2s` Sheer Chantilly lace veil shimmer → `2–6s` Lift veil revealing falling rose petals & gazette masthead → `6–10s` Scroll `?to=Fernandes+Family` greeting + RSVP ticket → `10–12s` `DM "LACE"` |
| **6** | Christian (3/3) | **Goan Heritage Villa** (`FREE`) | `/demo/goan-heritage-villa` | `0–2s` Azulejo blue & terracotta wax-seal envelope → `2–6s` Open into airy courtyard postcard stack → `6–10s` One-tap Maps directions + WhatsApp share preview → `10–12s` `"Free Starter Edition"` |
| **7** | Hindu (1/2) | **Rajputana Jharokha** (`ROYAL`) | `/demo/arjun-meera-udaipur` | `0–2s` Carved Rajasthani sandstone palace doors & marigold toran → `2–6s` Finger-drag doors open in 3D + gold spark burst → `6–10s` Haldi/Sangeet/Phere timeline + Day-to-Night slider + Kannada/Hindi switch → `10–12s` `DM "ROYAL"` |
| **8** | Hindu (2/2) | **Marigold Courtyard** (`CLASSIC`) | `/demo/marigold-courtyard` | `0–2s` Hanging marigold toran & mango leaves → `2–6s` Pull tassel down elastically to reveal sunlit courtyard → `6–10s` Scratch-to-reveal Haldi secret + One-Tap Blessings → `10–12s` `DM "HALDI"` |
| **9** | Others — Sikh (1/2) | **Golden Phulkari** (`ROYAL`) | `/demo/harpreet-simran-amritsar` | `0–2s` Royal navy & saffron velvet curtains w/ zari border → `2–6s` Swipe velvet curtains open into silk folio → `6–10s` Jaggo/Anand Karaj chapter cards + Voice Welcome Note pill (`₹999` Concierge) → `10–12s` `DM "SIKH"` |
| **10** | Others — Secular / Global (2/2) | **Velvet Noir Soirée** (`ROYAL`) | `/demo/velvet-noir-soiree` | `0–2s` Deep plum-obsidian Art-Deco proscenium & spotlight dust → `2–6s` **Blow or swipe dust** to reveal *Rhea & Kabir* → `6–10s` Starburst touch sparkles + Editorial Date Crest + RSVP → `10–12s` `DM "VIP"` |

### Ready-to-Paste Instagram Captions & Hashtags

1. **Reel 1 — Noor-e-Deccan Pavilion (Islamic)**
   - **Caption:** `Dusk teal, brass fanoos glow, and a scalloped ogee arch that opens with a single swipe. Urdu RTL ready & crafted without a single static PDF. ✨ Comment or DM "DEMO" for the live link. #ZariInvites`
   - **Hashtags:** `#NikahInvite #DigitalNikahCard #MuslimWeddingIndia #HyderabadNikah #UrduInvitation #LuxuryEInvite #ZariInvites`
2. **Reel 2 — Mughal Jaali (Islamic)**
   - **Caption:** `Rotate the antique brass ring and watch the backlit emerald jaali swing open. One tap flips the courtyard to Evening Glow and Urdu RTL. 🌙 Live demo in bio — zari.bloomlite.com`
   - **Hashtags:** `#MughalJaali #WalimaInvite #IslamicWeddingIndia #InteractiveInvite #BangaloreWeddings #DigitalWeddingCard #ZariInvites`
3. **Reel 3 — Pearl Crescent Envelope (Islamic · Free)**
   - **Caption:** `Minimal, serene, and completely free to start. Press & hold the antique gold seal to open your Nikah Order of Service in seconds. 🤍 Tap link in bio to customize free.`
   - **Hashtags:** `#MinimalNikah #FreeWeddingInvite #NikahCeremony #ModernMuslimWedding #WhatsAppInvite #ZariInvites`
4. **Reel 4 — Cathedral Stained Glass (Christian)**
   - **Caption:** `Sunlit Goan chapel vows deserve more than a forwarded image. Swipe the carved ivory doors open to dress-code swatches, Maps & instant RSVP. 🕊️ DM "GOA" for the live demo.`
   - **Hashtags:** `#GoaWedding #ChristianWeddingIndia #CatholicWeddingInvite #DigitalWeddingInvite #MangaloreWeddings #CoastalWedding #ZariInvites`
5. **Reel 5 — Ivory Lace & Pearl (Christian)**
   - **Caption:** `Lift the Chantilly lace veil and watch dusty-rose petals drift across an editorial wedding gazette — personalized with every guest's name (?to=). 🤍 DM "LACE" to preview live.`
   - **Hashtags:** `#IvoryWedding #BridalStationery #ChristianBrideIndia #KeralaWedding #PersonalizedInvite #EInviteIndia #ZariInvites`
6. **Reel 6 — Goan Heritage Villa (Christian · Free)**
   - **Caption:** `Azulejo blue tiles, bougainvillea warmth & zero apps for guests to download. Share directly on WhatsApp with a rich preview card. Start FREE at zari.bloomlite.com`
   - **Hashtags:** `#GoanHeritage #IntimateWeddingIndia #SaveTheDateIndia #WhatsAppWeddingCard #DestinationWeddingGoa #ZariInvites`
7. **Reel 7 — Rajputana Jharokha (Hindu)**
   - **Caption:** `Drag the carved sandstone palace doors open — live Haldi, Sangeet & Phere schedule, Day-to-Night ambiance & 6 Indian languages including Hindi & Kannada. ✨ DM "ROYAL" for the link.`
   - **Hashtags:** `#RoyalIndianWedding #UdaipurWedding #HinduWeddingInvite #DigitalWeddingCard #KarnatakaWeddings #InteractiveEInvite #ZariInvites`
8. **Reel 8 — Marigold Courtyard (Hindu)**
   - **Caption:** `Pull the marigold toran down to step into a sunlit courtyard. Complete with a scratch-to-reveal Haldi secret & elder-friendly One-Tap Blessings. 🌼 DM "HALDI" to try it.`
   - **Hashtags:** `#HaldiInvite #MehendiCeremony #MarigoldWedding #SouthIndianWedding #IndianWeddingInspo #EInviteDesign #ZariInvites`
9. **Reel 9 — Golden Phulkari (Sikh)**
   - **Caption:** `Royal navy & saffron velvet curtains parting into an Anand Karaj silk folio — now with a Personal Voice Welcome Note in our ₹999 Concierge Bundle. 💛 DM "SIKH" for the live demo.`
   - **Hashtags:** `#AnandKaraj #SikhWeddingInvite #PhulkariWedding #PunjabiWeddingIndia #ConciergeInvites #LuxuryWeddingIndia #ZariInvites`
10. **Reel 10 — Velvet Noir Soirée (Secular / Cocktail)**
    - **Caption:** `Blow on your screen (or swipe the stardust) to reveal your black-tie cocktail night. Zero audio recorded — pure mobile magic. ✨ DM "VIP" to test the live demo yourself.`
    - **Hashtags:** `#CocktailNightInvite #BlackTieWedding #MumbaiWeddings #BangaloreNightlife #SaveTheDateReel #ModernEInvite #ZariInvites`

---

## 4. Instagram Bio & Highlight Cover Checklist (`@zari_invites`)

### Bio Copy (Ready to Paste)
```text
Zari · Interactive Digital Invitations ✨
Heirloom invites for every Indian culture (EN · HI · UR · KN · TA · TE)
Free starters · Royal ₹599 · Concierge ₹999
👇 Tap a live interactive demo
zari.bloomlite.com/demo
```

### Highlight Covers Checklist (Matte Obsidian `#0B0B0C` + Antique Gold `#C8A24A` Line Icons)
- [ ] **Live Demos** — screen clips linking to `/demo`
- [ ] **Nikah** — Mughal Jaali, Noor-e-Deccan, Pearl Crescent
- [ ] **Christian** — Cathedral, Ivory Lace, Goan Villa
- [ ] **Hindu** — Rajputana, Marigold, Kanjeevaram
- [ ] **Sikh & Jain** — Golden Phulkari, Dilwara Lotus
- [ ] **Pricing** — Free / Classic ₹399 / Royal ₹599 / Concierge ₹999
- [ ] **Reviews** — real host screenshots & WhatsApp reactions

---

## 5. WhatsApp Direct Pitch Templates

### A. Friends & Family (Soft Launch)
> Assalamu Alaikum / Hi [Name]! We just launched **Zari** by Bloomlite Technologies — interactive digital wedding & celebration invitations made for every culture (English, Hindi, Urdu, Kannada, Tamil & Telugu).
> Instead of a plain PDF, guests literally *open* carved palace doors, pull a marigold toran, or blow away stardust — right inside WhatsApp with Maps, RSVP & Calendar built in.
> Try a live demo: https://zari.bloomlite.com/demo
> If anyone in your circle has an upcoming wedding, nikah, engagement, or naming ceremony, we'd love to gift them a Free starter or style a ₹999 Concierge invite!

### B. Wedding Planners & Photographers (Karnataka / India Partner Pitch)
> Hello [Name / Studio], I'm reaching out from **Zari (Bloomlite Technologies)** in Karnataka.
> We build heirloom interactive web invitations tailored for Indian & Gulf weddings (Hindu, Nikah/Walima with Urdu RTL, Christian Chapel, Sikh Anand Karaj & modern soirées) — zero apps for guests to install, personalized `?to=Family+Name` WhatsApp links, live RSVP + CSV export & optional host Voice Welcome Note.
> Live showcase (loads instantly on 4G): https://zari.bloomlite.com/demo
> Happy to share white-label / studio pricing for your 2027 wedding couples! Could I send you 2 custom demo links matching your upcoming weddings?

---

## 6. 5-Minute Post-Deploy Smoke Test Checklist (`https://zari.bloomlite.com`)

1. **[ ] Home & PWA (`/`):** Loads in `<2s` on mobile 4G (`360px–430px`), Matte Obsidian theme locked, rotating crest smooth, Sign-In works via `/__/auth/:path*` proxy, and double-back exit toast works.
2. **[ ] Catalog & Demos (`/templates` & `/demo`):** All **37 templates** render with crisp card previews, tier badges (`10 Free / 14 Classic / 13 Royal`), and aesthetic filters; open `noor-e-deccan-pavilion`, `velvet-noir-soiree`, and `arjun-meera-udaipur` to verify openings, RTL switch, and Chapter Dock.
3. **[ ] Creator & Draft Flow (`/create`):** Create a test invite, check local auto-save banner, save a Draft (`status: 'draft'`), verify it appears in `/account?tab=designs`, and check zero `undefined` Firestore errors.
4. **[ ] Share, OG & VIP Links (`/share/[slug]` & `/dashboard/[slug]`):** Verify `1200×630` WhatsApp OG preview card renders cleanly, test `?to=Sharma+Family` personalized greeting, and test batch WhatsApp link generation on `/dashboard/[slug]`.
5. **[ ] Admin, Concierge & SEO (`/admin`, `/robots.txt`, `/sitemap.xml`):** Non-admin accounts blocked on `/admin` & `/admin/assets`; admin sees Concierge status pills (`brief_received → in_styling → review_sent → approved_live`) & revision counter; `/robots.txt`, `/sitemap.xml`, and a random `/does-not-exist` URL (branded 404) all respond correctly.
