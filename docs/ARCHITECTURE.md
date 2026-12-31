# Zari — Technical Architecture

## 1. Technology Stack

| Layer | Choice | Notes |
| :--- | :--- | :--- |
| Framework | Next.js (App Router, TypeScript, Tailwind CSS) | SSR for `/i/[slug]` OG metadata & route handlers for server-only ops |
| Hosting | **Firebase App Hosting (Blaze)** | Configured via `apphosting.yaml` with scale-to-zero |
| Database | **Cloud Firestore** | Native mode; strict RLS via `firestore.rules` |
| Auth | **Firebase Auth** | Google Sign-In (hosts/admin) + Anonymous guest sessions (RSVP/drafts) |
| Storage | **Firebase Storage** | Client-compressed WebP assets (`<=250KB`), strict `storage.rules` |
| Maps | **Google Maps Embed API** (free) + **Places API (New)** | Venue picker on `/create`; free iframe map on `/i/[slug]` |
| Motion & UI | `motion` (official), `gsap` (`>=3.15.1`), `canvas-confetti`, `lucide-react` | GPU-composited properties only; honor `prefers-reduced-motion` |
| Validation | `zod` | Strict runtime schemas on every API route & form (`https://`-only URLs) |
| Optional AI | **Gemini API** (`@google/genai`, `gemini-2.5-flash`) | Gated by `config/app_settings` kill switches; deterministic fallbacks always exist |

> **Disallowed Packages:** Never install `@motionlib/*` (typosquat), deprecated `@google/generative-ai`, unvetted UPI/payment scrapers, or Context7 MCP `<=2.1.2`.

## 2. Application Route Map (Target)

| Route | Access | Purpose |
| :--- | :--- | :--- |
| `/` | Public | Marketing storefront, live theme gallery, pricing matrix |
| `/demo/[themeId]` | Public | Interactive theme sandbox with sample multicultural data |
| `/i/[slug]` | Public | Published guest invitation canvas (`max-w-[430px]`) + RSVP |
| `/i/[slug]/opengraph-image` | Public | Dynamic `next/og` 1200×630 PNG (`<300KB`) for WhatsApp/Instagram |
| `/create` | Auth (Google or Anon) | Self-serve builder, Places picker, WebP uploader, Concierge intake |
| `/dashboard/[slug]` | Owner | Edit draft, track RSVPs, CSV export, manage upgrade/payment |
| `/share/[slug]` | Owner | WhatsApp/Instagram share hub, caption studio (deterministic + AI) |
| `/admin` | Admin claim (`admin: true`) | Feature flags, AI switches, pricing, UPI config, UTR & Concierge queues |
| `/api/rsvp` | Public (rate-limited) | Server-validated RSVP + blessing submission |
| `/api/orders` | Owner | Create upgrade order / submit UTR reference |
| `/api/ai/*` | Owner | Optional Gemini caption, paste-to-fill, venue watercolor stylizer |
| `/api/admin/*` | Admin claim (`admin: true`) | Privileged settings updates & 1-click order approval/unlock |

## 3. Firestore Collections & Document Shapes

### `config/app_settings` (Single Config Document)
Readable by clients (public subset: feature flags, pricing map, visible themes, UPI merchant `pa`/`pn`/`mc`, `paymentMode`); writable only by Admin SDK / `admin: true` claim.

```ts
interface AppSettings {
  featureFlags: {
    conciergeEnabled: boolean;
    rsvpEnabled: boolean;
    blessingsWallEnabled: boolean;
    dayToNightEnabled: boolean;
    scratchRevealEnabled: boolean;
  };
  aiEnabled: boolean;           // Global Gemini kill switch
  aiStylizerEnabled: boolean;   // Venue watercolor stylizer switch
  pricing: Record<'INR' | 'USD' | 'AED' | 'GBP', {
    free: number;
    classic: number;
    royal: number;
    concierge: number;
    symbol: string;
  }>;
  themeVisibility: Record<string, boolean>; // e.g. { "rajputana-jharokha": true, ... }
  upi: {
    pa: string;  // Merchant Business VPA
    pn: string;  // Payee Name (e.g., "Bloomlite Technologies")
    mc: string;  // Merchant Category Code (optional)
  };
  paymentMode: 'upi_direct' | 'razorpay' | 'stripe';
  updatedAt: Timestamp;
  updatedBy: string;
}
```

### `invitations/{slug}`
Slug format: lowercase alphanumeric + hyphens (`^[a-z0-9-]{3,48}$`).

