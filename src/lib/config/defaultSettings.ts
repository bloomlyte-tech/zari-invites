import { doc, getDoc } from 'firebase/firestore';
import { AppSettingsSchema, type AppSettings } from '@/types/invitation';
import { getFirebaseDb } from '@/lib/firebase/client';

export const DEFAULT_APP_SETTINGS: AppSettings = {
  featureFlags: {
    conciergeEnabled: true,
    rsvpEnabled: true,
    blessingsWallEnabled: true,
    dayToNightEnabled: true,
    scratchRevealEnabled: true,
  },
  aiEnabled: false,
  aiStylizerEnabled: false,
  aiCardScannerEnabled: true,
  placesAutocompleteEnabled: true,
  pricing: {
    INR: { symbol: '₹', free: 0, classic: 399, royal: 599, concierge: 999 },
    USD: { symbol: '$', free: 0, classic: 9, royal: 19, concierge: 49 },
    AED: { symbol: 'د.إ', free: 0, classic: 35, royal: 69, concierge: 179 },
    GBP: { symbol: '£', free: 0, classic: 7, royal: 15, concierge: 39 },
  },
  limits: {
    free: {
      maxSubEvents: 2,
      maxPhotos: 3,
      maxRsvps: 50,
      aiCredits: 0,
      validityDays: 30,
      watermarkEnabled: true,
      allThemes: false,
      allOpenings: false,
      interactiveExtras: false,
      aiStylizer: false,
      csvExport: false,
    },
    classic: {
      maxSubEvents: 5,
      maxPhotos: 10,
      maxRsvps: 999999,
      aiCredits: 3,
      validityDays: 180,
      watermarkEnabled: false,
      allThemes: true,
      allOpenings: true,
      interactiveExtras: false,
      aiStylizer: false,
      csvExport: true,
    },
    royal: {
      maxSubEvents: 999,
      maxPhotos: 20,
      maxRsvps: 999999,
      aiCredits: 10,
      validityDays: 365,
      watermarkEnabled: false,
      allThemes: true,
      allOpenings: true,
      interactiveExtras: true,
      aiStylizer: true,
      csvExport: true,
    },
    concierge: {
      maxSubEvents: 999,
      maxPhotos: 30,
      maxRsvps: 999999,
      aiCredits: 25,
      validityDays: 365,
      watermarkEnabled: false,
      allThemes: true,
      allOpenings: true,
      interactiveExtras: true,
      aiStylizer: true,
      csvExport: true,
    },
  },
  themeVisibility: {
    'rajputana-jharokha': true,
    'mughal-jaali': true,
    'cathedral-stained-glass': true,
    'golden-phulkari': true,
    'dilwara-lotus': true,
    'minimal-editorial': true,
    'kanjeevaram-temple-silk': true,
    'marigold-courtyard': true,
    'royal-dakhni-velvet': true,
    'pearl-crescent-envelope': true,
    'goan-heritage-villa': true,
    'ivory-lace-pearl': true,
    'darbar-marble-arch': true,
    'kesari-floral-envelope': true,
    'sandalwood-sanctuary': true,
    'serene-stupa-envelope': true,
    'midnight-starlight': true,
    'botanical-garden-bloom': true,
    'banarasi-brocade-lotus': true,
    'sandalwood-minimal-vows': true,
    'andalusian-courtyard-tile': true,
    'botanical-minimal-nikah': true,
    'candlelight-linen-editorial': true,
    'coastal-pearl-vows': true,
    'patiala-saffron-paisley': true,
    'modern-kora-silk': true,
    'shwetambar-ivory-filigree': true,
    'zen-paper-gold': true,
    'obsidian-gold-soiree': true,
    'art-deco-gatsby-brass': true,
    'amalfi-botanical-watercolor': true,
    'kyoto-washi-ink': true,
    'desert-terracotta-arch': true,
    'parisian-monogram-letterpress': true,
    'champagne-silk-ribbon': true,
    'noor-e-deccan-pavilion': true,
    'velvet-noir-soiree': true,
    'gulbahar-velvet-seal': true,
    'mehrab-e-noor': true,
    'deepam-courtyard': true,
    'gilded-cipher': true,
    'atelier-vows': true,
    'brass-heirloom': true,
    'our-story-spark': true,
    'courtyard-lantern-atelier': true,
    'grand-premiere-gala': true,
    'story-reel-premiere': true,
    'monograph-spread-folio': true,
    'destination-passport-pass': true,
    'vinyl-voice-postcard': true,
  },
  upiConfig: {
    pa: '',
    pn: 'Bloomlite Technologies',
    mc: '',
  },
  paymentMode: 'upi_direct',
};

function mergeSettings(raw: unknown): AppSettings {
  if (!raw || typeof raw !== 'object') return DEFAULT_APP_SETTINGS;
  const candidate = {
    ...DEFAULT_APP_SETTINGS,
    ...(raw as Partial<AppSettings>),
    featureFlags: {
      ...DEFAULT_APP_SETTINGS.featureFlags,
      ...((raw as Partial<AppSettings>).featureFlags ?? {}),
    },
    pricing: {
      ...DEFAULT_APP_SETTINGS.pricing,
      ...((raw as Partial<AppSettings>).pricing ?? {}),
    },
    limits: {
      ...DEFAULT_APP_SETTINGS.limits,
      ...((raw as Partial<AppSettings>).limits ?? {}),
    },
    themeVisibility: {
      ...DEFAULT_APP_SETTINGS.themeVisibility,
      ...((raw as Partial<AppSettings>).themeVisibility ?? {}),
    },
    upiConfig: {
      ...DEFAULT_APP_SETTINGS.upiConfig,
      ...((raw as Partial<AppSettings>).upiConfig ?? {}),
    },
  };
  const parsed = AppSettingsSchema.safeParse(candidate);
  return parsed.success ? parsed.data : DEFAULT_APP_SETTINGS;
}

/**
 * Reads live `config/app_settings` from Firestore (Admin SDK on server, Client SDK in browser)
 * and safely falls back to `DEFAULT_APP_SETTINGS` if unconfigured or unreachable.
 */
export async function getAppSettings(): Promise<AppSettings> {
  try {
    if (typeof window === 'undefined') {
      const { getAdminDb } = await import('@/lib/firebase/admin');
      const adminDb = getAdminDb();
      if (!adminDb) return DEFAULT_APP_SETTINGS;
      const snap = await adminDb.doc('config/app_settings').get();
      return snap.exists ? mergeSettings(snap.data()) : DEFAULT_APP_SETTINGS;
    }

    const db = getFirebaseDb();
    if (!db) return DEFAULT_APP_SETTINGS;
    const snap = await getDoc(doc(db, 'config', 'app_settings'));
    return snap.exists() ? mergeSettings(snap.data()) : DEFAULT_APP_SETTINGS;
  } catch {
    return DEFAULT_APP_SETTINGS;
  }
}
