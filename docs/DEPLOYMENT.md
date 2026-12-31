# Zari — Production Deployment Runbook (Vercel + Firebase Backend)

> **Frontend & API Hosting:** **Vercel (`bom1` — Mumbai, India)**  
> **Backend:** **Firebase (`zari-196fa` / `asia-south1` — Mumbai)** — Cloud Firestore, Firebase Auth, Firebase Storage  
> **GitHub Repository:** `https://github.com/zariinvite/zari-invites` (branch: `main`)  
> **Production Domain:** `zari.bloomlite.com`  
> **Commercial Hosting Note:** For commercial launch under **Bloomlite Technologies**, upgrade to **Vercel Pro (\$20/mo)** (Vercel Hobby prohibits commercial revenue-generating projects).

---

## 1. Import Repository into Vercel & Confirm Region (`bom1`)

1. Open [Vercel Dashboard → Add New Project](https://vercel.com/new).
2. Import **`zariinvite/zari-invites`** (`main` branch, root directory `/`).
3. Framework Preset is automatically detected as **Next.js** via [`vercel.json`](../vercel.json):
   - `"regions": ["bom1"]` (Mumbai — co-located with `asia-south1` Firestore for minimal latency).
   - `"functions": { "src/app/api/**/*.ts": { "maxDuration": 30 } }` (prevents timeouts on `/api/translate` and Gemini helper routes).
4. Do **not** deploy yet until Environment Variables (Step 3) are added.

---

## 2. Generate `FIREBASE_SERVICE_ACCOUNT_KEY_BASE64`

In **Firebase Console → Project Settings → Service accounts → Generate new private key**, download the service account `.json` file locally. **Never commit this `.json` file to Git.**

Encode it to a single-line Base64 string (eliminates newline & escaping errors on Vercel):

### Windows PowerShell
```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("C:\path\to\zari-196fa-firebase-adminsdk.json")) | Set-Clipboard
```

### macOS / Linux / Bash
```bash
base64 -w 0 /path/to/zari-196fa-firebase-adminsdk.json
# (On macOS: base64 -i /path/to/zari-196fa-firebase-adminsdk.json | tr -d '\n')
```

Delete the downloaded `.json` file from `Downloads/` after pasting the Base64 value into Vercel.

---

## 3. Configure Environment Variables in Vercel

Open **Vercel Project → Settings → Environment Variables** and add for **Production** (and **Preview** as needed):

### Public Firebase Client (`NEXT_PUBLIC_FIREBASE_*`)
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` (`zari-196fa.firebaseapp.com`)
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID` (`zari-196fa`)
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` (`zari-196fa.firebasestorage.app`)
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` (`543558174003`)
- `NEXT_PUBLIC_FIREBASE_APP_ID` (`1:543558174003:web:b70f532bd08e497e56aa46`)
- `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` (`G-3X2DVH123J`)
- `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` *(optional — restrict by HTTP referrer in GCP Console)*

### Server Firebase Admin (Strictly Server-Only)
- `FIREBASE_SERVICE_ACCOUNT_KEY_BASE64` *(paste Base64 output from Step 2 — **never** prefix with `NEXT_PUBLIC_`)*

*(Fallback credential order in [`src/lib/firebase/admin.ts`](../src/lib/firebase/admin.ts): `FIREBASE_SERVICE_ACCOUNT_KEY_BASE64` → `FIREBASE_SERVICE_ACCOUNT_KEY` → `FIREBASE_PROJECT_ID` / `FIREBASE_CLIENT_EMAIL` / `FIREBASE_PRIVATE_KEY` → `applicationDefault()`.)*

### Optional AI (Strictly Server-Only)
- `GEMINI_API_KEY` *(powers `/api/translate`, `/api/captions/generate`, `/api/ai/extract-invite`, `/api/ai/stylize-venue`)*
- `GEMINI_IMAGE_MODEL` *(optional, defaults to `gemini-2.5-flash-image`)*

### Canonical Site URL
- `NEXT_PUBLIC_SITE_URL` (`https://zari.bloomlite.com`)
  - [`src/lib/siteUrl.ts`](../src/lib/siteUrl.ts) automatically falls back to `VERCEL_PROJECT_PRODUCTION_URL` → `VERCEL_URL` → `http://localhost:3000` so `next/og` WhatsApp cards work cleanly on preview deployments too.

---

## 4. Connect Custom Domain (`zari.bloomlite.com`) & Auth Allowlist

1. In **Vercel → Project Settings → Domains**, add **`zari.bloomlite.com`** and configure the DNS `CNAME` / `A` records shown by Vercel at your DNS provider.
2. In **Firebase Console → Authentication → Settings → Authorized domains**, add:
   - `zari.bloomlite.com`
   - your Vercel domain (`*.vercel.app` preview host if testing Google Sign-In on previews)
3. Update **Google Cloud Console → Credentials → `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`** HTTP referrer allowlist to include `https://zari.bloomlite.com/*`, `https://*.vercel.app/*`, and `http://localhost:3000/*` (restricted to **Maps Embed API** & **Places API (New)**).

---

## 5. Deploy Firebase Rules Independently

Vercel hosts only the Next.js app. Deploy Firestore and Storage security rules separately whenever changed:

```bash
firebase deploy --only firestore,storage --project zari-196fa
```

Also keep a **₹100–₹500/month GCP Billing Budget Alert** enabled on `zari-196fa` (50% / 90% / 100%).

---

## 6. Post-Launch Smoke Test

1. Visit `https://zari.bloomlite.com/templates` — verify all **35 templates** and tradition/tier filter pills render cleanly on mobile (`360px–430px`).
2. Create & publish a test invite via `/create` → verify `/i/[slug]` (opening ritual, `next/og` 1200×630 WhatsApp preview via `/share/[slug]`, Maps, `.ics`, RSVP).
3. Verify `/admin` & `/admin/assets` reject non-admin Google accounts and unlock for your `admin: true` account.
4. Check `/robots.txt`, `/sitemap.xml`, and a random URL returning the Zari-branded 404 page.
