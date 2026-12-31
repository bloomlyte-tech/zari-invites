# Zari — Production Deployment Runbook (Firebase App Hosting)

> **Firebase Project:** `zari-196fa` (`543558174003`)  
> **GitHub Repository:** `https://github.com/zariinvite/zari-invites` (branch: `main`)  
> **Target Domain:** `zari.bloomlite.com`  
> **Firestore Location:** `asia-south1` (Mumbai) · **App Hosting Region:** `asia-southeast1` (Singapore — closest supported region to India)

---

## 1. Pre-Flight Checklist

- Firebase project `zari-196fa` upgraded to **Blaze (pay-as-you-go)** plan.
- Web App `zari-web` registered (`1:543558174003:web:b70f532bd08e497e56aa46`).
- Firebase Console → **Authentication → Sign-in method**: enable **Google** and **Anonymous**.
- `apphosting.yaml` scale-to-zero guardrails confirmed:
  - `minInstances: 0`
  - `maxInstances: 3`
  - `cpu: 1`
  - `memoryMiB: 512`

---

## 2. Connect GitHub Repo to Firebase App Hosting

1. Open [Firebase Console → App Hosting](https://console.firebase.google.com/project/zari-196fa/apphosting).
2. Click **Get started** → connect GitHub account → select **`zariinvite/zari-invites`** (`main` branch, root directory `/`).
3. Choose backend ID **`zari-web`** and primary region **`asia-southeast1` (Singapore)**.
4. Associate the backend with Web App **`zari-web`**.
5. Firebase auto-triggers builds from `main` using `apphosting.yaml` on every push.

---

## 3. Configure Secrets & Public Environment Variables

### Server-Only Secrets (Cloud Secret Manager)
Never prefix these with `NEXT_PUBLIC_`. Run via Firebase CLI:

```bash
# Required for SSR /i/[slug], /api/rsvp, /api/admin/*, and /api/captions/generate
firebase apphosting:secrets:set FIREBASE_SERVICE_ACCOUNT_JSON --project zari-196fa

# Optional Gemini AI features (Paste-to-Fill, AI captions, Venue Watercolor Stylizer)
firebase apphosting:secrets:set GEMINI_API_KEY --project zari-196fa
```

Grant the App Hosting backend access to both secrets when prompted (or run `firebase apphosting:secrets:grantaccess <SECRET_NAME> --backend zari-web --project zari-196fa`).

### Public Env Vars (`apphosting.yaml`)
Add non-secret client config for `BUILD` & `RUNTIME`:
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` (`zari-196fa.firebaseapp.com`)
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID` (`zari-196fa`)
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` (`zari-196fa.firebasestorage.app`)
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` (`543558174003`)
- `NEXT_PUBLIC_FIREBASE_APP_ID` (`1:543558174003:web:b70f532bd08e497e56aa46`)
- `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` (restricted — see Step 6)
- `NEXT_PUBLIC_SITE_URL` (`https://zari.bloomlite.com`)

---

## 4. Deploy Firestore & Storage Security Rules

```bash
firebase deploy --only firestore:rules,storage --project zari-196fa
```

Verify both rule files report **released rules** with zero errors:
- `firestore.rules`: enforces default-deny, owner/admin RLS, immutable `planTier`/`watermarkEnabled`/`aiCreditsUsed`, and `CR-06` optional field bounds.
- `storage.rules`: caps uploads at `<= 512KB` `image/*` under `invites/{uid}/` and owner/admin-only `receipts/{uid}/`.

---

## 5. Bootstrap Admin Access & Initial Config

1. Run the one-time custom-claim bootstrap script locally (reads `FIREBASE_SERVICE_ACCOUNT_JSON` from `.env.local`):
   ```bash
   node scripts/set-admin.mjs your-email@gmail.com
   ```
2. Sign in to **`/admin`** with that Google account (sign out & back in once to refresh custom claims).
3. Inside **Settings & Pricing**:
   - Enter your **Business UPI VPA (`pa`)**, Payee Name (`pn`), and optional MCC (`mc`).
   - Review multi-currency prices (`INR`, `USD`, `AED`, `GBP`).
   - Confirm `aiEnabled` and `aiStylizerEnabled` kill switches match your launch posture (recommended `false` until `GEMINI_API_KEY` is funded and tested).
   - Click **Save App Settings**.

---

## 6. Restrict API Keys & Set Blaze Billing Alerts

1. **Google Cloud Console → APIs & Services → Credentials → `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`:**
   - **Application restrictions:** HTTP referrers → allow `https://zari.bloomlite.com/*`, `https://*.hosted.app/*`, and `http://localhost:3000/*`.
   - **API restrictions:** Restrict strictly to **Maps Embed API** and **Places API (New)**.
2. **Google Cloud Console → Billing → Budgets & Alerts:**
   - Create a monthly budget alert at **₹100–₹500** with email notifications at **50%**, **90%**, and **100%** so unexpected traffic or misconfigured APIs are caught immediately.

---

## 7. Custom Domain (`zari.bloomlite.com`) & Post-Launch Verification

1. **Firebase Console → App Hosting → `zari-web` → Domains → Add custom domain:** `zari.bloomlite.com`.
2. Add the provided `A` / `TXT` DNS records at your domain registrar and wait for TLS certificate provisioning.
3. Add `zari.bloomlite.com` to **Firebase Console → Authentication → Settings → Authorized domains** and re-check `NEXT_PUBLIC_SITE_URL=https://zari.bloomlite.com`.
4. Smoke-test on a real mobile phone:
   - Publish a test invite via `/create` → open `/i/[slug]` (verify 3s opening ceremony, Maps iframe, `.ics`, RSVP).
   - Open `/share/[slug]` → confirm live WhatsApp OG card (`/i/[slug]/opengraph-image`, `1200×630`) renders cleanly in WhatsApp.
   - Verify `/robots.txt`, `/sitemap.xml`, and a random URL returning the Zari-branded 404 page.
   - Check `/admin` rejects non-admin Google accounts with `Unauthorized`.
