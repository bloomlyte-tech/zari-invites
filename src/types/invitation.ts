import { z } from 'zod';

/** Strictly permits https:// URLs only (blocks http://, javascript:, data:). */
export const httpsUrlSchema = z
  .string()
  .trim()
  .url()
  .refine((value) => {
    try {
      return new URL(value).protocol === 'https:';
    } catch {
      return false;
    }
  }, 'Only https:// URLs are permitted.');

const RESERVED_SLUGS = new Set([
  'admin',
  'api',
  'create',
  'dashboard',
  'demo',
  'share',
  'i',
  'login',
  'pricing',
]);

export const SlugSchema = z
  .string()
  .trim()
  .regex(/^[a-z0-9-]{3,48}$/, 'Slug must be 3–48 lowercase letters, numbers, or hyphens.')
  .refine((s) => !RESERVED_SLUGS.has(s), 'This slug is reserved.');

export const IanaTimezoneSchema = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .refine((tz) => {
    try {
      Intl.DateTimeFormat(undefined, { timeZone: tz });
      return true;
    } catch {
      return false;
    }
  }, 'Must be a valid IANA timezone identifier.');

export const CurrencyCodeSchema = z.enum(['INR', 'USD', 'AED', 'GBP']);
export type CurrencyCode = z.infer<typeof CurrencyCodeSchema>;

export const PlanTierSchema = z.enum(['signature', 'royal', 'concierge']);
export type PlanTier = z.infer<typeof PlanTierSchema>;

export const OPENING_DURATION_PRESETS = [1500, 2200, 3000, 4000] as const;
export const OpeningDurationSchema = z.union([
  z.literal(1500),
  z.literal(2200),
  z.literal(3000),
  z.literal(4000),
]);
export type OpeningDurationMs = z.infer<typeof OpeningDurationSchema>;

export const DEFAULT_OPENING_DURATION_MS: OpeningDurationMs = 3000;

export const WaxSealColorSchema = z.enum([
  '#5C1423',
  '#B08A3A',
  '#184235',
  '#1B2A4A',
  '#9E4B4B',
  '#1C1C1E',
]);
export type WaxSealColor = z.infer<typeof WaxSealColorSchema>;

export const EnvelopeColorSchema = z.enum([
  '#F7F1E5',
  '#EADBC4',
  '#3B0D19',
  '#DCE3D8',
  '#EAD7D4',
  '#1D222B',
]);
export type EnvelopeColor = z.infer<typeof EnvelopeColorSchema>;

export const OpeningStyleSchema = z.enum([
  'wax-envelope',
  'bifold-doors',
  'velvet-curtains',
  'lotus-bloom',
  'royal-scroll',
  'kolam-trace',
  'veil-lift',
  'celestial-eclipse',
  'palm-fan',
  'diya-ignition',
  'jaali-shadow-sweep',
  'sarovar-ripple',
  'toran-pull',
  'latkan-ribbon-untie',
  'ogee-folio',
  'blow-reveal',
  'seam-glow-envelope',
  'golden-cord-pull',
]);
export type OpeningStyle = z.infer<typeof OpeningStyleSchema>;

export const ReligionCategorySchema = z.enum([
  'hindu',
  'islamic',
  'christian',
  'sikh',
  'jain',
  'buddhist',
  'parsi',
  'secular',
]);
export type ReligionCategory = z.infer<typeof ReligionCategorySchema>;

export const SacredHeaderSchema = z.enum([
  'none',
  'ganesha',
  'om',
  'bismillah',
  'cross',
  'ik-onkar',
  'lotus',
  'botanical',
]);
export type SacredHeader = z.infer<typeof SacredHeaderSchema>;

export const PaymentModeSchema = z.enum(['upi_direct', 'razorpay', 'stripe']);
export type PaymentMode = z.infer<typeof PaymentModeSchema>;

export const TierPricingSchema = z.object({
  symbol: z.string().min(1).max(8),
  signature: z.number().nonnegative(),
  royal: z.number().nonnegative(),
  concierge: z.number().nonnegative(),
});

