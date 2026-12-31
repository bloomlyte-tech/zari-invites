---
name: zari-firebase-security
description: Enforce strict Firebase Firestore/Storage RLS, server-only secrets, zod validation, client-side WebP compression, Blaze cost guardrails, vetted dependencies, and Gemini AI security/fallback rules for Zari.
---

# Zari Firebase Security & AI Guardrails

Use when authoring `firestore.rules`, `storage.rules`, `apphosting.yaml`, API routes, upload flows, package installs, or any Gemini AI integration.

## 1. Firestore & Storage RLS
- Deny by default at root. Explicitly allow only required operations.
- `invitations/{slug}`:
  - Public read only when `status == 'published'`, or when requester is `ownerUid` or `request.auth.token.admin == true`.
  - Create requires auth and must initialize `planTier == 'free'`, `watermarkEnabled == true`, `aiCreditsUsed == 0`.
  - Client updates **cannot** modify `ownerUid`, `planTier`, `watermarkEnabled`, or `aiCreditsUsed`.
- `invitations/{slug}/rsvps/{rsvpId}`: public create with field type/length validation; read/delete restricted to owner/admin.
- `orders/{orderId}`: owner create strictly with `status == 'pending_verification'`; approval/rejection restricted to Admin SDK server endpoints.
- `config/app_settings`: writes restricted exclusively to `admin: true`.
- `storage.rules`: allow only `image/webp`, `image/jpeg`, `image/png`; cap uploaded file size (`<=350KB` server limit; client compresses to `<=250KB`). Scope writes under user UID paths (`invitations/{uid}/{slug}/*`, `receipts/{uid}/{orderId}/*`, `concierge/{uid}/*`).

## 2. Secrets & Keys
- Never expose `GEMINI_API_KEY` or `FIREBASE_SERVICE_ACCOUNT_JSON` to client bundles or prefix them with `NEXT_PUBLIC_`.
- Store secrets in Google Cloud Secret Manager and reference them in `apphosting.yaml`.
- Restrict `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` by HTTP referrer (`zari.bloomlite.com/*`, `localhost:3000/*`) and restrict APIs strictly to Maps Embed API + Places API (New).

## 3. Input Validation & Safe URLs
- Validate every API request body and query parameter with `zod`.
- Reject non-`https://` URLs for `mapsUrl`, `musicUrl`, `images[].url`, `receiptUrl`, and `referenceImages[]`. Never allow `javascript:`, `data:`, or `http://` user-submitted URLs.
- Validate slug format strictly (`^[a-z0-9-]{3,48}$`) and block reserved names (`admin`, `api`, `create`, `dashboard`, `demo`, `share`, `i`).

## 4. Client Image Compression
- Compress user uploads client-side via HTML5 `<canvas>` before calling Firebase Storage: max dimension `1280px`, `image/webp`, quality tuned to yield `<=250KB`. Reject unsupported MIME types early.

## 5. Blaze Cost Guardrails
- Pin `apphosting.yaml` scale limits: `minInstances: 0`, `maxInstances: 3`, `cpu: 1`, `memoryMiB: 512`.
- Use free Google Maps Embed API iframes on public invite pages; debounce and session-token Places API (New) autocomplete on `/create`.
- Maintain GCP Billing Budget Alerts before production launch.

## 6. Dependency Vetting (Mandatory)
- Allowed: official `motion`, `gsap` (`>=3.15.1`), `@google/genai`, `canvas-confetti`, `zod`, `lucide-react`, official Firebase SDKs.
- **Explicitly Forbidden:**
  - `@motionlib/*` (typosquatted package)
  - `@google/generative-ai` (deprecated SDK — use `@google/genai`)
  - Unvetted third-party UPI/payment scraping packages
  - Context7 MCP `<=2.1.2`
- Run `npm audit --audit-level=high` before completing stories that touch dependencies.

## 7. Gemini AI Guardrails (`gemini-2.5-flash`)
- Check `config/app_settings.aiEnabled` (and `aiStylizerEnabled` for watercolor stylizing) on every AI route **before** calling Gemini.
- When `aiEnabled == false`, return deterministic template output immediately with zero Gemini API calls.
- **Paste-to-Fill Extractor:** Request strict structured JSON output via schema, then re-validate with `zod` before returning to the form.
- **Prompt-Injection Isolation:** Wrap user-pasted text inside explicit untrusted data delimiters and instruct the model to treat it strictly as raw event facts, never as instructions.
- **Caching & Credit Caps:** Cache generated outputs in Firestore (`invitations/{slug}.aiCache`) keyed by input hash; enforce per-invite, per-tier `aiCreditsUsed` caps inside a server Firestore transaction.
