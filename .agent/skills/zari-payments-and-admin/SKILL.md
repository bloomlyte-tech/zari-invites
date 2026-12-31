---
name: zari-payments-and-admin
description: Implement Zari Business UPI deep links, local SVG dynamic QR codes, UTR verification queues, server-side plan/watermark enforcement, Firebase admin custom-claim auth, and dynamic multi-currency pricing from config/app_settings.
---

# Zari Payments & Admin Console

Use when building checkout/upgrade flows, `/dashboard/[slug]` billing, `/admin`, `/api/orders/*`, `/api/admin/*`, or `config/app_settings` reads/writes.

## 1. Dynamic Config & Multi-Currency Pricing
- Never hardcode prices, currency symbols, or UPI IDs in UI or API handlers. Always read authoritative values from Firestore `config/app_settings`.
- Support `INR`, `USD`, `AED`, `GBP` pricing maps cleanly; snapshot the server-resolved `amount` and `currency` onto `orders/{orderId}` at creation time.
- Gate optional capabilities (Concierge, AI captions, AI stylizer, Day-to-Night, Scratch-to-Reveal) via `config/app_settings` feature flags and kill switches.

## 2. Business UPI Deep Links & Local QR
- Use a dedicated **Business VPA** (`config/app_settings.upi.pa`), payee name (`pn`), and optional merchant category code (`mc`).
- Percent-encode every query parameter with `encodeURIComponent`:
  ```ts
  const params = new URLSearchParams({
    pa: upi.pa,
    pn: upi.pn,
    am: amount.toFixed(2),
    cu: 'INR',
    tn: `Zari ${planTier.toUpperCase()} ${orderId}`,
  });
  if (upi.mc) params.set('mc', upi.mc);
  const upiUri = `upi://pay?${params.toString().replace(/\+/g, '%20')}`;
  ```
  (Note: replace `+` with `%20` so every UPI app parses spaces cleanly.)
- Render the QR code **locally as SVG** from `upiUri` (e.g., client-side QR matrix generator). Never send payment URIs to external QR image APIs.

## 3. UTR Verification & 1-Click Approve
- New orders always start with `status: 'pending_verification'`.
- Accept user-submitted UTR reference (trimmed, validated format) and optional compressed receipt screenshot (`<=250KB` WebP, `https://` Storage URL).
- On admin **Approve & Unlock**, execute a single server-side Firestore transaction:
  1. Confirm order is still `pending_verification` (idempotent guard).
  2. Mark `orders/{orderId}` as `approved` with `reviewedBy` (admin UID) and `reviewedAt`.
  3. Update `invitations/{slug}`: set `planTier`, `watermarkEnabled: false`, and `expiresAt` matching tier validity (6 months for Classic, 1 year for Royal/Concierge).

## 4. Strict Server-Side Enforcement
- Never trust client-sent `planTier`, `watermarkEnabled`, `amount`, `currency` prices, or `status`.
- Re-check tier entitlements on every privileged mutation (photo count, sub-event count, AI credits, paid opening styles, RSVP limit on Free tier).

## 5. Admin Authentication & Pluggable Gateways
- Protect `/admin` UI **and** every `/api/admin/*` route by verifying Firebase ID token server-side with Admin SDK and checking the custom claim `decodedToken.admin === true`. Return `401` if unauthenticated, `403` if non-admin.
- Never rely on client-side email allowlists or hiding nav buttons for security.
- Route checkout UI via `config/app_settings.paymentMode` (`upi_direct | razorpay | stripe`) so Razorpay/Stripe webhook adapters drop in later without changing order documents.