export const TierLimitsSchema = z.object({
  maxSubEvents: z.number().int().min(1), // use large int (e.g. 999) for unlimited
  maxPhotos: z.number().int().min(0),
  maxRsvps: z.number().int().min(1),
  aiCredits: z.number().int().min(0),
  validityDays: z.number().int().min(1),
  watermarkEnabled: z.boolean(),
  allThemes: z.boolean(),
  allOpenings: z.boolean(),
  interactiveExtras: z.boolean(),
  aiStylizer: z.boolean(),
  csvExport: z.boolean(),
});

export const AppSettingsSchema = z.object({
  featureFlags: z.object({
    conciergeEnabled: z.boolean(),
    rsvpEnabled: z.boolean(),
    blessingsWallEnabled: z.boolean(),
    dayToNightEnabled: z.boolean(),
    scratchRevealEnabled: z.boolean(),
  }),
  aiEnabled: z.boolean(),
  aiStylizerEnabled: z.boolean(),
  aiCardScannerEnabled: z.boolean().default(true).optional(),
  placesAutocompleteEnabled: z.boolean(),
  pricing: z.object({
    INR: TierPricingSchema,
    USD: TierPricingSchema,
    AED: TierPricingSchema,
    GBP: TierPricingSchema,
  }),
  limits: z.object({
    signature: TierLimitsSchema,
    royal: TierLimitsSchema,
    concierge: TierLimitsSchema,
  }),
  themeVisibility: z.record(z.string(), z.boolean()),
  upiConfig: z.object({
    pa: z.string().trim().max(120),
    pn: z.string().trim().max(120),
    mc: z.string().trim().max(16).default(''),
  }),
  paymentMode: PaymentModeSchema,
  ui: z.record(z.string(), z.unknown()).optional(),
});
export type AppSettings = z.infer<typeof AppSettingsSchema>;

