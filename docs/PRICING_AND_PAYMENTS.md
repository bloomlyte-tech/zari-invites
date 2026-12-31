# Zari — Pricing Matrix & Payment Architecture

> **Single Dynamic Source:** All prices, currency symbols, active flags, and UPI merchant parameters are read dynamically from Firestore `config/app_settings` (managed in `/admin`). Values below are launch defaults — never hardcode pricing inside client checkout or server unlock logic.

## 1. Four-Tier Product Matrix

| Feature / Limit | **Free** (`₹0`) | **Classic** (`₹399` / `$9`) | **Royal** (`₹599` / `$19`) | **Concierge Bundle** (`₹999` / `$49`) |
| :--- | :--- | :--- | :--- | :--- |
| Creation Mode | Self-serve | Self-serve | Self-serve | **Done-for-you** (intake form) |
| Zari Watermark | Tasteful *"Crafted with Zari"* | Removed | Removed | Removed |
| Themes | Starter themes | All 6+ themes | All 6+ themes | All themes + custom styling |
| Opening Rituals | `wax-envelope` only | All 4 rituals | All 4 rituals | All 4 rituals |
| Sub-Events | Up to **2** | Up to **5** | **Unlimited** | **Unlimited** |
| Photo Uploads | Up to **3** | Up to **10** | Up to **20** | Up to **20+** (curated) |
| Interactive Extras | Countdown, Maps, `.ics` | + `?to=` Personalized Greeting, One-Tap Blessings, Dress Code Swatches | + Day-to-Night slider, Scratch-to-Reveal, Blessings Wall, Song Request, Ambient Music | + Swipeable Story Timeline, Travel & Host Contact Concierge, Voice Welcome Note |
| Caption Studio | Deterministic templates | + Optional AI Caption Writer (**3 credits**) | + AI Caption Writer & **AI Venue Watercolor Stylizer** | Custom-written by Zari team |
| RSVP Capacity | **50** RSVPs | **Unlimited** + CSV export | **Unlimited** + CSV export | **Unlimited** + CSV export |
| Support | Self-serve | Standard | Standard | **Priority WhatsApp support** |
| Link Validity | **30 days** | **6 months** | **1 year** | **1 year** |

### Supported Currencies (`config/app_settings.pricing`)
- `INR` (₹) — Primary launch market (UPI Direct).
- `USD` (`$`), `AED` (`د.إ`), `GBP` (`£`) — Global diaspora expansion (ready for Stripe / Razorpay international).

## 2. Entitlement Enforcement Rules

1. New invitations created by clients always initialize on the server/rules as `planTier: 'free'`, `watermarkEnabled: true`, `aiCreditsUsed: 0`.
2. Limits (sub-events, photos, opening styles, interactive extras, RSVP cap, AI credits, validity window) are enforced both in UI (friendly upgrade prompts) and on server APIs / Firestore rules.
3. Only privileged server code (`POST /api/admin/orders/[orderId]/approve` or future verified payment webhooks) may mutate `planTier`, `watermarkEnabled`, and `expiresAt`.

## 3. Payment Flow (Phase 1: Direct Business UPI + Admin Queue — Live in `US-05`)

Checkout route: `/upgrade/[slug]` (linked from `/share/[slug]` and `/dashboard/[slug]`).
Admin endpoints (all require `Authorization: Bearer <idToken>` with `admin: true` claim):
- `GET`/`PUT /api/admin/settings` — Feature flags, AI kill switches, multi-currency pricing, UPI config & theme visibility
- `GET`/`PATCH /api/admin/orders` — Pending queue + atomic Approve & Unlock transaction
- `GET`/`PATCH /api/admin/concierge` — Concierge request statuses
- `GET`/`PATCH /api/admin/moderation` — Usage KPIs & slug block/unblock

```text
Host clicks "Upgrade" on /dashboard/[slug] or /share/[slug]
   │
   ▼
Server creates orders/{orderId} (status: pending_verification)
using authoritative price & currency from config/app_settings
   │
   ▼
UI renders:
  1. Percent-encoded Business UPI deep link:
     upi://pay?pa={pa}&pn={pn}&am={amount}&cu=INR&tn={orderRef}
     (includes mc param when configured)
  2. Local SVG dynamic QR code (generated client-side from same URI)
   │
   ▼
Host completes payment in UPI app → submits 12-digit UTR number
(optional payment receipt screenshot uploaded to Storage <=250KB WebP)
   │
   ▼
Admin reviews in /admin → Payment Queue
  • Verifies UTR against Business UPI statement
  • Clicks "Approve & Unlock" (1 click)
   │
   ▼
Server transaction atomically:
  1. Marks orders/{orderId}.status = 'approved', sets reviewedBy & reviewedAt
  2. Updates invitations/{slug}.planTier, watermarkEnabled = false, expiresAt
```

### Reject Flow
- Admin sets `status = 'rejected'`; invitation stays on its current tier and host can re-submit a corrected UTR.

### Business UPI Guidelines
- Always use a dedicated **Business VPA** (merchant account, e.g., Bloomlite Technologies), not a personal UPI ID.
- Percent-encode every query parameter in `upi://pay?...` (`encodeURIComponent`), especially `pn` and `tn`.
- Generate QR codes locally as inline SVG — never send merchant URI strings to untrusted third-party QR web APIs.

## 4. Pluggable Gateway Readiness (`paymentMode`)

`config/app_settings.paymentMode` controls the active checkout adapter without redesigning `orders/{orderId}`:
- `upi_direct` — Launch default: Business UPI deep link + local SVG QR + UTR admin queue.
- `razorpay` — Future Indian instant checkout via server-verified webhook signature.
- `stripe` — Future international (`USD`, `AED`, `GBP`) checkout via server-verified webhook signature.

## 5. Concierge Bundle Intake Flow

1. Client submits intake via `/create?mode=concierge` writing to `concierge_orders/{orderId}` (`clientName`, `whatsapp`, `eventDetails`, `referenceImages[]`, `status: 'new'`).
2. Team contacts client via priority WhatsApp, confirms payment via UPI/link, builds and styles the invitation on an assigned theme, and transfers/publishes the live `/i/[slug]` link.
3. Admin tracks progress through `new → in_progress → delivered | cancelled` inside `/admin`.