```ts
interface SubEvent {
  id: string;
  title: string;
  dateTimeIso: string;      // UTC ISO 8601
  venueName: string;
  address: string;
  placeId?: string;         // Google Places API (New) ID
  mapsUrl?: string;         // Validated https:// only
  lat?: number;
  lng?: number;
  dressCode?: string;
}

interface Invitation {
  ownerUid: string;
  planTier: 'free' | 'classic' | 'royal' | 'concierge'; // Server-controlled only
  watermarkEnabled: boolean;                            // Server-controlled only
  currency: 'INR' | 'USD' | 'AED' | 'GBP';
  timezone: string;          // IANA TZ e.g. "Asia/Kolkata", "Asia/Dubai", "Europe/London"
  religion: string;          // e.g. "hindu" | "islamic" | "christian" | "sikh" | "jain" | "buddhist" | "secular"
  eventCategory: string;     // e.g. "wedding" | "engagement" | "reception" | "naming" | "anniversary" | "housewarming"
  themeId: string;
  openingStyle: 'wax-envelope' | 'bifold-doors' | 'velvet-curtains' | 'lotus-bloom';
  sacredHeader: string;      // Toggleable key or "none"
  photoOptionalMode: boolean;
  language: string;          // BCP-47 e.g. "en", "hi", "ur", "kn", "ta", "te", "pa", "gu", "bn", "ar"
  isRtl: boolean;
  hostNames: string;
  headline: string;
  subEvents: SubEvent[];
  images: Array<{ url: string; caption?: string; role: 'hero' | 'gallery' | 'stylized_venue' }>;
  interactiveExtras: {
    dayToNightEnabled?: boolean;
    scratchRevealText?: string;
    blessingsWallEnabled?: boolean;
    musicUrl?: string;       // Validated https:// only
  };
  aiCreditsUsed: number;     // Server-incremented only
  aiCache?: Record<string, unknown>; // Cached captions / stylized venue URLs
  status: 'draft' | 'published' | 'archived' | 'expired';
  expiresAt: Timestamp;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

### `invitations/{slug}/rsvps/{rsvpId}`
```ts
interface RsvpEntry {
  guestName: string;
  attending: boolean;
  guestCount: number;        // 1..15 validated via zod
  dietaryNotes?: string;
  blessingMessage?: string;
  createdAt: Timestamp;
}
```

### `orders/{orderId}`
```ts
interface Order {
  slug: string;
  ownerUid: string;
  planTier: 'classic' | 'royal' | 'concierge';
  amount: number;            // Snapshot from config/app_settings on server
  currency: 'INR' | 'USD' | 'AED' | 'GBP';
  paymentMethod: 'upi_direct' | 'razorpay' | 'stripe';
  utrNumber?: string;        // 12-digit UPI reference for manual verification
  receiptUrl?: string;       // Optional uploaded screenshot (https:// Storage URL)
  status: 'pending_verification' | 'approved' | 'rejected';
  reviewedBy?: string;       // Admin UID
  createdAt: Timestamp;
  reviewedAt?: Timestamp;
}
```

### `concierge_orders/{orderId}`
```ts
interface ConciergeOrder {
  clientName: string;
  whatsapp: string;
  eventDetails: string;
  referenceImages: string[]; // Validated https:// Firebase Storage URLs
  assignedTheme?: string;
  status: 'new' | 'in_progress' | 'delivered' | 'cancelled';
  ownerUid?: string;
  slug?: string;
  createdAt: Timestamp;
}
```

## 4. Security Architecture

- **Firestore RLS (`firestore.rules`):**
  - `config/app_settings`: public read (safe config only); write restricted to `request.auth.token.admin == true`.
  - `invitations/{slug}`: public read when `status == 'published'` (plus owner/admin); create requires auth and enforces `planTier == 'free'`, `watermarkEnabled == true`, `aiCreditsUsed == 0`. Updates block client mutation of `planTier`, `watermarkEnabled`, `aiCreditsUsed`, and `ownerUid`.
  - `invitations/{slug}/rsvps/{rsvpId}`: public create (validated fields, size limits, server timestamp); read/delete restricted to invitation owner or admin. Public Blessings Wall reads sanitized projection via server route/view.
  - `orders/{orderId}`: owner create (`status == 'pending_verification'`) & read; approve/reject restricted to server Admin API (`admin: true`).
  - `concierge_orders/{orderId}`: create by authenticated user (incl. anonymous) with payload limits; list/update restricted to admin.
- **Storage RLS (`storage.rules`):**
  - Accept `image/webp`, `image/jpeg`, `image/png` only; enforce `request.resource.size <= 350 * 1024` (client compresses to `<=250KB`).
  - Scope uploads to `invitations/{uid}/{slug}/*`, `receipts/{uid}/{orderId}/*`, `concierge/{uid}/*`.
- **Server-Only Secrets (Secret Manager / `apphosting.yaml`):**
  - `GEMINI_API_KEY` — server routes only; never prefixed with `NEXT_PUBLIC_`.
  - `FIREBASE_SERVICE_ACCOUNT_JSON` — Admin SDK only (or Application Default Credentials inside App Hosting).
- **Client Keys:**
  - `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` — HTTP-referrer-restricted to `zari.bloomlite.com/*` and `localhost:3000/*`; API-restricted to Maps Embed API + Places API (New).
- **Input Validation:** Every API route validates via `zod`; all external URLs require `https://` protocol.
- **AI Guardrails:** Isolate pasted invitation text as untrusted data delimiters, enforce JSON schema output, cache results in `invitations/{slug}`, increment `aiCreditsUsed` server-side in a transaction, and fall back to deterministic templates when `aiEnabled == false`.

## 5. Firebase Blaze Cost Guardrails

- `apphosting.yaml`: `minInstances: 0`, `maxInstances: 3`, `concurrency: 80`, `cpu: 1`, `memoryMiB: 512`.
- **Image Pipeline:** Client-side `<canvas>` resize (max width `1280px`) and WebP encode targeting `<=250KB` prior to Storage upload.
- **Maps Economy:** Use free **Google Maps Embed API** iframes on `/i/[slug]`; invoke **Places API (New)** only on user selection inside `/create` with session tokens and debouncing.
- **Firestore Reads:** Cache `config/app_settings` server-side (short TTL/revalidate) and avoid unbounded listeners on public invite pages.
- **Billing Alerts:** Configure GCP Billing Budget Alerts (e.g., 50%, 80%, 100% thresholds) with email notifications before production launch.