export const SubEventSchema = z.object({
  id: z.string().trim().min(1).max(64),
  title: z.string().trim().min(1).max(120),
  dateIso: z.string().trim().min(1).max(40),
  startTime: z.string().trim().min(1).max(20),
  endTime: z.string().trim().max(20).optional(),
  venueName: z.string().trim().min(1).max(160),
  address: z.string().trim().min(1).max(320),
  placeId: z.string().trim().max(200).optional(),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
  mapUrl: httpsUrlSchema.optional(),
  dressCode: z.string().trim().max(120).optional(),
  dressCodeColors: z
    .array(z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Hex color required'))
    .max(6)
    .optional(),
  side: z.enum(['bride', 'groom', 'both']).optional(),
});
export type SubEvent = z.infer<typeof SubEventSchema>;

export const StoryMilestoneSchema = z.object({
  title: z.string().trim().min(1).max(80),
  date: z.string().trim().max(40).optional(),
  note: z.string().trim().min(1).max(280),
});
export type StoryMilestone = z.infer<typeof StoryMilestoneSchema>;

export const TravelConciergeSchema = z.object({
  nearestTransit: z.string().trim().max(180).optional(),
  stayNote: z.string().trim().max(240).optional(),
  hostContactName: z.string().trim().max(100).optional(),
  hostPhone: z.string().trim().max(24).optional(),
  hostWhatsapp: z.string().trim().max(24).optional(),
});
export type TravelConcierge = z.infer<typeof TravelConciergeSchema>;

export const InteractiveExtrasSchema = z.object({
  dayNightSlider: z.boolean().default(false),
  scratchCardText: z.string().trim().max(160).optional(),
  confettiPreset: z.enum(['gold-ivory', 'royal-burgundy', 'emerald-gold', 'minimal']).default('gold-ivory'),
  blessingsWallEnabled: z.boolean().default(true),
  rsvpEnabled: z.boolean().default(true),
  festiveCrackersEnabled: z.boolean().default(false).optional(),
  triviaQuestion: z.string().trim().max(160).optional(),
  triviaOptions: z.array(z.string().trim().max(80)).max(4).optional(),
  triviaCorrectIndex: z.number().int().min(0).max(3).optional(),
  musicTrack: httpsUrlSchema.optional(),
});
export type InteractiveExtras = z.infer<typeof InteractiveExtrasSchema>;

export const InvitationStatusSchema = z.enum([
  'draft',
  'pending_payment',
  'published',
  'blocked',
  'archived',
]);
export type InvitationStatus = z.infer<typeof InvitationStatusSchema>;

export const PaymentStatusSchema = z.enum(['unpaid', 'pending_verification', 'paid']);
export type PaymentStatus = z.infer<typeof PaymentStatusSchema>;

export const PostEventModeSchema = z.enum(['thank-you', 'keepsake-album', 'anniversary']);
export type PostEventMode = z.infer<typeof PostEventModeSchema>;

export const PostEventConfigSchema = z.object({
  enabled: z.boolean().optional(),
  mode: PostEventModeSchema.default('thank-you'),
  title: z.string().trim().max(120).optional(),
  note: z.string().trim().max(500).optional(),
  albumUrl: httpsUrlSchema.optional(),
  thankYouVoiceUrl: httpsUrlSchema.optional(),
});
export type PostEventConfig = z.infer<typeof PostEventConfigSchema>;

export const TranslatedInvitePayloadSchema = z.object({
  headline: z.string().trim().max(240).optional(),
  greetingLine: z.string().trim().max(240).optional(),
  scratchCardText: z.string().trim().max(200).optional(),
  subEvents: z
    .array(
      z.object({
        id: z.string().trim().max(64),
        title: z.string().trim().max(140),
        venueName: z.string().trim().max(180),
        dressCode: z.string().trim().max(160).optional(),
      })
    )
    .max(20)
    .optional(),
  storyMilestones: z
    .array(
      z.object({
        title: z.string().trim().max(100),
        note: z.string().trim().max(320),
      })
    )
    .max(10)
    .optional(),
  travelConcierge: z
    .object({
      nearestTransit: z.string().trim().max(220).optional(),
      stayNote: z.string().trim().max(280).optional(),
    })
    .optional(),
});
export type TranslatedInvitePayload = z.infer<typeof TranslatedInvitePayloadSchema>;

export const InvitationSchema = z.object({
  slug: SlugSchema,
  ownerUid: z.string().trim().min(1).max(128),
  planTier: PlanTierSchema.nullable().default(null),
  watermarkEnabled: z.boolean().default(false),
  currency: CurrencyCodeSchema.default('INR'),
  timezone: IanaTimezoneSchema.default('Asia/Kolkata'),
  religion: ReligionCategorySchema.default('secular'),
  eventCategory: z.string().trim().min(1).max(60),
  themeId: z.string().trim().min(1).max(64),
  openingStyle: OpeningStyleSchema.default('wax-envelope'),
  openingDurationMs: OpeningDurationSchema.optional(),
  waxSealColor: WaxSealColorSchema.optional(),
  envelopeColor: EnvelopeColorSchema.optional(),
  sacredHeader: SacredHeaderSchema.default('none'),
  verseId: z.string().trim().max(64).optional(),
  customVerseText: z.string().trim().max(280).optional(),
  customVerseTranslation: z.string().trim().max(280).optional(),
  photoOptionalMode: z.boolean().default(true),
  language: z.string().trim().min(2).max(16).default('en'),
  isRtl: z.boolean().default(false),
  hostNames: z.string().trim().min(1).max(160),
  headline: z.string().trim().min(1).max(180),
  greetingLine: z.string().trim().max(240).default(''),
  heroImageUrl: httpsUrlSchema.optional(),
  galleryUrls: z.array(httpsUrlSchema).max(20).default([]),
  subEvents: z.array(SubEventSchema).min(1).max(20),
  interactiveExtras: InteractiveExtrasSchema.default({
    dayNightSlider: false,
    confettiPreset: 'gold-ivory',
    blessingsWallEnabled: true,
    rsvpEnabled: true,
  }),
  aiCreditsUsed: z.number().int().min(0).default(0),
  storyMilestones: z.array(StoryMilestoneSchema).max(10).optional(),
  travelConcierge: TravelConciergeSchema.optional(),
  voiceWelcomeUrl: httpsUrlSchema.optional(),
  voiceNoteUrl: httpsUrlSchema.optional(),
  customMonogram: z.string().trim().max(8).optional(),
  customMonogramUrl: httpsUrlSchema.optional(),
  enableScratchReveal: z.boolean().optional(),
  weddingHashtag: z
    .string()
    .trim()
    .max(14)
    .regex(/^#[A-Za-z0-9_]{1,13}$/, 'Hashtag must start with # followed by 1–13 letters or numbers.')
    .optional(),
  whatsappGroupUrl: z
    .string()
    .trim()
    .max(300)
    .regex(
      /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9_-]+(\?.*)?$/,
      'Only https://chat.whatsapp.com/... invite links are permitted.'
    )
    .optional(),
  translations: z
    .object({
      en: TranslatedInvitePayloadSchema.optional(),
      hi: TranslatedInvitePayloadSchema.optional(),
      ur: TranslatedInvitePayloadSchema.optional(),
      kn: TranslatedInvitePayloadSchema.optional(),
      ta: TranslatedInvitePayloadSchema.optional(),
      te: TranslatedInvitePayloadSchema.optional(),
    })
    .optional(),
  status: InvitationStatusSchema.default('draft'),
  paymentStatus: PaymentStatusSchema.optional(),
  isPaused: z.boolean().optional(),
  publishedAt: z.string().datetime().optional(),
  archivedAt: z.string().datetime().optional(),
  postEvent: PostEventConfigSchema.optional(),
  createdAt: z.string().datetime(),
  expiresAt: z.string().datetime(),
});
export type Invitation = z.infer<typeof InvitationSchema>;

export const WishRecipientSchema = z.enum(['both', 'bride', 'groom']);
export type WishRecipient = z.infer<typeof WishRecipientSchema>;

export const RsvpSchema = z
  .object({
    guestName: z.string().trim().min(1).max(100),
    attending: z.boolean(),
    guestCount: z.number().int().min(0).max(20),
    dietaryNotes: z.string().trim().max(240).optional(),
    blessingMessage: z.string().trim().max(500).optional(),
    wishRecipient: WishRecipientSchema.optional(),
    songRequest: z.string().trim().max(120).optional(),
    honeypot: z.string().max(0).optional(),
    createdAt: z.string().datetime().optional(),
  })
  .refine((data) => !data.attending || data.guestCount >= 1, {
    message: 'Please select at least 1 guest.',
    path: ['guestCount'],
  });
export type RsvpEntry = z.infer<typeof RsvpSchema>;

export const OrderStatusSchema = z.enum(['pending_verification', 'approved', 'rejected']);
export type OrderStatus = z.infer<typeof OrderStatusSchema>;

export const OrderSchema = z.object({
  slug: SlugSchema,
  ownerUid: z.string().trim().min(1).max(128),
  planTier: z.enum(['royal', 'concierge']),
  amount: z.number().nonnegative(),
  currency: CurrencyCodeSchema,
  paymentMethod: PaymentModeSchema,
  utrNumber: z.string().trim().min(6).max(32).optional(),
  receiptUrl: httpsUrlSchema.optional(),
  status: OrderStatusSchema.default('pending_verification'),
  reviewedBy: z.string().trim().max(128).optional(),
  createdAt: z.string().datetime(),
  reviewedAt: z.string().datetime().optional(),
});
export type Order = z.infer<typeof OrderSchema>;

export const ConciergeStatusSchema = z.enum([
  'brief_received',
  'in_styling',
  'review_sent',
  'approved_live',
  // Legacy statuses kept for backward compatibility
  'new',
  'in_progress',
  'delivered',
  'cancelled',
]);
export type ConciergeStatus = z.infer<typeof ConciergeStatusSchema>;

export const ConciergeOrderSchema = z.object({
  clientName: z.string().trim().min(1).max(120),
  whatsapp: z.string().trim().min(7).max(24),
  eventDetails: z.string().trim().min(10).max(2000),
  referenceImages: z.array(httpsUrlSchema).max(10).default([]),
  assignedTheme: z.string().trim().max(64).optional(),
  status: ConciergeStatusSchema.default('brief_received'),
  revisionsUsed: z.number().int().min(0).max(10).optional(),
  voiceNoteUrl: httpsUrlSchema.optional(),
  customMonogram: z.string().trim().max(8).optional(),
  customMonogramUrl: httpsUrlSchema.optional(),
  ownerUid: z.string().trim().max(128).optional(),
  slug: SlugSchema.optional(),
  createdAt: z.string().datetime(),
});
export type ConciergeOrder = z.infer<typeof ConciergeOrderSchema>;
