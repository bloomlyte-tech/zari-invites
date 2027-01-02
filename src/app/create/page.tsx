'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, Suspense } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  onAuthStateChanged,
  signInAnonymously,
  type User,
} from 'firebase/auth';
import { collection, doc, getDoc, getDocs, setDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  Home,
  Lock,
  MessageCircle,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  DEFAULT_OPENING_DURATION_MS,
  InvitationSchema,
  OPENING_DURATION_PRESETS,
  type AppSettings,
  type Invitation,
  type OpeningDurationMs,
  type OpeningStyle,
  type PlanTier,
  type PostEventMode,
  type ReligionCategory,
  type SacredHeader,
  type SubEvent,
} from '@/types/invitation';
import { getFirebaseAuth, getFirebaseDb, getFirebaseStorage } from '@/lib/firebase/client';
import { completeGoogleRedirect, signInWithGoogleSmart } from '@/lib/firebase/googleAuth';
import { isTriviaTheme } from '@/lib/themes/miniGames';
import { stripUndefined } from '@/lib/firebase/sanitize';
import { toFriendlyError } from '@/lib/utils/error-message';
import { THEME_REGISTRY, getThemeConfig } from '@/lib/themes/registry';
import { getDictionary, SUPPORTED_LOCALES, type LocaleCode } from '@/lib/i18n';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { getPlanCapabilities } from '@/lib/config/planFeatures';
import { TIER_RANK } from '@/lib/config/pricingPlans';
import { formatDisplayTimezone, formatPrettyEventDate, getTodayInTimezone, isEventDatePast } from '@/lib/utils/eventDate';
import { compressImageToWebP } from '@/lib/media/compressImage';
import { DEFAULT_APP_SETTINGS, getAppSettings } from '@/lib/config/defaultSettings';
import { formatCurrencyPrice } from '@/lib/payments/upi';
import { getDisplayHost } from '@/lib/siteUrl';
import { getVersesForReligion } from '@/lib/verses/registry';
import { VenuePicker } from '@/components/create/VenuePicker';
import {
  PasteToFillDrawer,
  VenueStylizerButton,
  type ExtractedInviteData,
} from '@/components/create/AiAssistPanel';
import { CardReaderBox, type ParsedCardData } from '@/components/create/CardReaderBox';
import { LiveMiniCardPreview } from '@/components/create/LiveMiniCardPreview';
import { LiveEditStudio } from '@/components/create/LiveEditStudio';
import { DressCodeSwatchPicker } from '@/components/create/DressCodeSwatchPicker';
import {
  ENVELOPE_COLOR_SWATCHES,
  ENVELOPE_HEX_LIST,
  WAX_SEAL_HEX_LIST,
  WAX_SEAL_SWATCHES,
  type EnvelopeColor,
  type WaxSealColor,
} from '@/components/openings/stationerySwatches';
import { TemplateCardPreview } from '@/components/themes/TemplateCardPreview';
import { ShimmerButton } from '@/components/ui/ShimmerButton';
import { PortalThemeToggle, usePortalTheme } from '@/components/providers/ThemeProvider';
import { ZariBrandMark } from '@/components/ui/ZariBrandMark';
import { ZariSelect } from '@/components/ui/ZariSelect';
import { SacredHeaderMark } from '@/components/invite/SacredHeaderMark';
import { MonogramCrest } from '@/components/invite/MonogramCrest';
import { OpeningStage } from '@/components/invite/OpeningStage';
import { ScrollStory } from '@/components/invite/ScrollStory';
import { RoyalTouchSparkles } from '@/components/invite/experience/RoyalTouchSparkles';

const RELIGION_OPTIONS: Array<{ id: ReligionCategory; label: string; greeting: string; headers: SacredHeader[] }> = [
  { id: 'secular', label: 'Pan-Indian / Secular', greeting: 'With warm wishes and joy', headers: ['none', 'botanical'] },
  { id: 'hindu', label: 'Hindu', greeting: 'With the blessings of our families', headers: ['none', 'botanical', 'ganesha', 'om', 'lotus'] },
  { id: 'islamic', label: 'Islamic', greeting: 'With the blessings of our families', headers: ['none', 'botanical', 'bismillah'] },
  { id: 'christian', label: 'Christian', greeting: 'Together with our families, in gratitude', headers: ['none', 'botanical', 'cross'] },
  { id: 'sikh', label: 'Sikh', greeting: 'With gratitude and family blessings', headers: ['none', 'botanical', 'ik-onkar'] },
  { id: 'jain', label: 'Jain', greeting: 'With love and blessings of our elders', headers: ['none', 'botanical', 'lotus'] },
  { id: 'buddhist', label: 'Buddhist', greeting: 'In peace, love, and shared joy', headers: ['none', 'botanical', 'lotus'] },
  { id: 'parsi', label: 'Parsi', greeting: 'With love, warmth, and family blessings', headers: ['none', 'botanical'] },
];

const EVENT_TYPES = [
  'Wedding Celebration',
  'Engagement',
  'Nikah & Walima',
  'Anand Karaj',
  'Holy Matrimony',
  'Reception',
  'Naming Ceremony',
  'Anniversary',
  'Housewarming',
  'Birthday',
];

const NON_WEDDING_EVENTS = new Set(['Housewarming', 'Naming Ceremony', 'Birthday']);

const AUTOSAVE_KEY = 'zari_create_autosave_v1';

interface AutoSaveSnapshot {
  savedAt: string;
  step: number;
  themeId: string;
  openingStyle: OpeningStyle;
  openingDurationMs?: OpeningDurationMs;
  waxSealColor?: WaxSealColor;
  envelopeColor?: EnvelopeColor;
  religion: ReligionCategory;
  eventCategory: string;
  language: LocaleCode;
  sacredHeader: SacredHeader;
  photoOptionalMode: boolean;
  brideName: string;
  groomName: string;
  groomFirst: boolean;
  headline: string;
  greetingLine: string;
  verseId: string;
  customVerseText: string;
  customVerseTranslation: string;
  timezoneOverride: string | null;
  subEvents: SubEvent[];
  dayNightSlider: boolean;
  scratchCardText: string;
  blessingsWallEnabled: boolean;
  rsvpEnabled: boolean;
  festiveCrackersEnabled: boolean;
  slug: string;
  slugTouched: boolean;
}

const COMMON_TIMEZONES = [
  'Asia/Kolkata',
  'Asia/Dubai',
  'Europe/London',
  'America/New_York',
  'America/Los_Angeles',
  'Asia/Singapore',
  'Australia/Sydney',
];

const HAS_CONCIERGE_TEMPLATES_CREATE = THEME_REGISTRY.some((t) => t.requiredTier === 'concierge');

const AESTHETIC_CHIPS = [
  { id: 'all', label: 'All' },
  { id: 'signature', label: 'Signature' },
  { id: 'festive-royal', label: 'Royal' },
  ...(HAS_CONCIERGE_TEMPLATES_CREATE ? ([{ id: 'concierge', label: 'Concierge' }] as const) : []),
  { id: 'heritage-arch', label: 'Heritage' },
  { id: 'botanical-floral', label: 'Floral' },
  { id: 'silk-velvet', label: 'Silk' },
  { id: 'minimal-modern', label: 'Minimal' },
  { id: 'coastal-garden', label: 'Coastal' },
] as const;

type CreateAestheticId = (typeof AESTHETIC_CHIPS)[number]['id'];

function matchCreateAesthetic(t: ReturnType<typeof getThemeConfig>, id: CreateAestheticId): boolean {
  if (id === 'all') return true;
  if (id === 'signature') return t.requiredTier === 'signature';
  if (id === 'concierge') return t.requiredTier === 'concierge';
  const hay = `${t.id} ${t.name} ${t.subtitle} ${t.motifLabel}`.toLowerCase();
  if (id === 'heritage-arch') return /arch|jharokha|jaali|cathedral|temple|sanctuary|stupa|courtyard/.test(hay);
  if (id === 'botanical-floral') return /floral|flower|marigold|lotus|botanical|rose|olive|blossom/.test(hay);
  if (id === 'silk-velvet') return /silk|velvet|phulkari|brocade|kanjeevaram|kora|ribbon|latkan/.test(hay);
  if (id === 'minimal-modern') return /minimal|editorial|linen|washi|letterpress|pearl|obsidian|starlight|deco/.test(hay);
  if (id === 'coastal-garden') return /coastal|goan|amalfi|garden|villa|terracotta|desert/.test(hay);
  return t.requiredTier === 'royal';
}

const OPENINGS: Array<{ id: OpeningStyle; label: string; badge?: string }> = [
  { id: 'wax-envelope', label: 'Wax-Seal Envelope' },
  { id: 'golden-cord-pull', label: 'Golden Cord-Pull', badge: 'Interactive' },
  { id: 'toran-pull', label: 'Marigold Toran Pull' },
  { id: 'palm-fan', label: 'Palm Fan Folio' },
  { id: 'diya-ignition', label: 'Diya Wick Ignition', badge: 'Royal' },
  { id: 'jaali-shadow-sweep', label: 'Backlit Jaali Shadow Sweep', badge: 'Royal' },
  { id: 'bifold-doors', label: 'Carved Bi-Fold Doors', badge: 'Royal' },
  { id: 'velvet-curtains', label: 'Velvet Curtains', badge: 'Royal' },
  { id: 'lotus-bloom', label: 'Lotus Bloom', badge: 'Royal' },
  { id: 'sarovar-ripple', label: 'Sarovar Dawn Ripple', badge: 'Royal' },
  { id: 'royal-scroll', label: 'Royal Scroll', badge: 'Royal' },
  { id: 'kolam-trace', label: 'Kolam Trace Mandala', badge: 'Royal' },
  { id: 'veil-lift', label: 'Sheer Veil Lift', badge: 'Royal' },
  { id: 'celestial-eclipse', label: 'Celestial Eclipse', badge: 'Royal' },
];

const SACRED_LABELS: Record<SacredHeader, string> = {
  none: 'None / Minimal',
  botanical: 'Botanical Ornament',
  ganesha: 'Ganesha Motif',
  om: 'Om (ॐ)',
  bismillah: 'Bismillah (Unicode)',
  cross: 'Minimal Cross',
  'ik-onkar': 'Ik Onkar (ੴ)',
  lotus: 'Lotus Emblem',
};

function sanitizeSlugInput(raw: string): string {
  return raw
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

function slugifyHostNames(names: string, firstEventDateIso?: string): string {
  const base = sanitizeSlugInput(names).slice(0, 32).replace(/-+$/g, '');
  const yearMatch = /^(\d{4})/.exec((firstEventDateIso ?? '').trim());
  const year = yearMatch ? yearMatch[1] : String(new Date().getFullYear());
  return `${base || 'celebration'}-${year}`;
}

function CreatorWizardInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLanguage();
  const { theme: portalTheme } = usePortalTheme();
  const initialThemeParam = searchParams.get('template') ?? searchParams.get('theme');
  const editSlugParam = (searchParams.get('edit') ?? searchParams.get('draft') ?? '').trim().toLowerCase();
  const hasValidTemplateParam = Boolean(
    initialThemeParam && THEME_REGISTRY.some((t) => t.id === initialThemeParam)
  );
  const initialTheme = hasValidTemplateParam ? String(initialThemeParam) : 'minimal-editorial';
  const [liveEditMode, setLiveEditMode] = useState(
    () => searchParams.get('mode') === 'live'
  );

  const toggleLiveEditMode = (enable: boolean) => {
    setLiveEditMode(enable);
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (enable) url.searchParams.set('mode', 'live');
    else url.searchParams.delete('mode');
    window.history.replaceState(null, '', url.pathname + url.search);
  };

  const [step, setStep] = useState(hasValidTemplateParam || editSlugParam ? 2 : 1);
  const [user, setUser] = useState<User | null>(null);
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [editLoadedSlug, setEditLoadedSlug] = useState<string | null>(null);
  const [editingMeta, setEditingMeta] = useState<{
    slug: string;
    status: Invitation['status'];
    planTier: PlanTier | null;
    watermarkEnabled: boolean;
    paymentStatus?: Invitation['paymentStatus'];
    isPaused?: boolean;
    publishedAt?: string;
    createdAt: string;
    expiresAt: string;
  } | null>(null);
  const [authToast, setAuthToast] = useState('');
  const [pickerHighlight, setPickerHighlight] = useState(false);
  const pickerRef = useRef<HTMLDivElement | null>(null);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [previewSession, setPreviewSession] = useState(0);
  const [previewStageOpen, setPreviewStageOpen] = useState(false);
  const [previewSound, setPreviewSound] = useState(false);
  const [previewLocale, setPreviewLocale] = useState<LocaleCode>('en');
  const [savedTimestamps, setSavedTimestamps] = useState<{ slug: string; createdAt: string; expiresAt: string } | null>(null);
  const [customRituals, setCustomRituals] = useState<Array<{ slug: string; name: string; baseType: string; hintLabel: string }>>([]);

  // Step 1
  const matchedTheme = getThemeConfig(initialTheme);
  const [religion, setReligion] = useState<ReligionCategory>(matchedTheme.tradition);
  const [eventCategory, setEventCategory] = useState('Wedding Celebration');
  const [themeId, setThemeId] = useState(initialTheme);
  const [openingStyle, setOpeningStyle] = useState<OpeningStyle>(matchedTheme.defaultOpening);
  const [openingDurationMs, setOpeningDurationMs] = useState<OpeningDurationMs>(DEFAULT_OPENING_DURATION_MS);
  const [waxSealColor, setWaxSealColor] = useState<WaxSealColor | undefined>(undefined);
  const [envelopeColor, setEnvelopeColor] = useState<EnvelopeColor | undefined>(undefined);
  const [language, setLanguage] = useState<LocaleCode>('en');
  const [sacredHeader, setSacredHeader] = useState<SacredHeader>('none'); // Opt-in default
  const [photoOptionalMode, setPhotoOptionalMode] = useState(true);
  const [aestheticFilter, setAestheticFilter] = useState<CreateAestheticId>('all');

  // Step 2 (slim 1-line Auto-Fill selector + clean editorial single-surface cards)
  const [autoFillMode, setAutoFillMode] = useState<'scan' | 'json' | 'manual'>('manual');
  const [openAccordion, setOpenAccordion] = useState<'names' | 'scan' | 'copy' | 'events'>('names');
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [brideName, setBrideName] = useState('');
  const [groomName, setGroomName] = useState('');
  const [groomFirst, setGroomFirst] = useState(false);
  const [lockedPrefillNotice, setLockedPrefillNotice] = useState<'royal' | null>(null);
  const isNonWedding = NON_WEDDING_EVENTS.has(eventCategory);
  const hostNames = useMemo(() => {
    const a = brideName.trim();
    const b = groomName.trim();
    if (!a && !b) return '';
    if (!a) return b;
    if (!b) return a;
    return groomFirst ? `${b} & ${a}` : `${a} & ${b}`;
  }, [brideName, groomName, groomFirst]);
  const [headline, setHeadline] = useState('With the blessings of our families, we warmly invite you to celebrate with us.');
  const [greetingLine, setGreetingLine] = useState('');
  const [verseId, setVerseId] = useState('none');
  const [customVerseText, setCustomVerseText] = useState('');
  const [customVerseTranslation, setCustomVerseTranslation] = useState('');
  const detectedTimezone = useSyncExternalStore(
    () => () => {},
    () => {
      try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
      } catch {
        return 'Asia/Kolkata';
      }
    },
    () => 'Asia/Kolkata'
  );
  const [timezoneOverride, setTimezoneOverride] = useState<string | null>(null);
  const timezone = timezoneOverride ?? detectedTimezone;
  const [subEvents, setSubEvents] = useState<SubEvent[]>([
    {
      id: 'main-event',
      title: 'Ceremony',
      dateIso: '2027-02-14',
      startTime: '18:00',
      venueName: '',
      address: '',
      dressCode: '',
      dressCodeColors: ['#FAF6F0', '#C8A24A'],
    },
  ]);

  // Step 3
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [previousGalleryUrls, setPreviousGalleryUrls] = useState<string[] | null>(null);
  const [aiFlags, setAiFlags] = useState({ aiEnabled: false, aiStylizerEnabled: false, aiCardScannerEnabled: true });
  const [pricingConfig, setPricingConfig] = useState<AppSettings['pricing']>(DEFAULT_APP_SETTINGS.pricing);
  const [limitsConfig, setLimitsConfig] = useState<AppSettings['limits']>(DEFAULT_APP_SETTINGS.limits);
  const [themeVisibility, setThemeVisibility] = useState<Record<string, boolean>>({});
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState('');
  const [dayNightSlider, setDayNightSlider] = useState(false);
  const [scratchCardText, setScratchCardText] = useState('');
  const [blessingsWallEnabled, setBlessingsWallEnabled] = useState(true);
  const [rsvpEnabled, setRsvpEnabled] = useState(true);
  const [festiveCrackersEnabled, setFestiveCrackersEnabled] = useState(false);
  const [triviaQuestion, setTriviaQuestion] = useState('');
  const [triviaOptions, setTriviaOptions] = useState<[string, string, string]>(['', '', '']);
  const [triviaCorrectIndex, setTriviaCorrectIndex] = useState<number>(1);
  const [voiceNoteUrl, setVoiceNoteUrl] = useState('');
  const [voiceUploading, setVoiceUploading] = useState(false);
  const [voiceMsg, setVoiceMsg] = useState('');
  const [customMonogram, setCustomMonogram] = useState('');
  const [enableScratchReveal, setEnableScratchReveal] = useState(false);
  const [weddingHashtag, setWeddingHashtag] = useState('');
  const [whatsappGroupUrl, setWhatsappGroupUrl] = useState('');

  // CR-43: Post-Event Thank You & Keepsake Mode state
  const [postEventMode, setPostEventMode] = useState<PostEventMode>('thank-you');
  const [postEventTitle, setPostEventTitle] = useState('');
  const [postEventNote, setPostEventNote] = useState('');
  const [postEventAlbumUrl, setPostEventAlbumUrl] = useState('');

  const isConciergeMode =
    searchParams.get('tier') === 'concierge' ||
    searchParams.get('plan') === 'concierge' ||
    editingMeta?.planTier === 'concierge';

  const activeTheme = useMemo(() => getThemeConfig(themeId), [themeId]);
  const editingPublished = Boolean(editingMeta && editingMeta.status === 'published');
  const effectiveTier: PlanTier = useMemo(() => {
    const owned = editingMeta?.planTier ?? null;
    if (owned && TIER_RANK[owned] > TIER_RANK[activeTheme.requiredTier]) return owned;
    return activeTheme.requiredTier;
  }, [editingMeta?.planTier, activeTheme.requiredTier]);
  // CR-47: All 3 prefill modes (SCAN CARD, PASTE JSON, MANUAL) unlocked during free drafting.
  const canPasteJson = true;
  const canScanCard = true;
  const tierLimits = limitsConfig[effectiveTier] ?? DEFAULT_APP_SETTINGS.limits.royal;
  const tierCaps = useMemo(() => getPlanCapabilities(effectiveTier), [effectiveTier]);
  const todayInEventTz = useMemo(() => getTodayInTimezone(timezone), [timezone]);
  const hasPastDateEvent = useMemo(
    () => subEvents.some((ev) => isEventDatePast(ev.dateIso, timezone)),
    [subEvents, timezone]
  );
  const firstEventDate = subEvents[0]?.dateIso ?? '';

  // Local auto-save draft recovery (CR-26)
  const [pendingRestore, setPendingRestore] = useState<AutoSaveSnapshot | null>(null);
  const [savedLocallyAt, setSavedLocallyAt] = useState(false);

  const showCrackersOption =
    religion === 'hindu' ||
    religion === 'sikh' ||
    themeId === 'marigold-courtyard' ||
    themeId === 'rajputana-jharokha';

  // Step 4
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const isComposingRef = useRef(false);
  const displayHost = getDisplayHost();
  const [confirmed, setConfirmed] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [draftNotice, setDraftNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [errorHint, setErrorHint] = useState('');
  const [slugCheckResult, setSlugCheckResult] = useState<{
    slug: string;
    state: 'checking' | 'available' | 'owned' | 'taken' | 'invalid';
    suggestion?: string;
    message?: string;
  } | null>(null);
  const [pendingExitHref, setPendingExitHref] = useState<string | null>(null);

  const allowedSacredHeaders = useMemo<SacredHeader[]>(
    () => RELIGION_OPTIONS.find((r) => r.id === religion)?.headers ?? ['none', 'botanical'],
    [religion]
  );

  // Load admin-controlled AI feature flags (safe false defaults if offline)
  useEffect(() => {
    let active = true;
    getAppSettings()
      .then((s) => {
        if (!active) return;
        setAiFlags({
          aiEnabled: s.aiEnabled,
          aiStylizerEnabled: s.aiStylizerEnabled,
          aiCardScannerEnabled: s.aiCardScannerEnabled !== false,
        });
        setPricingConfig(s.pricing);
        setLimitsConfig(s.limits);
        setThemeVisibility(s.themeVisibility ?? {});
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Auto Firebase Anonymous Auth + complete redirect sign-in if returning from PWA OAuth
  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    void completeGoogleRedirect(auth).then((res) => {
      if (res.error) setAuthToast(res.error);
    });
    const unsub = onAuthStateChanged(auth, (current) => {
      if (current) {
        setUser(current);
        void current
          .getIdTokenResult()
          .then((res) => setIsAdminUser(res.claims.admin === true))
          .catch(() => setIsAdminUser(false));
      } else {
        setIsAdminUser(false);
        signInAnonymously(auth).catch(() => {
          // Allow UI exploration even if Firebase env is unconfigured locally
        });
      }
    });
    return () => unsub();
  }, []);

  const effectiveSlug = slugTouched ? slug : slugifyHostNames(hostNames, subEvents[0]?.dateIso);
  const cleanEffectiveSlug = effectiveSlug.toLowerCase().trim();

  // Derive synchronous idle/invalid states without calling setState inside effect (React 19 rule)
  const slugCheck = useMemo<{
    state: 'idle' | 'checking' | 'available' | 'owned' | 'taken' | 'invalid';
    suggestion?: string;
    message?: string;
  }>(() => {
    if (!cleanEffectiveSlug) return { state: 'idle' };
    if (!/^[a-z0-9-]{3,48}$/.test(cleanEffectiveSlug)) {
      return { state: 'invalid', message: 'Use 3–48 lowercase letters, numbers, or hyphens.' };
    }
    if (slugCheckResult && slugCheckResult.slug === cleanEffectiveSlug) {
      return {
        state: slugCheckResult.state,
        suggestion: slugCheckResult.suggestion,
        message: slugCheckResult.message,
      };
    }
    return { state: 'checking' };
  }, [cleanEffectiveSlug, slugCheckResult]);

  // Live debounced slug availability check (BUG-18A)
  useEffect(() => {
    if (!cleanEffectiveSlug || !/^[a-z0-9-]{3,48}$/.test(cleanEffectiveSlug)) {
      return;
    }
    let active = true;
    const timer = window.setTimeout(async () => {
      if (!active) return;
      setSlugCheckResult({ slug: cleanEffectiveSlug, state: 'checking' });
      try {
        const current = getFirebaseAuth()?.currentUser;
        const headers: Record<string, string> = {};
        if (current) {
          try {
            headers.Authorization = `Bearer ${await current.getIdToken()}`;
          } catch {
            // proceed unauthenticated
          }
        }
        const res = await fetch(`/api/slug/check?slug=${encodeURIComponent(cleanEffectiveSlug)}`, { headers });
        const json = (await res.json()) as {
          available?: boolean;
          ownedByYou?: boolean;
          reason?: string;
          suggestion?: string;
          message?: string;
        };
        if (!active) return;
        if (json.ownedByYou) {
          setSlugCheckResult({ slug: cleanEffectiveSlug, state: 'owned' });
        } else if (json.available) {
          setSlugCheckResult({ slug: cleanEffectiveSlug, state: 'available' });
        } else if (json.reason === 'invalid') {
          setSlugCheckResult({
            slug: cleanEffectiveSlug,
            state: 'invalid',
            message: json.message,
            suggestion: json.suggestion,
          });
        } else {
          setSlugCheckResult({
            slug: cleanEffectiveSlug,
            state: 'taken',
            suggestion: json.suggestion || `${cleanEffectiveSlug.slice(0, 44)}-2`,
          });
        }
      } catch {
        if (active) setSlugCheckResult(null);
      }
    }, 350);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [cleanEffectiveSlug, user?.uid]);

  // Blur-and-fix validation helpers (CR-41B)
  const validateSingleField = (field: string, overrides?: { bride?: string; groom?: string; headline?: string; venue?: string }): string => {
    const b = (overrides?.bride ?? brideName).trim();
    const g = (overrides?.groom ?? groomName).trim();
    const h = (overrides?.headline ?? headline).trim();
    const v = (overrides?.venue ?? subEvents[0]?.venueName ?? '').trim();
    if (field === 'brideName' && !b) {
      return isNonWedding ? 'Add a host or family name to continue.' : "Add the bride's name to personalize your card.";
    }
    if (field === 'groomName' && !isNonWedding && !g) {
      return "Add the groom's name to personalize your card.";
    }
    if (field === 'headline' && !h) {
      return 'Add a short invitation line for your guests.';
    }
    if (field === 'venueName' && !v) {
      return 'Add your main venue name so guests know where to arrive.';
    }
    return '';
  };

  const handleFieldBlur = (field: string) => {
    setTouchedFields((prev) => ({ ...prev, [field]: true }));
    const msg = validateSingleField(field);
    setFieldErrors((prev) => {
      if (!msg) {
        if (!(field in prev)) return prev;
        const copy = { ...prev };
        delete copy[field];
        return copy;
      }
      return { ...prev, [field]: msg };
    });
  };

  const clearFieldErrorIfFixed = (field: string, overrides?: { bride?: string; groom?: string; headline?: string; venue?: string }) => {
    if (!fieldErrors[field]) return;
    if (!validateSingleField(field, overrides)) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  const scrollToField = (field: string) => {
    window.setTimeout(() => {
      const el = document.querySelector(`[data-field="${field}"]`);
      if (el instanceof HTMLElement) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus?.({ preventScroll: true });
      }
    }, 60);
  };

  const handleGoogleSignIn = async () => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    const outcome = await signInWithGoogleSmart(auth);
    if (outcome.status === 'error') {
      setAuthToast(outcome.message);
      window.setTimeout(() => setAuthToast(''), 3400);
    }
  };

  const stepRef = useRef(step);
  const previewOpenRef = useRef(previewModalOpen);

  useEffect(() => {
    stepRef.current = step;
  }, [step]);

  useEffect(() => {
    previewOpenRef.current = previewModalOpen;
  }, [previewModalOpen]);

  // Smart Android hardware/gesture Back inside /create:
  // closes fullscreen preview first, then steps backward (4 -> 3 -> 2 -> 1 -> /).
  useEffect(() => {
    const onPopState = () => {
      if (previewOpenRef.current) {
        setPreviewModalOpen(false);
        setPreviewStageOpen(false);
        return;
      }
      if (stepRef.current > 1) {
        setStep((s) => Math.max(1, s - 1));
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const goToStep = (next: number) => {
    const clamped = Math.min(4, Math.max(1, next));
    if (step === 2 && clamped > 2) {
      const checks: Array<[string, string]> = [
        ['brideName', validateSingleField('brideName')],
        ['groomName', validateSingleField('groomName')],
        ['headline', validateSingleField('headline')],
        ['venueName', validateSingleField('venueName')],
      ];
      const bad = checks.filter(([, m]) => Boolean(m));
      if (bad.length > 0) {
        const nextErrs: Record<string, string> = {};
        const nextTouched: Record<string, boolean> = {};
        for (const [f, m] of bad) {
          nextErrs[f] = m;
          nextTouched[f] = true;
        }
        setTouchedFields((prev) => ({ ...prev, ...nextTouched }));
        setFieldErrors((prev) => ({ ...prev, ...nextErrs }));
        const firstField = bad[0][0];
        if (firstField === 'brideName' || firstField === 'groomName') setOpenAccordion('names');
        else if (firstField === 'headline') setOpenAccordion('copy');
        else if (firstField === 'venueName') setOpenAccordion('events');
        scrollToField(firstField);
        return;
      }
    }
    if (clamped > step) {
      window.history.pushState({ zariCreateStep: clamped }, '', window.location.href);
    }
    setStep(clamped);
  };

  const handleChangeDesign = () => {
    setStep(1);
    setPickerHighlight(true);
    window.setTimeout(() => {
      pickerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    window.setTimeout(() => setPickerHighlight(false), 1250);
  };

  const updateSubEvent = (idx: number, patch: Partial<SubEvent>) => {
    setSubEvents((prev) => prev.map((ev, i) => (i === idx ? { ...ev, ...patch } : ev)));
  };

  const addSubEvent = () => {
    if (subEvents.length >= 6) return;
    setSubEvents((prev) => [
      ...prev,
      {
        id: `event-${Date.now()}`,
        title: `Celebration ${prev.length + 1}`,
        dateIso: prev[0]?.dateIso ?? '2027-02-15',
        startTime: '19:00',
        venueName: '',
        address: '',
        dressCode: '',
        dressCodeColors: ['#C8A24A'],
      },
    ]);
  };

  const removeSubEvent = (idx: number) => {
    setSubEvents((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  const moveSubEvent = (idx: number, dir: -1 | 1) => {
    setSubEvents((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const applyExtractedInvite = (data: ExtractedInviteData) => {
    setPendingRestore(null);
    if (data.hostNames) {
      const parts = data.hostNames.split(/\s*(?:&|\band\b|\bweds\b|,)\s*/i).filter(Boolean);
      if (parts[0] && !brideName.trim()) setBrideName(parts[0]);
      if (parts[1] && !groomName.trim()) setGroomName(parts[1]);
    }
    if (data.headline) setHeadline(data.headline);
    if (data.greetingLine !== undefined) setGreetingLine(data.greetingLine);
    if (data.religion) setReligion(data.religion);
    if (data.eventCategory) setEventCategory(data.eventCategory);
    if (data.language) setLanguage(data.language);
    if (Array.isArray(data.subEvents) && data.subEvents.length > 0) {
      setSubEvents(
        data.subEvents.map((ev, idx) => ({
          id: `extracted-${idx}-${Date.now()}`,
          title: ev.title?.trim() || `Celebration ${idx + 1}`,
          dateIso: ev.dateIso?.trim() || '2027-02-14',
          startTime: ev.startTime?.trim() || '18:00',
          venueName: ev.venueName?.trim() || '',
          address: ev.address?.trim() || '',
          dressCode: ev.dressCode?.trim() || '',
          dressCodeColors: ['#C8A24A'],
        }))
      );
    }
  };

  /** Applies extracted printed-card or imported JSON fields into Step 2 & Step 3 inputs. */
  const applyParsedCard = (data: ParsedCardData) => {
    setPendingRestore(null);
    if (data.brideName) setBrideName(data.brideName);
    if (data.groomName) setGroomName(data.groomName);
    if (data.eventType && EVENT_TYPES.includes(data.eventType)) setEventCategory(data.eventType);
    if (data.headline) setHeadline(data.headline);
    if (data.city) setGreetingLine(data.city);
    if (data.timezone) setTimezoneOverride(data.timezone);
    if (data.scratchNote) setScratchCardText(data.scratchNote);

    if (Array.isArray(data.events) && data.events.length > 0) {
      setSubEvents(
        data.events.map((ev, idx) => ({
          id: `card-${idx}-${Date.now()}`,
          title: ev.title?.trim() || `Function ${idx + 1}`,
          dateIso: ev.date?.trim() || data.date?.trim() || '2027-02-14',
          startTime: ev.time?.trim() || data.time?.trim() || '18:00',
          venueName: ev.venueName?.trim() || ev.venue?.trim() || data.venue?.trim() || '',
          address: ev.address?.trim() || data.city?.trim() || '',
          dressCode: ev.dressCode?.trim() || '',
          dressCodeColors: ['#C8A24A'],
        }))
      );
    } else if (data.date || data.time || data.venue) {
      setSubEvents((prev) =>
        prev.map((ev, idx) =>
          idx === 0
            ? {
                ...ev,
                dateIso: data.date?.trim() || ev.dateIso,
                startTime: data.time?.trim() || ev.startTime,
                venueName: data.venue?.trim() || ev.venueName,
                address: data.city?.trim() || ev.address,
              }
            : ev
        )
      );
    }
    setAutoFillMode('manual');
    setOpenAccordion('names');
  };

  const handleStylizedVenue = async (dataUrl: string) => {
    setPreviousGalleryUrls(galleryUrls);
    const storage = getFirebaseStorage();
    if (storage && user) {
      try {
        const rawBlob = await (await fetch(dataUrl)).blob();
        const file = new File([rawBlob], 'watercolor.png', { type: rawBlob.type || 'image/png' });
        const webpBlob = await compressImageToWebP(file);
        const storageRef = ref(storage, `invites/${user.uid}/watercolor-${crypto.randomUUID()}.webp`);
        await uploadBytes(storageRef, webpBlob, { contentType: 'image/webp' });
        const uploadedUrl = await getDownloadURL(storageRef);
        setGalleryUrls((prev) => [uploadedUrl, ...prev.slice(1)]);
        setPhotoOptionalMode(false);
        return;
      } catch {
        // fallback to local preview dataUrl if storage upload fails
      }
    }
    setGalleryUrls((prev) => [dataUrl, ...prev.slice(1)]);
    setPhotoOptionalMode(false);
  };

  const handlePhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    if (galleryUrls.length >= tierLimits.maxPhotos) {
      setUploadMsg(
        `${effectiveTier.toUpperCase()} plan supports up to ${tierLimits.maxPhotos} photos. Upgrade to add more.`
      );
      return;
    }
    const storage = getFirebaseStorage();
    if (!storage || !user) {
      setUploadMsg('Firebase Storage is not configured yet in this environment.');
      return;
    }
    setUploading(true);
    setUploadMsg('Compressing to WebP...');
    try {
      const webpBlob = await compressImageToWebP(file);
      const id = crypto.randomUUID();
      const storageRef = ref(storage, `invites/${user.uid}/${id}.webp`);
      await uploadBytes(storageRef, webpBlob, { contentType: 'image/webp' });
      const url = await getDownloadURL(storageRef);
      setGalleryUrls((prev) => [...prev, url]);
      setPhotoOptionalMode(false);
      setUploadMsg(`Uploaded (${Math.round(webpBlob.size / 1024)} KB WebP)`);
    } catch (err) {
      setUploadMsg(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const isDirty = useMemo(
    () =>
      Boolean(
        brideName.trim() ||
          groomName.trim() ||
          greetingLine.trim() ||
          galleryUrls.length > 0 ||
          customVerseText.trim() ||
          scratchCardText.trim() ||
          verseId !== 'none' ||
          subEvents.length > 1 ||
          subEvents[0]?.venueName.trim() ||
          subEvents[0]?.address.trim()
      ),
    [
      brideName,
      groomName,
      greetingLine,
      galleryUrls.length,
      customVerseText,
      scratchCardText,
      verseId,
      subEvents,
    ]
  );

  const requestExit = (href: string) => {
    if (isDirty) {
      setPendingExitHref(href);
      return;
    }
    router.push(href);
  };

  const clearAutoSave = () => {
    try {
      window.localStorage.removeItem(AUTOSAVE_KEY);
    } catch {
      // ignore storage errors
    }
    setSavedLocallyAt(false);
    setPendingRestore(null);
  };

  const restoreAutoSave = () => {
    if (!pendingRestore) return;
    const s = pendingRestore;
    setStep(Math.min(4, Math.max(1, s.step || 1)));
    setThemeId(s.themeId);
    setOpeningStyle(s.openingStyle);
    if (
      typeof s.openingDurationMs === 'number' &&
      (OPENING_DURATION_PRESETS as readonly number[]).includes(s.openingDurationMs)
    ) {
      setOpeningDurationMs(s.openingDurationMs as OpeningDurationMs);
    }
    if (
      typeof s.waxSealColor === 'string' &&
      (WAX_SEAL_HEX_LIST as readonly string[]).includes(s.waxSealColor)
    ) {
      setWaxSealColor(s.waxSealColor as WaxSealColor);
    }
    if (
      typeof s.envelopeColor === 'string' &&
      (ENVELOPE_HEX_LIST as readonly string[]).includes(s.envelopeColor)
    ) {
      setEnvelopeColor(s.envelopeColor as EnvelopeColor);
    }
    setReligion(s.religion);
    setEventCategory(s.eventCategory);
    setLanguage(s.language);
    setSacredHeader(s.sacredHeader);
    setPhotoOptionalMode(s.photoOptionalMode);
    setBrideName(s.brideName);
    setGroomName(s.groomName);
    setGroomFirst(s.groomFirst);
    setHeadline(s.headline);
    setGreetingLine(s.greetingLine);
    setVerseId(s.verseId);
    setCustomVerseText(s.customVerseText);
    setCustomVerseTranslation(s.customVerseTranslation);
    setTimezoneOverride(s.timezoneOverride);
    if (Array.isArray(s.subEvents) && s.subEvents.length > 0) setSubEvents(s.subEvents);
    setDayNightSlider(Boolean(s.dayNightSlider));
    setScratchCardText(s.scratchCardText ?? '');
    setBlessingsWallEnabled(Boolean(s.blessingsWallEnabled));
    setRsvpEnabled(Boolean(s.rsvpEnabled));
    setFestiveCrackersEnabled(Boolean(s.festiveCrackersEnabled));
    setSlug(s.slug ?? '');
    setSlugTouched(Boolean(s.slugTouched));
    setPendingRestore(null);
    setSavedLocallyAt(true);
  };

  // Load active customRituals created via /admin/rituals (CR-37F)
  useEffect(() => {
    const db = getFirebaseDb();
    if (!db) return;
    let active = true;
    getDocs(collection(db, 'customRituals'))
      .then((snap) => {
        if (!active) return;
        const rows = snap.docs
          .map((d) => d.data() as { slug?: string; name?: string; baseType?: string; hintLabel?: string })
          .filter((r): r is { slug: string; name: string; baseType: string; hintLabel: string } =>
            Boolean(r.slug && r.name && r.baseType && r.hintLabel)
          );
        if (rows.length > 0) setCustomRituals(rows);
      })
      .catch(() => {
        // Non-blocking: built-in rituals remain available
      });
    return () => {
      active = false;
    };
  }, []);

  // Hydrate ALL fields when editing an existing published, pending, or draft invite (BUG-21 #1)
  useEffect(() => {
    if (!editSlugParam || editLoadedSlug === editSlugParam || !user) return;
    const db = getFirebaseDb();
    if (!db) return;
    let active = true;
    Promise.resolve()
      .then(() => {
        if (active) setEditLoading(true);
        return getDoc(doc(db, 'invitations', editSlugParam));
      })
      .then((snap) => {
        if (!active || !snap.exists()) return;
        const d = snap.data() as Partial<Invitation> & {
          createdAt?: unknown;
          expiresAt?: unknown;
          publishedAt?: unknown;
        };
        const toIso = (val: unknown): string | undefined => {
          if (typeof val === 'string') return val;
          if (
            val &&
            typeof val === 'object' &&
            'toDate' in val &&
            typeof (val as { toDate: () => Date }).toDate === 'function'
          ) {
            return (val as { toDate: () => Date }).toDate().toISOString();
          }
          return undefined;
        };

        const rawHosts = String(d.hostNames ?? '').trim();
        if (rawHosts) {
          const parts = rawHosts.split(/\s*&\s*/);
          if (parts.length >= 2) {
            setBrideName(parts[0].trim());
            setGroomName(parts.slice(1).join(' & ').trim());
            setGroomFirst(false);
          } else {
            setBrideName(rawHosts);
            setGroomName('');
          }
        }
        if (typeof d.headline === 'string') setHeadline(d.headline);
        if (typeof d.greetingLine === 'string') setGreetingLine(d.greetingLine);
        if (typeof d.timezone === 'string' && d.timezone.trim()) setTimezoneOverride(d.timezone.trim());
        if (typeof d.verseId === 'string' && d.verseId.trim()) setVerseId(d.verseId.trim());
        if (typeof d.customVerseText === 'string') setCustomVerseText(d.customVerseText);
        if (typeof d.customVerseTranslation === 'string') setCustomVerseTranslation(d.customVerseTranslation);
        if (typeof d.language === 'string' && ['en', 'hi', 'ur', 'kn', 'ta', 'te'].includes(d.language)) {
          setLanguage(d.language as LocaleCode);
        }
        if (typeof d.themeId === 'string' && THEME_REGISTRY.some((th) => th.id === d.themeId)) {
          setThemeId(d.themeId);
        }
        if (typeof d.openingStyle === 'string') setOpeningStyle(d.openingStyle as OpeningStyle);
        if (
          typeof d.openingDurationMs === 'number' &&
          (OPENING_DURATION_PRESETS as readonly number[]).includes(d.openingDurationMs)
        ) {
          setOpeningDurationMs(d.openingDurationMs as OpeningDurationMs);
        }
        if (
          typeof d.waxSealColor === 'string' &&
          (WAX_SEAL_HEX_LIST as readonly string[]).includes(d.waxSealColor)
        ) {
          setWaxSealColor(d.waxSealColor as WaxSealColor);
        } else {
          setWaxSealColor(undefined);
        }
        if (
          typeof d.envelopeColor === 'string' &&
          (ENVELOPE_HEX_LIST as readonly string[]).includes(d.envelopeColor)
        ) {
          setEnvelopeColor(d.envelopeColor as EnvelopeColor);
        } else {
          setEnvelopeColor(undefined);
        }
        if (typeof d.religion === 'string') setReligion(d.religion as ReligionCategory);
        if (typeof d.eventCategory === 'string') setEventCategory(d.eventCategory);
        if (typeof d.sacredHeader === 'string') setSacredHeader(d.sacredHeader as SacredHeader);
        if (typeof d.photoOptionalMode === 'boolean') setPhotoOptionalMode(d.photoOptionalMode);
        if (Array.isArray(d.subEvents) && d.subEvents.length > 0) {
          setSubEvents(d.subEvents as SubEvent[]);
        }
        if (Array.isArray(d.galleryUrls)) setGalleryUrls(d.galleryUrls);
        if (d.interactiveExtras) {
          setDayNightSlider(Boolean(d.interactiveExtras.dayNightSlider));
          setScratchCardText(d.interactiveExtras.scratchCardText ?? '');
          setBlessingsWallEnabled(d.interactiveExtras.blessingsWallEnabled !== false);
          setRsvpEnabled(d.interactiveExtras.rsvpEnabled !== false);
          setFestiveCrackersEnabled(Boolean(d.interactiveExtras.festiveCrackersEnabled));
          if (typeof d.interactiveExtras.triviaQuestion === 'string') {
            setTriviaQuestion(d.interactiveExtras.triviaQuestion);
          }
          if (Array.isArray(d.interactiveExtras.triviaOptions)) {
            setTriviaOptions([
              d.interactiveExtras.triviaOptions[0] ?? '',
              d.interactiveExtras.triviaOptions[1] ?? '',
              d.interactiveExtras.triviaOptions[2] ?? '',
            ]);
          }
          if (typeof d.interactiveExtras.triviaCorrectIndex === 'number') {
            setTriviaCorrectIndex(d.interactiveExtras.triviaCorrectIndex);
          }
        }
        if (typeof d.voiceNoteUrl === 'string') setVoiceNoteUrl(d.voiceNoteUrl);
        if (typeof d.customMonogram === 'string') setCustomMonogram(d.customMonogram);
        if (typeof d.enableScratchReveal === 'boolean') setEnableScratchReveal(d.enableScratchReveal);
        if (typeof d.weddingHashtag === 'string') setWeddingHashtag(d.weddingHashtag);
        if (typeof d.whatsappGroupUrl === 'string') setWhatsappGroupUrl(d.whatsappGroupUrl);
        if (d.postEvent) {
          if (
            d.postEvent.mode === 'thank-you' ||
            d.postEvent.mode === 'keepsake-album' ||
            d.postEvent.mode === 'anniversary'
          ) {
            setPostEventMode(d.postEvent.mode);
          }
          if (typeof d.postEvent.title === 'string') setPostEventTitle(d.postEvent.title);
          if (typeof d.postEvent.note === 'string') setPostEventNote(d.postEvent.note);
          if (typeof d.postEvent.albumUrl === 'string') setPostEventAlbumUrl(d.postEvent.albumUrl);
        }

        setSlug(editSlugParam);
        setSlugTouched(true);
        const createdIso = toIso(d.createdAt) ?? new Date().toISOString();
        const expiresIso =
          toIso(d.expiresAt) ?? new Date(Date.now() + 30 * 86400 * 1000).toISOString();
        const publishedIso = toIso(d.publishedAt);
        setSavedTimestamps({ slug: editSlugParam, createdAt: createdIso, expiresAt: expiresIso });
        setEditingMeta({
          slug: editSlugParam,
          status: (d.status as Invitation['status']) ?? 'draft',
          planTier: (d.planTier as PlanTier | null) ?? null,
          watermarkEnabled: typeof d.watermarkEnabled === 'boolean' ? d.watermarkEnabled : true,
          paymentStatus: d.paymentStatus,
          isPaused: typeof d.isPaused === 'boolean' ? d.isPaused : undefined,
          publishedAt: publishedIso,
          createdAt: createdIso,
          expiresAt: expiresIso,
        });
        setPendingRestore(null);
        setEditLoadedSlug(editSlugParam);
        setStep(2);
      })
      .catch(() => {
        // Non-blocking: user remains on blank wizard if doc missing or unauthorized
      })
      .finally(() => {
        if (active) setEditLoading(false);
      });
    return () => {
      active = false;
    };
  }, [editSlugParam, editLoadedSlug, user]);

  // Check for existing auto-save on mount (skip when explicit ?draft= or ?edit= ID is provided)
  useEffect(() => {
    if (searchParams.get('draft') || searchParams.get('edit')) return;
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(AUTOSAVE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as AutoSaveSnapshot;
        if (parsed && (parsed.brideName?.trim() || parsed.groomName?.trim() || parsed.greetingLine?.trim())) {
          setPendingRestore(parsed);
        }
      } catch {
        // ignore malformed snapshots
      }
    });
    return () => {
      active = false;
    };
  }, [searchParams]);

  // Debounce-save form progress locally (~500ms after edits, never raw File bytes)
  // BUG-40 #4: When user clears edits back to empty (!isDirty), remove stale autosave snapshot immediately.
  useEffect(() => {
    if (pendingRestore) return;
    if (!isDirty) {
      try {
        window.localStorage.removeItem(AUTOSAVE_KEY);
      } catch {
        // ignore storage errors
      }
      const clearId = window.setTimeout(() => setSavedLocallyAt(false), 0);
      return () => window.clearTimeout(clearId);
    }
    const id = window.setTimeout(() => {
      try {
        const snap: AutoSaveSnapshot = {
          savedAt: new Date().toISOString(),
          step,
          themeId,
          openingStyle,
          openingDurationMs,
          waxSealColor,
          envelopeColor,
          religion,
          eventCategory,
          language,
          sacredHeader,
          photoOptionalMode,
          brideName,
          groomName,
          groomFirst,
          headline,
          greetingLine,
          verseId,
          customVerseText,
          customVerseTranslation,
          timezoneOverride,
          subEvents,
          dayNightSlider,
          scratchCardText,
          blessingsWallEnabled,
          rsvpEnabled,
          festiveCrackersEnabled,
          slug,
          slugTouched,
        };
        window.localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(snap));
        setSavedLocallyAt(true);
      } catch {
        // ignore quota errors
      }
    }, 500);
    return () => window.clearTimeout(id);
  }, [
    isDirty,
    pendingRestore,
    step,
    themeId,
    openingStyle,
    openingDurationMs,
    waxSealColor,
    envelopeColor,
    religion,
    eventCategory,
    language,
    sacredHeader,
    photoOptionalMode,
    brideName,
    groomName,
    groomFirst,
    headline,
    greetingLine,
    verseId,
    customVerseText,
    customVerseTranslation,
    timezoneOverride,
    subEvents,
    dayNightSlider,
    scratchCardText,
    blessingsWallEnabled,
    rsvpEnabled,
    festiveCrackersEnabled,
    slug,
    slugTouched,
  ]);

  const handleVoiceNoteUpload = async (file: File | undefined) => {
    if (!file) return;
    if (!isConciergeMode) {
      setVoiceMsg('Voice welcome note upload is unlocked on the Concierge Bundle (₹999).');
      return;
    }
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    const allowedExts = new Set(['mp3', 'm4a', 'webm', 'wav']);
    if (!allowedExts.has(ext) && !file.type.startsWith('audio/')) {
      setVoiceMsg('Please select an MP3, M4A, WebM, or WAV audio file.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setVoiceMsg('Audio file must be 3MB or smaller.');
      return;
    }
    const storage = getFirebaseStorage();
    const db = getFirebaseDb();
    if (!storage || !db || !user) {
      setVoiceMsg('Please sign in to upload your voice welcome note.');
      return;
    }
    const safeExt = allowedExts.has(ext) ? ext : 'mp3';
    const targetSlug = effectiveSlug.toLowerCase().trim();
    if (!/^[a-z0-9-]{3,48}$/.test(targetSlug)) {
      setVoiceMsg('Add bride/groom or host names in Step 2 first so a valid invite link can be reserved.');
      return;
    }
    setVoiceUploading(true);
    setVoiceMsg('Reserving draft & uploading audio...');
    try {
      // Ensure draft doc exists so storage.rules owner check passes for invitations/{slug}/voice-note.<ext>
      const draftData = stripUndefined(buildPayload('draft', { allowFallbackDefaults: true }));
      await setDoc(doc(db, 'invitations', targetSlug), draftData, { merge: true });
      const storageRef = ref(storage, `invitations/${targetSlug}/voice-note.${safeExt}`);
      await uploadBytes(storageRef, file, { contentType: file.type || `audio/${safeExt}` });
      const url = await getDownloadURL(storageRef);
      setVoiceNoteUrl(url);
      setVoiceMsg(`Voice note uploaded (${Math.round(file.size / 1024)} KB ${safeExt.toUpperCase()})`);
    } catch (err) {
      setVoiceMsg(toFriendlyError(err, 'Voice note upload failed.').message);
    } finally {
      setVoiceUploading(false);
    }
  };

  const buildPayload = (
    status: Invitation['status'],
    opts?: {
      allowFallbackDefaults?: boolean;
      paymentStatus?: Invitation['paymentStatus'];
      ownerUidOverride?: string;
    }
  ): Invitation => {
    const now = new Date();
    const expires = new Date(now.getTime() + 30 * 86400 * 1000);
    const useFallback = Boolean(opts?.allowFallbackDefaults);

    const targetSlug = (editingPublished && editingMeta ? editingMeta.slug : effectiveSlug)
      .toLowerCase()
      .trim();
    const existingMeta = editingMeta?.slug === targetSlug ? editingMeta : null;
    const existingTs = savedTimestamps?.slug === targetSlug ? savedTimestamps : null;

    return {
      slug: targetSlug,
      ownerUid: opts?.ownerUidOverride ?? getFirebaseAuth()?.currentUser?.uid ?? user?.uid ?? '',
      // Preserve owned planTier/watermark when editing; Signature publishes at ₹0 with watermark; paid drafts store null (CR-48).
      planTier: existingMeta?.planTier ?? (status === 'published' && activeTheme.requiredTier === 'signature' ? 'signature' : null),
      watermarkEnabled:
        existingMeta?.planTier === 'royal' || existingMeta?.planTier === 'concierge'
          ? false
          : status === 'published' && activeTheme.requiredTier === 'signature'
            ? true
            : false,
      currency: 'INR',
      timezone,
      religion,
      eventCategory,
      themeId,
      openingStyle,
      openingDurationMs,
      waxSealColor,
      envelopeColor,
      sacredHeader,
      verseId: verseId !== 'none' ? verseId : undefined,
      customVerseText: customVerseText.trim() || undefined,
      customVerseTranslation: customVerseTranslation.trim() || undefined,
      photoOptionalMode,
      language,
      isRtl: language === 'ur',
      hostNames: hostNames.trim() || (useFallback ? 'Untitled Draft' : ''),
      headline: headline.trim() || (useFallback ? 'Draft invitation' : ''),
      greetingLine: greetingLine.trim(),
      heroImageUrl: !photoOptionalMode && galleryUrls[0] ? galleryUrls[0] : undefined,
      galleryUrls,
      subEvents: subEvents.map((ev) => ({
        ...ev,
        title: ev.title.trim() || (useFallback ? 'Ceremony' : ''),
        venueName: ev.venueName.trim() || (useFallback ? 'Venue TBD' : ''),
        address: ev.address.trim() || (useFallback ? 'Address TBD' : ''),
        mapUrl: ev.mapUrl?.trim() || undefined,
      })),
      interactiveExtras: {
        dayNightSlider,
        scratchCardText: scratchCardText.trim() || undefined,
        confettiPreset: activeTheme.confettiPreset,
        blessingsWallEnabled,
        rsvpEnabled,
        festiveCrackersEnabled: showCrackersOption ? festiveCrackersEnabled : false,
        triviaQuestion: isTriviaTheme(themeId) ? triviaQuestion.trim() || undefined : undefined,
        triviaOptions: isTriviaTheme(themeId)
          ? triviaOptions.map((o) => o.trim()).filter(Boolean).length >= 2
            ? triviaOptions.map((o) => o.trim()).filter(Boolean)
            : undefined
          : undefined,
        triviaCorrectIndex: isTriviaTheme(themeId) ? triviaCorrectIndex : undefined,
      },
      aiCreditsUsed: 0,
      voiceNoteUrl: voiceNoteUrl.trim() || undefined,
      enableScratchReveal: enableScratchReveal || undefined,
      weddingHashtag:
        weddingHashtag.trim() && /^#[A-Za-z0-9_]{1,13}$/.test(weddingHashtag.trim())
          ? weddingHashtag.trim()
          : undefined,
      whatsappGroupUrl:
        whatsappGroupUrl.trim() &&
        /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9_-]+(\?.*)?$/.test(whatsappGroupUrl.trim())
          ? whatsappGroupUrl.trim()
          : undefined,
      postEvent:
        postEventTitle.trim() ||
        postEventNote.trim() ||
        postEventAlbumUrl.trim() ||
        postEventMode !== 'thank-you'
          ? {
              mode: postEventMode,
              title: postEventTitle.trim() || undefined,
              note: postEventNote.trim() || undefined,
              albumUrl: postEventAlbumUrl.trim().startsWith('https://')
                ? postEventAlbumUrl.trim()
                : undefined,
            }
          : undefined,
      status: existingMeta?.status === 'published' ? 'published' : status,
      paymentStatus: existingMeta?.paymentStatus ?? opts?.paymentStatus,
      isPaused: existingMeta?.isPaused,
      publishedAt:
        existingMeta?.publishedAt ??
        (status === 'published' && activeTheme.requiredTier === 'signature'
          ? now.toISOString()
          : undefined),
      createdAt: existingMeta?.createdAt ?? existingTs?.createdAt ?? now.toISOString(),
      expiresAt: existingMeta?.expiresAt ?? existingTs?.expiresAt ?? expires.toISOString(),
    };
  };

  const handleSaveDraft = async (exitHref?: string) => {
    setErrorMsg('');
    setErrorHint('');
    setDraftNotice('');
    const auth = getFirebaseAuth();
    const db = getFirebaseDb();
    const activeUser = auth?.currentUser ?? user;
    if (!db || !activeUser?.uid) {
      setErrorMsg('Please sign in first to save your draft.');
      setErrorHint('Your details stay safely on this device while you sign in.');
      void handleGoogleSignIn();
      return;
    }

    const candidate = buildPayload('draft', {
      allowFallbackDefaults: true,
      ownerUidOverride: activeUser.uid,
    });
    const parsed = InvitationSchema.safeParse(candidate);
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? 'Please check your names or link to save a draft.');
      setErrorHint('Review the highlighted field above and try again.');
      return;
    }

    const targetPath = `invitations/${parsed.data.slug}`;
    setSavingDraft(true);
    try {
      const cleanData = stripUndefined(parsed.data);
      const docRef = doc(db, 'invitations', parsed.data.slug);
      try {
        await setDoc(docRef, cleanData);
      } catch (firstErr) {
        const code = (firstErr as { code?: string })?.code ?? '';
        console.error('[Create] Draft write failed (attempt 1):', {
          path: targetPath,
          uid: activeUser.uid,
          code,
          message: firstErr instanceof Error ? firstErr.message : String(firstErr),
        });
        if (code === 'permission-denied' || code === 'unauthenticated') {
          await activeUser.getIdToken(true);
          await setDoc(docRef, cleanData);
        } else {
          throw firstErr;
        }
      }
      setSavedTimestamps({
        slug: parsed.data.slug,
        createdAt: parsed.data.createdAt,
        expiresAt: parsed.data.expiresAt,
      });
      clearAutoSave();
      setDraftNotice('Draft saved — find it in My Designs.');
      if (exitHref) {
        setPendingExitHref(null);
        router.push(exitHref);
      } else {
        window.setTimeout(() => setDraftNotice(''), 3200);
      }
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      console.error('[Create] Draft write failed (final):', {
        path: targetPath,
        uid: activeUser.uid,
        code,
        message: err instanceof Error ? err.message : String(err),
      });
      try {
        window.localStorage.setItem(
          AUTOSAVE_KEY,
          JSON.stringify({
            savedAt: new Date().toISOString(),
            step,
            themeId,
            openingStyle,
            openingDurationMs,
            waxSealColor,
            envelopeColor,
            religion,
            eventCategory,
            language,
            sacredHeader,
            photoOptionalMode,
            brideName,
            groomName,
            groomFirst,
            headline,
            greetingLine,
            verseId,
            customVerseText,
            customVerseTranslation,
            timezoneOverride,
            subEvents,
            dayNightSlider,
            scratchCardText,
            blessingsWallEnabled,
            rsvpEnabled,
            festiveCrackersEnabled,
            slug,
            slugTouched,
          })
        );
        setSavedLocallyAt(true);
      } catch {
        // ignore storage errors
      }
      const friendly = toFriendlyError(err, 'Could not save your draft online just now.');
      setErrorMsg(friendly.message);
      setErrorHint(`${friendly.hint} Your draft is safe on this device.`);
    } finally {
      setSavingDraft(false);
    }
  };

  const isPaidTheme = activeTheme.requiredTier !== 'signature' && !editingPublished;
  const tierPriceInr = pricingConfig.INR[activeTheme.requiredTier];
  const tierPriceLabel = formatCurrencyPrice(tierPriceInr, 'INR', pricingConfig.INR.symbol);

  const handlePublish = async () => {
    setErrorMsg('');
    setErrorHint('');
    setDraftNotice('');

    if (!editingPublished && (slugCheck.state === 'taken' || slugCheck.state === 'invalid')) {
      setErrorMsg(
        slugCheck.state === 'taken'
          ? 'That invitation link is already taken.'
          : 'Please fix the custom URL link before continuing.'
      );
      setErrorHint(
        slugCheck.suggestion
          ? `Try "${slugCheck.suggestion}" instead.`
          : 'Use 3–48 lowercase letters, numbers, or hyphens.'
      );
      scrollToField('slug');
      return;
    }

    if (!confirmed) {
      setErrorMsg('Please confirm your details look right before continuing.');
      setErrorHint('Tick the accuracy checkbox above to unlock the final button.');
      return;
    }

    const auth = getFirebaseAuth();
    const db = getFirebaseDb();
    const activeUser = auth?.currentUser ?? user;
    if (!db || !activeUser?.uid) {
      setErrorMsg('Please sign in to publish your invitation.');
      setErrorHint('Your details stay safely on this device while you sign in.');
      void handleGoogleSignIn();
      return;
    }

    // Smart Past-Date Guard (BUG-21 #3) — client + server-side validation; admins bypass for demos/testing
    if (hasPastDateEvent && !isAdminUser) {
      setErrorMsg(t('pastDateBlocked'));
      const displayTimezone = timezone === 'Asia/Calcutta' ? 'Asia/Kolkata' : timezone;
    setErrorHint(`Current date in ${displayTimezone}: ${todayInEventTz}. Go to Details to update event date(s).`);
      return;
    }

    // Uniform fail-closed server validation across ALL tiers (CR-44b)
    const targetStatus: Invitation['status'] = editingPublished
      ? 'published'
      : isPaidTheme
        ? 'draft'
        : 'published';

    try {
      const idToken = await activeUser.getIdToken();
      const valRes = await fetch('/api/invitations/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          timezone,
          themeId,
          planTier:
            targetStatus === 'published'
              ? (editingMeta?.planTier ?? activeTheme.requiredTier)
              : activeTheme.requiredTier,
          prefillMode: autoFillMode,
          subEvents: subEvents.map((ev) => ({ title: ev.title, dateIso: ev.dateIso })),
        }),
      });
      if (!valRes.ok) {
        const valJson = (await valRes.json().catch(() => ({}))) as { error?: string };
        setErrorMsg(
          valJson.error ?? 'Could not validate your invitation before publishing. Please retry.'
        );
        setErrorHint('Your form details are preserved safely — tap Retry once ready.');
        return;
      }
    } catch {
      setErrorMsg('Unable to reach the validation service right now. Please check your connection and retry.');
      setErrorHint('Your form details are preserved safely — tap the button again to retry.');
      return;
    }

    // Editing a PUBLISHED invite updates in place preserving status='published' & publishedAt (BUG-21 #1)
    const candidate = buildPayload(targetStatus, {
      paymentStatus: editingPublished ? editingMeta?.paymentStatus : isPaidTheme ? 'unpaid' : undefined,
      ownerUidOverride: activeUser.uid,
    });

    const parsed = InvitationSchema.safeParse(candidate);
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? 'Please review required details.');
      setErrorHint('Jump back to Details if a required name or venue is missing.');
      return;
    }

    const targetPath = `invitations/${parsed.data.slug}`;
    setPublishing(true);
    try {
      const cleanData = stripUndefined({
        ...parsed.data,
        ...(editingPublished ? { updatedAt: new Date().toISOString() } : {}),
      });
      const docRef = doc(db, 'invitations', parsed.data.slug);
      try {
        await setDoc(docRef, cleanData, { merge: editingPublished });
      } catch (firstErr) {
        const code = (firstErr as { code?: string })?.code ?? '';
        console.error('[Create] Publish write failed (attempt 1):', {
          path: targetPath,
          uid: activeUser.uid,
          code,
          message: firstErr instanceof Error ? firstErr.message : String(firstErr),
        });
        if (code === 'permission-denied' || code === 'unauthenticated') {
          await activeUser.getIdToken(true);
          await setDoc(docRef, cleanData, { merge: editingPublished });
        } else {
          throw firstErr;
        }
      }
      setSavedTimestamps({
        slug: parsed.data.slug,
        createdAt: parsed.data.createdAt,
        expiresAt: parsed.data.expiresAt,
      });
      clearAutoSave();
      if (editingPublished) {
        setDraftNotice(t('changesSavedToast'));
        setPublishing(false);
        router.push('/account?tab=designs');
      } else if (isPaidTheme) {
        router.push(`/upgrade/${parsed.data.slug}?tier=${activeTheme.requiredTier}`);
      } else {
        router.push(`/share/${parsed.data.slug}`);
      }
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      console.error('[Create] Publish write failed (final):', {
        path: targetPath,
        uid: activeUser.uid,
        code,
        message: err instanceof Error ? err.message : String(err),
      });
      const friendly = toFriendlyError(err, 'Could not complete publishing right now.');
      setErrorMsg(friendly.message);
      setErrorHint(`${friendly.hint} Your draft is safe on this device.`);
      setPublishing(false);
    }
  };

  const openLivePreview = () => {
    setPreviewLocale(language);
    setPreviewStageOpen(false);
    setPreviewSession((n) => n + 1);
    window.history.pushState({ zariCreatePreview: true }, '', window.location.href);
    setPreviewModalOpen(true);
  };

  const previewInvitation = useMemo<Invitation>(() => {
    const nowIso = new Date().toISOString();
    const previewDict = getDictionary(language);
    const cleanSubEvents = subEvents.map((ev, i) => ({
      ...ev,
      id: ev.id || `event-${i + 1}`,
      title: ev.title.trim() || previewDict.defaultCeremonyTitle,
      venueName: ev.venueName.trim() || previewDict.defaultVenueTba,
      address: ev.address.trim() || previewDict.defaultLocationShared,
    }));
    const displayCategory =
      eventCategory === 'Wedding Celebration'
        ? previewDict.defaultWeddingCategory
        : eventCategory;
    return {
      slug: `demo-${effectiveSlug || 'preview'}`,
      ownerUid: user?.uid ?? 'preview',
      planTier: activeTheme.requiredTier,
      watermarkEnabled: activeTheme.requiredTier === 'signature',
      currency: 'INR',
      timezone,
      religion,
      eventCategory: displayCategory,
      themeId,
      openingStyle,
      openingDurationMs,
      waxSealColor,
      envelopeColor,
      sacredHeader,
      verseId: verseId !== 'none' ? verseId : undefined,
      customVerseText: customVerseText.trim() || undefined,
      customVerseTranslation: customVerseTranslation.trim() || undefined,
      photoOptionalMode,
      language,
      isRtl: language === 'ur',
      hostNames:
        hostNames.trim() || (isNonWedding ? 'Your Family' : previewDict.defaultBrideGroom),
      headline: headline.trim() || previewDict.openingNote,
      greetingLine: greetingLine.trim(),
      heroImageUrl: !photoOptionalMode && galleryUrls[0] ? galleryUrls[0] : undefined,
      galleryUrls,
      subEvents: cleanSubEvents,
      interactiveExtras: {
        dayNightSlider,
        scratchCardText: scratchCardText.trim() || undefined,
        confettiPreset: activeTheme.confettiPreset,
        blessingsWallEnabled,
        rsvpEnabled,
        festiveCrackersEnabled: showCrackersOption ? festiveCrackersEnabled : false,
        triviaQuestion: isTriviaTheme(themeId) ? triviaQuestion.trim() || undefined : undefined,
        triviaOptions: isTriviaTheme(themeId)
          ? triviaOptions.map((o) => o.trim()).filter(Boolean).length >= 2
            ? triviaOptions.map((o) => o.trim()).filter(Boolean)
            : undefined
          : undefined,
        triviaCorrectIndex: isTriviaTheme(themeId) ? triviaCorrectIndex : undefined,
      },
      aiCreditsUsed: 0,
      voiceNoteUrl: voiceNoteUrl.trim() || undefined,
      customMonogram: customMonogram.trim() || undefined,
      enableScratchReveal: enableScratchReveal || undefined,
      weddingHashtag:
        weddingHashtag.trim() && /^#[A-Za-z0-9_]{1,13}$/.test(weddingHashtag.trim())
          ? weddingHashtag.trim()
          : undefined,
      whatsappGroupUrl:
        whatsappGroupUrl.trim() &&
        /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9_-]+(\?.*)?$/.test(whatsappGroupUrl.trim())
          ? whatsappGroupUrl.trim()
          : undefined,
      status: 'draft',
      createdAt: nowIso,
      expiresAt: nowIso,
    };
  }, [
    subEvents,
    effectiveSlug,
    user?.uid,
    activeTheme,
    timezone,
    religion,
    eventCategory,
    themeId,
    openingStyle,
    openingDurationMs,
    waxSealColor,
    envelopeColor,
    sacredHeader,
    verseId,
    customVerseText,
    customVerseTranslation,
    photoOptionalMode,
    language,
    hostNames,
    isNonWedding,
    headline,
    greetingLine,
    galleryUrls,
    dayNightSlider,
    scratchCardText,
    blessingsWallEnabled,
    rsvpEnabled,
    festiveCrackersEnabled,
    showCrackersOption,
    triviaQuestion,
    triviaOptions,
    triviaCorrectIndex,
    voiceNoteUrl,
    customMonogram,
    enableScratchReveal,
    weddingHashtag,
    whatsappGroupUrl,
  ]);

  const PreviewCard = (
    <div
      dir={language === 'ur' ? 'rtl' : 'ltr'}
      className="relative mx-auto flex min-h-[420px] w-full max-w-[340px] flex-col items-center justify-center gap-4 overflow-hidden rounded-2xl border p-6 text-center shadow-lg"
      style={{
        backgroundColor: activeTheme.palette.surface,
        borderColor: activeTheme.palette.accent,
        color: activeTheme.palette.ink,
      }}
    >
      {activeTheme.artAssets.paperTexture && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={activeTheme.artAssets.paperTexture}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-multiply"
        />
      )}
      <div className="relative z-10 flex flex-col items-center gap-3.5">
        <SacredHeaderMark header={sacredHeader} color={activeTheme.palette.accent} />
        <p className="font-sans text-[10px] uppercase tracking-[0.2em]" style={{ color: activeTheme.palette.accent }}>
          {eventCategory}
        </p>
      {!photoOptionalMode && galleryUrls[0] ? (
        <div className="relative h-28 w-24 overflow-hidden rounded-t-full border" style={{ borderColor: activeTheme.palette.accent }}>
          <Image src={galleryUrls[0]} alt="Preview" fill sizes="96px" className="object-cover" />
        </div>
      ) : (
        <MonogramCrest
          hostNames={hostNames || 'A & R'}
          accent={activeTheme.palette.accent}
          surface={activeTheme.palette.surface}
          size={104}
          isRtl={language === 'ur'}
          customMonogram={customMonogram.trim() || undefined}
        />
      )}
      <h3 className="font-serif text-2xl font-medium">{hostNames || 'Host Names'}</h3>
      <p className="text-xs leading-relaxed" style={{ color: activeTheme.palette.inkMuted }}>
        {headline}
      </p>
      {subEvents[0]?.venueName && (
        <p className="font-sans text-[10px] uppercase tracking-[0.14em]" style={{ color: activeTheme.palette.accent }}>
          {formatPrettyEventDate(subEvents[0].dateIso)} · {subEvents[0].venueName}
        </p>
      )}
      </div>
    </div>
  );

  return (
    <main
      className="min-h-[100dvh] px-4 pb-28 pt-6 sm:px-8 lg:pb-10"
      style={{ backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
    >
      <div className="mx-auto max-w-6xl">
        <header
          className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b pb-4"
          style={{ borderColor: 'var(--portal-border)' }}
        >
          <button
            type="button"
            onClick={() => requestExit('/')}
            aria-label="Zari Home"
            className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium uppercase tracking-[0.16em]"
            style={{ color: 'var(--portal-accent-strong)' }}
          >
            <ZariBrandMark variant="compact" />
            <Home className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Home</span>
          </button>

          <div className="flex items-center gap-2">
            {savedLocallyAt && (
              <span
                className="hidden rounded-full border px-2.5 py-1 text-[9px] uppercase tracking-[0.14em] sm:inline-block"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--portal-accent-strong)' }}
              >
                Saved locally
              </span>
            )}
            {user?.isAnonymous !== false && (
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="zari-btn-secondary hidden min-h-[40px] rounded-full border px-3.5 text-[10px] font-medium uppercase tracking-[0.14em] sm:inline-flex sm:items-center"
              >
                Sign in with Google
              </button>
            )}
            <button
              type="button"
              onClick={() => toggleLiveEditMode(true)}
              className="inline-flex min-h-[38px] touch-manipulation items-center gap-1.5 rounded-full border px-3 text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors hover:opacity-90"
              style={{
                borderColor: 'var(--accent-gold)',
                backgroundColor: 'rgba(200, 162, 74, 0.14)',
                color: 'var(--portal-accent-strong)',
              }}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('liveEditMode')}</span>
            </button>
            <button
              type="button"
              onClick={openLivePreview}
              aria-label={t('previewLabel')}
              className="hidden min-h-[40px] touch-manipulation items-center gap-1.5 rounded-full border px-3.5 text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors hover:opacity-90 lg:inline-flex"
              style={{
                borderColor: 'var(--accent-gold)',
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--portal-accent-strong)',
              }}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('previewLabel')}</span>
            </button>
            <PortalThemeToggle />
          </div>
        </header>

        {/* Unsaved Auto-Save Draft Recovery Banner (CR-26) */}
        {editLoading && (
          <div
            role="status"
            className="mb-4 rounded-2xl border px-4 py-3 text-xs"
            style={{
              borderColor: 'var(--accent-gold)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
            }}
          >
            Loading saved invitation details...
          </div>
        )}
        {pendingRestore && (
          <div
            role="status"
            dir="ltr"
            className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs"
            style={{
              borderColor: 'var(--accent-gold)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
            }}
          >
            <span>
              <strong style={{ color: 'var(--portal-accent-strong)' }}>Unsaved draft found</strong>
              {pendingRestore.brideName || pendingRestore.groomName
                ? ` · ${[pendingRestore.brideName, pendingRestore.groomName].filter(Boolean).join(' & ')}`
                : ''}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={restoreAutoSave}
                className="min-h-[36px] rounded-full bg-[#C8A24A] px-3.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0B0B0C]"
              >
                Restore
              </button>
              <button
                type="button"
                onClick={clearAutoSave}
                className="min-h-[36px] rounded-full border px-3.5 text-[10px] font-medium uppercase tracking-[0.14em]"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
              >
                Discard
              </button>
            </div>
          </div>
        )}

        {/* Compact Pinned Selected Design Chip (CR-22) */}
        <div
          dir="ltr"
          className="mb-4 flex items-center justify-between gap-3 rounded-2xl border px-3 py-2"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-lg border border-[#C8A24A]/35">
              <TemplateCardPreview theme={activeTheme} compact />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate font-serif text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                  {activeTheme.name}
                </p>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.12em] ${
                    activeTheme.requiredTier === 'concierge'
                      ? 'border border-[#C8A24A]/70 bg-[#3B0D19] text-[#F2D88F]'
                      : activeTheme.requiredTier === 'royal'
                        ? 'bg-[#C8A24A] text-[#0B0B0C]'
                        : 'border border-slate-400/50 bg-slate-200/70 text-slate-800 dark:border-white/25 dark:bg-black/50 dark:text-[#FAF6F0]'
                  }`}
                >
                  {activeTheme.requiredTier}
                </span>
              </div>
              <p className="truncate text-[10px] uppercase tracking-[0.12em]" style={{ color: 'var(--text-secondary)' }}>
                {activeTheme.motifLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleChangeDesign}
            className="min-h-[38px] shrink-0 touch-manipulation rounded-full border px-3.5 text-[10px] font-medium uppercase tracking-[0.14em] transition-colors hover:opacity-85"
            style={{ borderColor: 'var(--accent-gold)', color: 'var(--portal-accent-strong)' }}
          >
            Change
          </button>
        </div>

        {/* Step Indicator */}
        <div className="mb-6 grid grid-cols-4 gap-1.5 sm:gap-2">
          {['Style', 'Details', 'Extras', 'Publish'].map((lbl, idx) => {
            const n = idx + 1;
            const active = step === n;
            const done = step > n;
            return (
              <button
                key={lbl}
                type="button"
                onClick={() => setStep(n)}
                className={`flex min-h-[42px] items-center justify-center gap-1 whitespace-nowrap rounded-full border px-1 text-[9.5px] font-medium uppercase tracking-[0.06em] sm:gap-1.5 sm:px-2 sm:text-[10px] sm:tracking-[0.14em] ${
                  active ? 'zari-btn-primary' : 'zari-btn-secondary'
                }`}
              >
                {done && <Check className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />}
                <span>
                  {n}. {lbl}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Form Column */}
          <div
            className="flex flex-col gap-6 rounded-2xl border p-5 sm:p-7 lg:col-span-8"
            style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
          >
            {step === 1 && (
              <div className="flex flex-col gap-5">
                <h1 className="font-serif text-3xl font-medium">Culture, Theme &amp; Style</h1>

                <div className="grid grid-cols-1 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                      Event Type
                    </span>
                    <ZariSelect
                      value={eventCategory}
                      onChange={setEventCategory}
                      ariaLabel="Event Type"
                      options={EVENT_TYPES.map((ev) => ({ value: ev, label: ev }))}
                    />
                  </div>
                </div>

                <div
                  ref={pickerRef}
                  className={`flex flex-col gap-3 scroll-mt-20 rounded-2xl transition-all duration-300 ${
                    pickerHighlight
                      ? 'p-2.5 ring-2 ring-[#F2D88F] shadow-[0_0_24px_rgba(242,216,143,0.32)]'
                      : ''
                  }`}
                >
                  <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                    Choose Design (tier is fixed per template)
                  </span>

                  {/* Religion-free Aesthetic Filter Chips — semantic light/dark contrast (BUG-21 #6) */}
                  <div className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {AESTHETIC_CHIPS.map((chip) => {
                      const active = aestheticFilter === chip.id;
                      return (
                        <button
                          key={chip.id}
                          type="button"
                          onClick={() => {
                            setAestheticFilter(chip.id);
                          }}
                          className="min-h-[38px] shrink-0 rounded-full border px-3.5 text-[10px] font-medium uppercase tracking-[0.12em] transition-colors"
                          style={{
                            borderColor: active ? '#C8A24A' : 'var(--border-subtle)',
                            backgroundColor: active ? '#C8A24A' : 'var(--bg-elevated)',
                            color: active ? '#0B0B0C' : 'var(--text-primary)',
                          }}
                        >
                          {chip.label}
                        </button>
                      );
                    })}
                  </div>

                  {(() => {
                    const matching = THEME_REGISTRY.filter(
                      (t) => themeVisibility[t.id] !== false && matchCreateAesthetic(t, aestheticFilter)
                    );
                    return (
                      <>
                        {matching.length > 4 && (
                          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--accent-gold)' }}>
                            <span>{matching.length} designs</span>
                            <span>Swipe →</span>
                          </div>
                        )}
                        <div className="grid auto-cols-[calc(50%-0.375rem)] grid-flow-col grid-rows-2 gap-3 overflow-x-auto snap-x snap-mandatory pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                          {matching.map((t) => {
                            const active = t.id === themeId;
                            return (
                              <button
                                key={t.id}
                                type="button"
                                onClick={() => {
                                  setThemeId(t.id);
                                  setOpeningStyle(t.defaultOpening);
                                  setReligion(t.tradition);
                                }}
                                className={`group relative flex snap-start flex-col overflow-hidden rounded-xl border text-start transition-colors ${
                                  active ? 'border-[#C8A24A] ring-2 ring-[#C8A24A]' : 'border-[#C8A24A]/25 hover:border-[#C8A24A]/60'
                                }`}
                                style={{ backgroundColor: '#121110' }}
                              >
                                <div className="relative aspect-[4/3] w-full overflow-hidden">
                                  <TemplateCardPreview theme={t} compact />
                                  <span
                                    className="absolute end-1.5 top-1.5 z-20 rounded-full px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.12em]"
                                    style={{
                                      backgroundColor: t.requiredTier === 'royal' ? '#C8A24A' : 'rgba(11,11,12,0.84)',
                                      color: t.requiredTier === 'royal' ? '#0B0B0C' : '#F2D88F',
                                    }}
                                  >
                                    {t.requiredTier}
                                  </span>
                                </div>
                                <span className="line-clamp-2 border-t border-[#C8A24A]/20 bg-[#111113] px-2.5 py-2 text-[11px] font-medium leading-tight text-[#FAF6F0]">
                                  {t.name}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </>
                    );
                  })()}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                      Opening Ritual
                    </span>
                    <ZariSelect
                      value={openingStyle}
                      onChange={(v) => setOpeningStyle(v as OpeningStyle)}
                      ariaLabel="Opening Ritual"
                      options={[
                        ...OPENINGS.map((op) => ({
                          value: op.id,
                          label: op.id === 'golden-cord-pull' ? t('openingGoldenCordPull') : op.label,
                          sublabel: op.badge,
                        })),
                        ...customRituals.map((cr) => ({
                          value:
                            cr.baseType === 'doors-split'
                              ? 'bifold-doors'
                              : cr.baseType === 'curtain-part'
                                ? 'velvet-curtains'
                                : cr.baseType === 'silk-bow-untie'
                                  ? 'latkan-ribbon-untie'
                                  : cr.baseType === 'tassel-pull'
                                    ? 'toran-pull'
                                    : cr.baseType === 'envelope-glow'
                                      ? 'seam-glow-envelope'
                                      : 'wax-envelope',
                          label: `${cr.name} (Custom)`,
                          sublabel: cr.hintLabel,
                        })),
                      ]}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                      Language
                    </span>
                    <ZariSelect
                      value={language}
                      onChange={(v) => setLanguage(v as LocaleCode)}
                      ariaLabel="Language"
                      options={SUPPORTED_LOCALES.map((loc) => ({
                        value: loc.code,
                        label: `${loc.nativeName} (${loc.dir.toUpperCase()})`,
                      }))}
                    />
                  </div>
                </div>

                {/* CR-56: Designer Opening Duration preset pills (>= 44px touch targets) */}
                <div className="flex flex-col gap-2">
                  <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                    {t('openingDuration')}
                  </span>
                  <div
                    role="radiogroup"
                    aria-label={t('openingDuration')}
                    className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                  >
                    {[
                      { ms: 1500 as OpeningDurationMs, label: '1.5s', sub: t('durationQuick') },
                      { ms: 2200 as OpeningDurationMs, label: '2.2s', sub: t('durationBalanced') },
                      { ms: 3000 as OpeningDurationMs, label: '3.0s', sub: t('durationCeremonial') },
                      { ms: 4000 as OpeningDurationMs, label: '4.0s', sub: t('durationGrand') },
                    ].map((opt) => {
                      const active = openingDurationMs === opt.ms;
                      return (
                        <button
                          key={opt.ms}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setOpeningDurationMs(opt.ms)}
                          className="flex min-h-[44px] touch-manipulation flex-col items-center justify-center rounded-xl border px-2 py-1.5 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A24A]"
                          style={{
                            backgroundColor: active ? 'rgba(200, 162, 74, 0.16)' : 'transparent',
                            borderColor: active ? '#C8A24A' : 'var(--portal-border)',
                            color: active ? '#C8A24A' : 'var(--portal-ink)',
                          }}
                        >
                          <span className="text-xs font-semibold tabular-nums">{opt.label}</span>
                          <span
                            className="text-[9px] uppercase tracking-[0.12em]"
                            style={{ color: active ? '#C8A24A' : 'var(--portal-ink-muted)' }}
                          >
                            {opt.sub}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                    {t('waxSealTint')}
                  </span>
                  <div
                    role="radiogroup"
                    aria-label={t('waxSealTint')}
                    className="grid grid-cols-7 gap-1.5 sm:flex sm:flex-wrap sm:gap-2.5"
                  >
                    <button
                      type="button"
                      role="radio"
                      aria-checked={!waxSealColor}
                      aria-label={`${t('waxSealTint')}: ${t('themeDefaultSwatch')}`}
                      title={t('themeDefaultSwatch')}
                      onClick={() => setWaxSealColor(undefined)}
                      className="flex h-10 w-10 touch-manipulation items-center justify-center justify-self-center rounded-full border-2 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A24A] sm:h-11 sm:w-11"
                      style={{
                        borderColor: !waxSealColor ? '#C8A24A' : 'var(--portal-border)',
                        transform: !waxSealColor ? 'scale(1.06)' : undefined,
                      }}
                    >
                      <span
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 text-[9px] font-semibold uppercase sm:h-8 sm:w-8"
                        style={{ backgroundColor: activeTheme.palette.sealBg, color: '#F2D88F' }}
                      >
                        Def
                      </span>
                    </button>
                    {WAX_SEAL_SWATCHES.map((sw) => {
                      const active = waxSealColor === sw.value;
                      return (
                        <button
                          key={sw.value}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          aria-label={`${t('waxSealTint')}: ${sw.label}`}
                          title={sw.label}
                          onClick={() => setWaxSealColor(sw.value)}
                          className="flex h-10 w-10 touch-manipulation items-center justify-center justify-self-center rounded-full border-2 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A24A] sm:h-11 sm:w-11"
                          style={{
                            borderColor: active ? '#C8A24A' : 'var(--portal-border)',
                            transform: active ? 'scale(1.06)' : undefined,
                          }}
                        >
                          <span
                            className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 shadow-inner sm:h-8 sm:w-8"
                            style={{ backgroundColor: sw.value }}
                          >
                            {active && (
                              <Check
                                className="h-3.5 w-3.5"
                                style={{ color: sw.accent ?? '#F2D88F' }}
                                aria-hidden="true"
                              />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {openingStyle === 'wax-envelope' && (
                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                      {t('envelopeTint')}
                    </span>
                    <div
                      role="radiogroup"
                      aria-label={t('envelopeTint')}
                      className="grid grid-cols-7 gap-1.5 sm:flex sm:flex-wrap sm:gap-2.5"
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={!envelopeColor}
                        aria-label={`${t('envelopeTint')}: ${t('themeDefaultSwatch')}`}
                        title={t('themeDefaultSwatch')}
                        onClick={() => setEnvelopeColor(undefined)}
                        className="flex h-10 w-10 touch-manipulation items-center justify-center justify-self-center rounded-full border-2 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A24A] sm:h-11 sm:w-11"
                        style={{
                          borderColor: !envelopeColor ? '#C8A24A' : 'var(--portal-border)',
                          transform: !envelopeColor ? 'scale(1.06)' : undefined,
                        }}
                      >
                        <span
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-black/15 text-[9px] font-semibold uppercase sm:h-8 sm:w-8"
                          style={{
                            backgroundColor: activeTheme.palette.surface,
                            color: activeTheme.palette.ink,
                          }}
                        >
                          Def
                        </span>
                      </button>
                      {ENVELOPE_COLOR_SWATCHES.map((sw) => {
                        const active = envelopeColor === sw.value;
                        const isDark = sw.envelope?.isDarkPaper ?? false;
                        return (
                          <button
                            key={sw.value}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            aria-label={`${t('envelopeTint')}: ${sw.label}`}
                            title={sw.label}
                            onClick={() => setEnvelopeColor(sw.value)}
                            className="flex h-10 w-10 touch-manipulation items-center justify-center justify-self-center rounded-full border-2 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A24A] sm:h-11 sm:w-11"
                            style={{
                              borderColor: active ? '#C8A24A' : 'var(--portal-border)',
                              transform: active ? 'scale(1.06)' : undefined,
                            }}
                          >
                            <span
                              className="flex h-7 w-7 items-center justify-center rounded-full border border-black/15 shadow-inner sm:h-8 sm:w-8"
                              style={{ backgroundColor: sw.value }}
                            >
                              {active && (
                                <Check
                                  className="h-3.5 w-3.5"
                                  style={{ color: isDark ? '#F2D88F' : '#201506' }}
                                  aria-hidden="true"
                                />
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                    Opt-In Sacred Header
                  </span>
                  <ZariSelect
                    value={sacredHeader}
                    onChange={(v) => setSacredHeader(v as SacredHeader)}
                    ariaLabel="Opt-In Sacred Header"
                    options={allowedSacredHeaders.map((sh) => ({
                      value: sh,
                      label: SACRED_LABELS[sh],
                    }))}
                  />
                </div>

                <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm" style={{ borderColor: 'var(--portal-border)' }}>
                  <input
                    type="checkbox"
                    checked={photoOptionalMode}
                    onChange={(e) => setPhotoOptionalMode(e.target.checked)}
                    className="h-4 w-4 accent-[#C8A24A]"
                  />
                  <span>Photo-Optional Monogram Mode (ornate gold crest instead of portrait)</span>
                </label>
              </div>
            )}

            {step === 2 && (() => {
              const namesDone = Boolean(brideName.trim() && (isNonWedding || groomName.trim()));
              const copyDone = Boolean(headline.trim());
              const eventsDone = Boolean(subEvents[0]?.venueName?.trim());
              const toggleCard = (id: 'names' | 'scan' | 'copy' | 'events') => setOpenAccordion(id);

              const AccordionHeader = ({
                id,
                title,
                summary,
                done,
                stepNum,
              }: {
                id: 'names' | 'scan' | 'copy' | 'events';
                title: string;
                summary: string;
                done?: boolean;
                stepNum: string;
              }) => {
                const isOpen = openAccordion === id;
                return (
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleCard(id)}
                    className="flex min-h-[54px] w-full touch-manipulation items-center justify-between gap-3 py-3 text-start transition-colors hover:opacity-90"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold"
                        style={
                          done
                            ? { borderColor: '#C8A24A', backgroundColor: '#C8A24A', color: '#0B0B0C' }
                            : { borderColor: 'var(--accent-gold)', color: 'var(--portal-accent-strong)' }
                        }
                      >
                        {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : stepNum}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-serif text-lg font-medium leading-tight text-[var(--text-primary)]">
                          {title}
                        </p>
                        <p className="truncate text-[11px] text-[var(--text-secondary)]">{summary}</p>
                      </div>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-[#C8A24A]" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-[#C8A24A]/70" aria-hidden="true" />
                    )}
                  </button>
                );
              };

              return (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-3 border-b border-[#C8A24A]/20 pb-4">
                    <h1 className="font-serif text-3xl font-medium">Details &amp; Itinerary</h1>

                    {/* Slim 1-line Auto-Fill selector (CR-41A) */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--accent-gold)' }}>
                        Auto-Fill
                      </span>
                      <div
                        className="inline-flex rounded-full border p-0.5"
                        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
                      >
                        {(
                          [
                            { id: 'scan', label: t('autoFillScanCard'), unlocked: canScanCard, reqTier: 'royal' as const },
                            { id: 'json', label: t('autoFillPasteJson'), unlocked: canPasteJson, reqTier: 'royal' as const },
                            { id: 'manual', label: t('autoFillManual'), unlocked: true, reqTier: 'royal' as const },
                          ] as const
                        ).map((opt) => {
                          const active = autoFillMode === opt.id && opt.unlocked;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                if (!opt.unlocked) {
                                  setLockedPrefillNotice('royal');
                                  return;
                                }
                                setLockedPrefillNotice(null);
                                setAutoFillMode(opt.id);
                                if (pendingRestore && opt.id !== 'manual') setPendingRestore(null);
                              }}
                              className={`inline-flex min-h-[34px] items-center gap-1 rounded-full px-3 text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors ${
                                opt.unlocked ? '' : 'opacity-65'
                              }`}
                              style={
                                active
                                  ? { backgroundColor: '#C8A24A', color: '#0B0B0C' }
                                  : { color: 'var(--text-secondary)' }
                              }
                            >
                              {!opt.unlocked && <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />}
                              <span>{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {lockedPrefillNotice && (
                      <div
                        role="status"
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-[11px]"
                        style={{
                          borderColor: 'var(--accent-gold)',
                          backgroundColor: 'var(--bg-elevated)',
                          color: 'var(--text-primary)',
                        }}
                      >
                          <span>
                            AI Card Scanner and Paste JSON (Any AI App) are unlocked on Royal (₹499) and Concierge (₹999) plans.
                          </span>
                        <a
                          href={
                            editingMeta?.slug
                              ? `/upgrade/${encodeURIComponent(editingMeta.slug)}?tier=${lockedPrefillNotice}`
                              : '/plans'
                          }
                          className="shrink-0 font-semibold uppercase tracking-[0.12em] underline underline-offset-4"
                          style={{ color: 'var(--portal-accent-strong)' }}
                        >
                          Upgrade →
                        </a>
                      </div>
                    )}

                    {autoFillMode !== 'manual' &&
                      ((autoFillMode === 'scan' && canScanCard) ||
                        (autoFillMode === 'json' && canPasteJson)) && (
                      <div className="flex flex-col gap-2 pt-1">
                        <CardReaderBox
                          aiScannerEnabled={aiFlags.aiCardScannerEnabled}
                          controlledMode={autoFillMode}
                          hideModeTabs
                          inviteSlug={editingMeta?.slug}
                          getIdToken={async () => (user ? user.getIdToken() : null)}
                          onSignInPrompt={handleGoogleSignIn}
                          onApply={applyParsedCard}
                        />
                        {aiFlags.aiEnabled && autoFillMode === 'scan' && (
                          <PasteToFillDrawer onApply={applyExtractedInvite} />
                        )}
                      </div>
                    )}
                  </div>

                  <LiveMiniCardPreview
                    theme={activeTheme}
                    hostNames={hostNames}
                    cityOrDate={
                      subEvents[0]?.venueName?.trim() ||
                      (subEvents[0]?.dateIso ? formatPrettyEventDate(subEvents[0].dateIso) : '') ||
                      greetingLine.trim() ||
                      activeTheme.name
                    }
                    sacredHeader={sacredHeader}
                    photoOptionalMode={photoOptionalMode}
                    isRtl={language === 'ur'}
                    waxSealColor={waxSealColor}
                    customMonogram={customMonogram.trim() || undefined}
                    label={t('livePreviewTitle')}
                  />

                  {/* Single-surface editorial sections separated by antique-gold hairlines */}
                  <div className="border-b border-[#C8A24A]/20 pb-2">
                    <AccordionHeader
                      id="names"
                      stepNum="1"
                      title={isNonWedding ? 'Host & Honoree Names' : 'Bride & Groom Names'}
                      summary={hostNames || 'Tap to enter names'}
                      done={namesDone}
                    />
                    {openAccordion === 'names' && (
                      <div className="flex flex-col gap-3 pb-4 pt-2">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <label className="flex flex-col gap-1">
                            <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                              {isNonWedding ? 'Host / Family Name *' : "Bride's Name *"}
                            </span>
                            <input
                              type="text"
                              data-field="brideName"
                              required
                              maxLength={80}
                              value={brideName}
                              onBlur={() => handleFieldBlur('brideName')}
                              onCompositionStart={() => { isComposingRef.current = true; }}
                              onCompositionEnd={(e) => {
                                isComposingRef.current = false;
                                setBrideName(e.currentTarget.value);
                              }}
                              onChange={(e) => {
                                const val = e.target.value;
                                setBrideName(val);
                                if (pendingRestore) setPendingRestore(null);
                                if (!isComposingRef.current) clearFieldErrorIfFixed('brideName', { bride: val });
                              }}
                              placeholder={isNonWedding ? 'e.g. Sharma Family' : 'e.g. Meera'}
                              className="min-h-[44px] border-b bg-transparent px-0 text-sm text-[var(--text-primary)] placeholder:opacity-45 focus:border-[var(--accent-gold)] focus:outline-none"
                              style={{ borderColor: touchedFields.brideName && fieldErrors.brideName ? '#FBBF24' : 'rgba(200,162,74,0.35)' }}
                            />
                            {touchedFields.brideName && fieldErrors.brideName && (
                              <span className="text-[11px] text-amber-300/90">{fieldErrors.brideName}</span>
                            )}
                          </label>
                          <label className="flex flex-col gap-1">
                            <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                              {isNonWedding ? 'Honoree Name (Optional)' : "Groom's Name *"}
                            </span>
                            <input
                              type="text"
                              data-field="groomName"
                              required={!isNonWedding}
                              maxLength={80}
                              value={groomName}
                              onBlur={() => handleFieldBlur('groomName')}
                              onCompositionStart={() => { isComposingRef.current = true; }}
                              onCompositionEnd={(e) => {
                                isComposingRef.current = false;
                                setGroomName(e.currentTarget.value);
                              }}
                              onChange={(e) => {
                                const val = e.target.value;
                                setGroomName(val);
                                if (pendingRestore) setPendingRestore(null);
                                if (!isComposingRef.current) clearFieldErrorIfFixed('groomName', { groom: val });
                              }}
                              placeholder={isNonWedding ? 'e.g. Baby Aarav' : 'e.g. Arjun'}
                              className="min-h-[44px] border-b bg-transparent px-0 text-sm text-[var(--text-primary)] placeholder:opacity-45 focus:border-[var(--accent-gold)] focus:outline-none"
                              style={{ borderColor: touchedFields.groomName && fieldErrors.groomName ? '#FBBF24' : 'rgba(200,162,74,0.35)' }}
                            />
                            {touchedFields.groomName && fieldErrors.groomName && (
                              <span className="text-[11px] text-amber-300/90">{fieldErrors.groomName}</span>
                            )}
                          </label>
                        </div>
                        {!isNonWedding && brideName.trim() && groomName.trim() && (
                          <button
                            type="button"
                            onClick={() => setGroomFirst((p) => !p)}
                            className="self-start text-[10px] uppercase tracking-[0.14em] text-[#C8A24A] underline underline-offset-4"
                          >
                            Display order: {hostNames} (tap to swap)
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Headline, City & Optional Verse */}
                  <div className="border-b border-[#C8A24A]/20 pb-2">
                    <AccordionHeader
                      id="copy"
                      stepNum="2"
                      title="Headline, City & Optional Verse"
                      summary={greetingLine.trim() || (verseId !== 'none' ? 'Verse selected' : 'Editable greeting & timezone')}
                      done={copyDone}
                    />
                    {openAccordion === 'copy' && (
                      <div className="flex flex-col gap-4 pb-4 pt-2">
                        <label className="flex flex-col gap-1">
                          <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                            Invitation Headline (Editable) *
                          </span>
                          <textarea
                            rows={2}
                            data-field="headline"
                            maxLength={180}
                            value={headline}
                            onBlur={() => handleFieldBlur('headline')}
                            onChange={(e) => {
                              const val = e.target.value;
                              setHeadline(val);
                              if (pendingRestore) setPendingRestore(null);
                              clearFieldErrorIfFixed('headline', { headline: val });
                            }}
                            className="resize-none border-b bg-transparent px-0 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-none"
                            style={{ borderColor: touchedFields.headline && fieldErrors.headline ? '#FBBF24' : 'rgba(200,162,74,0.35)' }}
                          />
                          {touchedFields.headline && fieldErrors.headline && (
                            <span className="text-[11px] text-amber-300/90">{fieldErrors.headline}</span>
                          )}
                        </label>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <label className="flex flex-col gap-1">
                            <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                              City / Subtitle Line
                            </span>
                            <input
                              type="text"
                              maxLength={240}
                              value={greetingLine}
                              onChange={(e) => {
                                setGreetingLine(e.target.value);
                                if (pendingRestore) setPendingRestore(null);
                              }}
                              placeholder="e.g. Bengaluru, Karnataka"
                              className="min-h-[44px] border-b border-[#C8A24A]/35 bg-transparent px-0 text-sm text-[var(--text-primary)] placeholder:opacity-45 focus:border-[var(--accent-gold)] focus:outline-none"
                            />
                          </label>

                          <div className="flex flex-col gap-1">
                            <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                              Timezone
                            </span>
                            <ZariSelect
                              value={timezone}
                              onChange={setTimezoneOverride}
                              ariaLabel="Timezone"
                              options={Array.from(
                                new Set([
                                  detectedTimezone === 'Asia/Calcutta' ? 'Asia/Kolkata' : detectedTimezone,
                                  ...COMMON_TIMEZONES,
                                ])
                              ).map((tz) => ({
                                value: tz,
                                label: tz === 'Asia/Calcutta' ? 'Asia/Kolkata' : tz,
                              }))}
                            />
                          </div>
                        </div>

                        {/* Flattened Optional Verse section — no nested accordion chevron (BUG-22 #6) */}
                        <div className="flex flex-col gap-2.5 pt-2">
                          <span
                            className="text-[10px] font-medium uppercase tracking-[0.16em]"
                            style={{ color: 'var(--portal-accent)' }}
                          >
                            Optional Sacred / Poetic Verse
                          </span>
                          <ZariSelect
                            value={verseId}
                            onChange={setVerseId}
                            ariaLabel="Opt-In Sacred or Poetic Verse"
                            options={[
                              { value: 'none', label: 'None / Minimal' },
                              ...getVersesForReligion(religion).map((v) => ({
                                value: v.id,
                                label: v.label,
                                sublabel: v.tradition === 'universal' ? 'Universal Poetic' : undefined,
                              })),
                            ]}
                          />
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <input
                              type="text"
                              maxLength={280}
                              value={customVerseText}
                              onChange={(e) => setCustomVerseText(e.target.value)}
                              placeholder="Optional custom verse / quote override"
                              className="min-h-[40px] border-b border-[#C8A24A]/35 bg-transparent px-0 text-xs text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-none"
                            />
                            <input
                              type="text"
                              maxLength={280}
                              value={customVerseTranslation}
                              onChange={(e) => setCustomVerseTranslation(e.target.value)}
                              placeholder="Optional English translation"
                              className="min-h-[40px] border-b border-[#C8A24A]/35 bg-transparent px-0 text-xs text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Event Itinerary & Venues (single-surface editorial section) */}
                  <div className="pb-2">
                    <AccordionHeader
                      id="events"
                      stepNum="3"
                      title={`Event Itinerary & Venues (${subEvents.length})`}
                      summary={
                        subEvents[0]?.venueName?.trim()
                          ? `${subEvents[0].title} · ${subEvents[0].venueName}`
                          : 'Add dates, timings & Google Maps venues'
                      }
                      done={eventsDone}
                    />
                    {openAccordion === 'events' && (
                      <div className="flex flex-col gap-4 pb-4 pt-2">
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={addSubEvent}
                            className="zari-btn-secondary inline-flex min-h-[38px] items-center gap-1 rounded-full border px-3 text-[10px] font-medium uppercase tracking-[0.14em]"
                          >
                            <Plus className="h-3.5 w-3.5" /> Add Event
                          </button>
                        </div>

                        {subEvents.map((ev, idx) => (
                          <div
                            key={ev.id}
                            className="flex flex-col gap-3 border-b border-[#C8A24A]/20 pb-5 last:border-b-0 last:pb-0"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--portal-accent)' }}>
                                Function {idx + 1}
                              </span>
                              {subEvents.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => setSubEvents((prev) => prev.filter((_, i) => i !== idx))}
                                  aria-label="Remove event"
                                  className="inline-flex h-8 w-8 items-center justify-center text-rose-300/80 hover:text-rose-200"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              )}
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                              <input
                                type="text"
                                value={ev.title}
                                onChange={(e) => {
                                  updateSubEvent(idx, { title: e.target.value });
                                  if (pendingRestore) setPendingRestore(null);
                                }}
                                placeholder="Title (e.g. Reception)"
                                className="min-h-[44px] border-b border-[#C8A24A]/35 bg-transparent px-0 text-sm text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-none"
                              />
                              <input
                                type="date"
                                min={isAdminUser ? undefined : todayInEventTz}
                                value={ev.dateIso}
                                onChange={(e) => {
                                  updateSubEvent(idx, { dateIso: e.target.value });
                                  if (pendingRestore) setPendingRestore(null);
                                }}
                                className="min-h-[44px] border-b border-[#C8A24A]/35 bg-transparent px-0 text-sm text-[var(--text-primary)] [color-scheme:light] dark:[color-scheme:dark] focus:border-[var(--accent-gold)] focus:outline-none"
                              />
                              <input
                                type="time"
                                value={ev.startTime}
                                onChange={(e) => {
                                  updateSubEvent(idx, { startTime: e.target.value });
                                  if (pendingRestore) setPendingRestore(null);
                                }}
                                className="min-h-[44px] border-b border-[#C8A24A]/35 bg-transparent px-0 text-sm text-[var(--text-primary)] [color-scheme:light] dark:[color-scheme:dark] focus:border-[var(--accent-gold)] focus:outline-none"
                              />
                            </div>

                            {isEventDatePast(ev.dateIso, timezone) && (
                              <p className="text-[11px] text-amber-700 dark:text-amber-300">
                                {isAdminUser
                                  ? `Past date (${ev.dateIso}) — admin test bypass active.`
                                  : `This date (${ev.dateIso}) is in the past for ${timezone === 'Asia/Calcutta' ? 'Asia/Kolkata' : timezone}. Please choose ${todayInEventTz} or later.`}
                              </p>
                            )}
                            {idx > 0 && firstEventDate && ev.dateIso && ev.dateIso < firstEventDate && (
                              <p className="text-[11px] text-amber-700 dark:text-amber-300">
                                {t('eventOrderWarning')}
                              </p>
                            )}

                            <div data-field={idx === 0 ? 'venueName' : undefined} className="flex flex-col gap-1">
                              <VenuePicker
                                venueName={ev.venueName}
                                address={ev.address}
                                mapUrl={ev.mapUrl}
                                onChange={(sel) => {
                                  updateSubEvent(idx, sel);
                                  if (pendingRestore) setPendingRestore(null);
                                  if (idx === 0 && sel.venueName !== undefined) {
                                    clearFieldErrorIfFixed('venueName', { venue: sel.venueName });
                                  }
                                }}
                              />
                              {idx === 0 && touchedFields.venueName && fieldErrors.venueName && (
                                <span className="text-[11px] text-amber-300/90">{fieldErrors.venueName}</span>
                              )}
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                              <input
                                type="text"
                                value={ev.dressCode ?? ''}
                                onChange={(e) => updateSubEvent(idx, { dressCode: e.target.value })}
                                placeholder="Dress Code (optional)"
                                className="min-h-[44px] border-b border-[#C8A24A]/35 bg-transparent px-0 text-sm text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-none"
                              />
                              <DressCodeSwatchPicker
                                colors={ev.dressCodeColors ?? []}
                                onChange={(next) => updateSubEvent(idx, { dressCodeColors: next })}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {step === 3 && (
              <div className="flex flex-col gap-5">
                <h1 className="font-serif text-3xl font-medium">Media &amp; Guest Extras</h1>

                <div className="flex flex-col gap-3 rounded-xl border p-4" style={{ borderColor: 'var(--portal-border)' }}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium">Photos (WebP auto-compressed &lt;250KB)</span>
                    <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--portal-accent)' }}>
                      {galleryUrls.length} / {tierLimits.maxPhotos} {effectiveTier.toUpperCase()}
                    </span>
                  </div>

                  <label className="zari-btn-secondary inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border px-4 text-xs font-medium uppercase tracking-[0.14em]">
                    <Upload className="h-4 w-4" />
                    <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploading}
                      onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
                      className="hidden"
                    />
                  </label>
                  {uploadMsg && <p className="text-xs" style={{ color: 'var(--portal-ink-muted)' }}>{uploadMsg}</p>}
                  {galleryUrls.length > 0 && (
                    <div className="grid grid-cols-3 gap-2">
                      {galleryUrls.map((u) => (
                        <div key={u} className="relative aspect-square overflow-hidden rounded-lg border" style={{ borderColor: 'var(--portal-border)' }}>
                          <Image src={u} alt="Uploaded" fill sizes="100px" className="object-cover" />
                        </div>
                      ))}
                    </div>
                  )}

                  {aiFlags.aiStylizerEnabled && tierLimits.aiStylizer && (
                    <VenueStylizerButton
                      getIdToken={async () => (user ? user.getIdToken() : null)}
                      onStylized={handleStylizedVenue}
                      hasUndo={previousGalleryUrls !== null}
                      onUndo={() => {
                        if (previousGalleryUrls) setGalleryUrls(previousGalleryUrls);
                        setPreviousGalleryUrls(null);
                      }}
                    />
                  )}
                </div>

                <div className="flex flex-col gap-3">
                  <label
                    className={`flex min-h-[44px] items-center justify-between rounded-xl border px-4 py-3 text-sm ${
                      tierCaps.dayNightSlider ? 'cursor-pointer' : 'opacity-55'
                    }`}
                    style={{ borderColor: 'var(--portal-border)' }}
                  >
                    <span>
                      Day-to-Night Ambiance Slider{' '}
                      <span className="block text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                        Opt-in · syncs stops to your real event times
                      </span>
                      <span className="ms-1 rounded-full border border-[#C8A24A]/50 px-2 py-0.5 text-[9px] uppercase tracking-[0.12em] text-[#7D5E16] dark:text-[#F2D88F]">
                        {tierCaps.dayNightSlider ? 'Included' : 'Royal Only'}
                      </span>
                    </span>
                    <input
                      type="checkbox"
                      disabled={!tierCaps.dayNightSlider}
                      checked={dayNightSlider}
                      onChange={(e) => setDayNightSlider(e.target.checked)}
                      className="h-4 w-4 accent-[#C8A24A]"
                    />
                  </label>

                  <label
                    className={`flex flex-col gap-1.5 rounded-xl border p-4 text-sm ${
                      tierCaps.scratchCard ? '' : 'opacity-55'
                    }`}
                    style={{ borderColor: 'var(--portal-border)' }}
                  >
                    <span>
                      Scratch-to-Reveal Note{' '}
                      <span className="ms-1 rounded-full border border-[#C8A24A]/50 px-2 py-0.5 text-[9px] uppercase tracking-[0.12em] text-[#7D5E16] dark:text-[#F2D88F]">
                        {tierCaps.scratchCard ? 'Included' : 'Royal Only'}
                      </span>
                    </span>
                    <input
                      type="text"
                      maxLength={160}
                      disabled={!tierCaps.scratchCard}
                      value={scratchCardText}
                      onChange={(e) => setScratchCardText(e.target.value)}
                      placeholder="e.g. #MeeraWedsArjun · Secret Venue Update"
                      className="min-h-[44px] rounded-lg border px-3 text-sm"
                      style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                    />
                  </label>

                  <label
                    className={`flex min-h-[44px] items-center justify-between rounded-xl border px-4 py-3 text-sm ${
                      tierCaps.blessingsWall ? 'cursor-pointer' : 'opacity-55'
                    }`}
                    style={{ borderColor: 'var(--portal-border)' }}
                  >
                    <span>
                      Blessings Wall{' '}
                      <span className="ms-1 rounded-full border border-[#C8A24A]/50 px-2 py-0.5 text-[9px] uppercase tracking-[0.12em] text-[#7D5E16] dark:text-[#F2D88F]">
                        {tierCaps.blessingsWall ? 'Included' : 'Royal Only'}
                      </span>
                    </span>
                    <input
                      type="checkbox"
                      disabled={!tierCaps.blessingsWall}
                      checked={blessingsWallEnabled}
                      onChange={(e) => setBlessingsWallEnabled(e.target.checked)}
                      className="h-4 w-4 accent-[#C8A24A]"
                    />
                  </label>

                  <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-sm" style={{ borderColor: 'var(--portal-border)' }}>
                    <span>Envelope RSVP Form</span>
                    <input type="checkbox" checked={rsvpEnabled} onChange={(e) => setRsvpEnabled(e.target.checked)} className="h-4 w-4 accent-[#C8A24A]" />
                  </label>

                  {isTriviaTheme(themeId) && (
                    <div
                      className="flex flex-col gap-2.5 rounded-xl border p-4"
                      style={{ borderColor: 'rgba(200,162,74,0.45)', backgroundColor: 'var(--portal-bg)' }}
                    >
                      <span className="text-xs font-medium text-[#F2D88F]">
                        Playful Trivia Mini-Game (Optional)
                      </span>
                      <input
                        type="text"
                        maxLength={160}
                        value={triviaQuestion}
                        onChange={(e) => setTriviaQuestion(e.target.value)}
                        placeholder="Where did we first meet?"
                        className="min-h-[42px] rounded-lg border px-3 text-sm"
                        style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-surface)', color: 'var(--portal-ink)' }}
                      />
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {([0, 1, 2] as const).map((idx) => (
                          <input
                            key={idx}
                            type="text"
                            maxLength={80}
                            value={triviaOptions[idx]}
                            onChange={(e) => {
                              const next: [string, string, string] = [...triviaOptions] as [string, string, string];
                              next[idx] = e.target.value;
                              setTriviaOptions(next);
                            }}
                            placeholder={`Choice ${idx + 1}`}
                            className="min-h-[40px] rounded-lg border px-3 text-xs"
                            style={{
                              borderColor: triviaCorrectIndex === idx ? '#C8A24A' : 'var(--portal-border)',
                              backgroundColor: 'var(--portal-surface)',
                              color: 'var(--portal-ink)',
                            }}
                          />
                        ))}
                      </div>
                      <div className="flex items-center gap-2 text-[11px]" style={{ color: 'var(--portal-ink-muted)' }}>
                        <span>Correct answer:</span>
                        {([0, 1, 2] as const).map((idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setTriviaCorrectIndex(idx)}
                            className="min-h-[32px] rounded-full border px-2.5 text-[10px] font-medium"
                            style={{
                              borderColor: triviaCorrectIndex === idx ? '#C8A24A' : 'var(--portal-border)',
                              color: triviaCorrectIndex === idx ? '#F2D88F' : 'var(--portal-ink-muted)',
                            }}
                          >
                            #{idx + 1}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-sm" style={{ borderColor: 'rgba(200,162,74,0.45)' }}>
                    <span>
                      {t('scratchDateTitle')}{' '}
                      <span className="ms-1 rounded-full border border-[#C8A24A]/50 px-2 py-0.5 text-[9px] uppercase tracking-[0.12em] text-[#F2D88F]">
                        Interactive
                      </span>
                    </span>
                    <input
                      type="checkbox"
                      checked={enableScratchReveal}
                      onChange={(e) => setEnableScratchReveal(e.target.checked)}
                      className="h-4 w-4 accent-[#C8A24A]"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5 rounded-xl border px-4 py-3 text-sm" style={{ borderColor: 'var(--border-subtle)' }}>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--text-secondary)' }}>
                      {t('hashtagSealLabel')}
                    </span>
                    <input
                      type="text"
                      maxLength={14}
                      value={weddingHashtag}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/[^#A-Za-z0-9_]/g, '').slice(0, 14);
                        setWeddingHashtag(raw && !raw.startsWith('#') ? `#${raw}`.slice(0, 14) : raw);
                      }}
                      placeholder="#MeeraWedsArjun"
                      className="min-h-[40px] rounded-lg border bg-transparent px-3 text-sm focus:border-[#C8A24A] focus:outline-none"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    />
                    <span className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                      Optional (max 14 chars). Displays inside the wax seal instead of initials.
                    </span>
                  </label>

                  <label className="flex flex-col gap-1.5 rounded-xl border px-4 py-3 text-sm" style={{ borderColor: 'var(--border-subtle)' }}>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--text-secondary)' }}>
                      {t('joinGuestGroup')} (WhatsApp URL)
                    </span>
                    <input
                      type="url"
                      maxLength={300}
                      value={whatsappGroupUrl}
                      onChange={(e) => setWhatsappGroupUrl(e.target.value)}
                      placeholder="https://chat.whatsapp.com/..."
                      className="min-h-[40px] rounded-lg border bg-transparent px-3 text-sm focus:border-[#C8A24A] focus:outline-none"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    />
                    {whatsappGroupUrl.trim() &&
                      !/^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9_-]+(\?.*)?$/.test(
                        whatsappGroupUrl.trim()
                      ) && (
                        <span className="text-[10px] text-amber-400">
                          Must start with https://chat.whatsapp.com/
                        </span>
                      )}
                  </label>

                  {showCrackersOption && (
                    <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-sm" style={{ borderColor: 'rgba(200,162,74,0.45)' }}>
                      <span>
                        Festive Sparklers / Crackers{' '}
                        <span className="ms-1 rounded-full border border-[#C8A24A]/50 px-2 py-0.5 text-[9px] uppercase tracking-[0.12em] text-[#F2D88F]">
                          Opt-in
                        </span>
                      </span>
                      <input
                        type="checkbox"
                        checked={festiveCrackersEnabled}
                        onChange={(e) => setFestiveCrackersEnabled(e.target.checked)}
                        className="h-4 w-4 accent-[#C8A24A]"
                      />
                    </label>
                  )}

                  {/* CR-43: Tier-Based Post-Event Thank You & Keepsake Settings */}
                  <div
                    className="mt-1 flex flex-col gap-3 rounded-xl border p-4"
                    style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--portal-bg)' }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                        Post-Event Thank You &amp; Keepsake Mode
                      </span>
                      <span
                        className="rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em]"
                        style={{ borderColor: 'var(--accent-gold)', color: 'var(--portal-accent-strong)' }}
                      >
                        {effectiveTier.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      Activates automatically 6 hours after your final event. RSVPs close cleanly while guests see your keepsake page.
                    </p>

                    {TIER_RANK[effectiveTier] >= TIER_RANK.royal && (
                      <div className="flex flex-col gap-2.5">
                        <input
                          type="text"
                          maxLength={120}
                          value={postEventTitle}
                          onChange={(e) => setPostEventTitle(e.target.value)}
                          placeholder="Thank You Title (e.g. Thank You for Celebrating With Us!)"
                          className="min-h-[42px] rounded-lg border px-3 text-sm"
                          style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-surface)', color: 'var(--portal-ink)' }}
                        />
                        <textarea
                          rows={2}
                          maxLength={500}
                          value={postEventNote}
                          onChange={(e) => setPostEventNote(e.target.value)}
                          placeholder="Short heartfelt thank-you note for your guests..."
                          className="rounded-lg border px-3 py-2 text-sm"
                          style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-surface)', color: 'var(--portal-ink)' }}
                        />
                      </div>
                    )}

                    {TIER_RANK[effectiveTier] >= TIER_RANK.royal && (
                      <div className="flex flex-col gap-1.5">
                        <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--text-secondary)' }}>
                          Keepsake Display Mode (Royal+)
                        </span>
                        <div className="grid grid-cols-3 gap-2">
                          {(
                            [
                              { id: 'thank-you', label: 'Thank You' },
                              { id: 'keepsake-album', label: 'Album' },
                              { id: 'anniversary', label: 'Anniversary' },
                            ] as const
                          ).map((opt) => {
                            const active = postEventMode === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setPostEventMode(opt.id)}
                                className="min-h-[38px] rounded-full border px-2 text-[10px] font-semibold uppercase tracking-[0.1em]"
                                style={{
                                  borderColor: active ? '#C8A24A' : 'var(--border-subtle)',
                                  backgroundColor: active ? '#C8A24A' : 'transparent',
                                  color: active ? '#0B0B0C' : 'var(--text-primary)',
                                }}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {effectiveTier === 'concierge' && (
                      <label className="flex flex-col gap-1 text-xs">
                        <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--text-secondary)' }}>
                          External Wedding Photo Album URL (https://)
                        </span>
                        <input
                          type="url"
                          value={postEventAlbumUrl}
                          onChange={(e) => setPostEventAlbumUrl(e.target.value)}
                          placeholder="https://photos.app.goo.gl/..."
                          className="min-h-[42px] rounded-lg border px-3 text-sm"
                          style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-surface)', color: 'var(--portal-ink)' }}
                        />
                      </label>
                    )}
                  </div>

                  {/* Concierge Studio Extras (₹999 Bundle — CR-28) */}
                  <div
                    className="mt-1 flex flex-col gap-3 rounded-xl border p-4"
                    style={{ borderColor: 'rgba(200,162,74,0.4)', backgroundColor: 'var(--portal-bg)' }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#F2D88F]">
                        Concierge Studio Extras
                      </span>
                      <span className="rounded-full border border-[#C8A24A]/60 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#F2D88F]">
                        {isConciergeMode ? 'Concierge Unlocked' : 'Concierge ₹999'}
                      </span>
                    </div>

                    <label className="flex flex-col gap-1 text-xs">
                      <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
                        Custom Monogram Preview (2–4 chars, e.g. R&amp;K)
                      </span>
                      <input
                        type="text"
                        maxLength={6}
                        value={customMonogram}
                        onChange={(e) => setCustomMonogram(e.target.value)}
                        placeholder="e.g. R&K"
                        className="min-h-[42px] rounded-lg border px-3 text-sm"
                        style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-surface)', color: 'var(--portal-ink)' }}
                      />
                      <span className="text-[10px]" style={{ color: 'var(--portal-ink-muted)' }}>
                        Previews live on your crest &amp; opening seal. Applied permanently with Concierge styling.
                      </span>
                    </label>

                    <div className="flex flex-col gap-1.5">
                      <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
                        Personal Voice Welcome Note (MP3 / M4A / WebM / WAV, max 3MB)
                      </span>
                      <label
                        className={`zari-btn-secondary inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border px-4 text-[10px] font-medium uppercase tracking-[0.14em] ${
                          isConciergeMode ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'
                        }`}
                      >
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {voiceUploading
                            ? 'Uploading audio...'
                            : voiceNoteUrl
                              ? 'Replace Voice Note'
                              : isConciergeMode
                                ? 'Upload Voice Note'
                                : 'Concierge Tier Only'}
                        </span>
                        <input
                          type="file"
                          accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/webm,audio/wav,.mp3,.m4a,.webm,.wav"
                          disabled={!isConciergeMode || voiceUploading}
                          onChange={(e) => void handleVoiceNoteUpload(e.target.files?.[0])}
                          className="hidden"
                        />
                      </label>
                      {voiceMsg && (
                        <p className="text-[11px]" style={{ color: 'var(--portal-ink-muted)' }}>
                          {voiceMsg}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="flex flex-col gap-5">
                <h1 className="font-serif text-3xl font-medium">Review &amp; Launch</h1>

                {/* Editorial Miniature Summary Card (theme-aware) */}
                <div
                  className="flex flex-col gap-4 rounded-2xl border p-5 text-center"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.18em]">
                    <span style={{ color: 'var(--accent-gold)' }}>{activeTheme.name}</span>
                    <span
                      className="rounded-full border px-2.5 py-0.5"
                      style={{
                        borderColor: 'var(--accent-gold)',
                        color: 'var(--portal-accent-strong)',
                        backgroundColor: 'var(--bg-surface)',
                      }}
                    >
                      {activeTheme.requiredTier.toUpperCase()} · {tierPriceLabel}
                    </span>
                  </div>

                  <div className="border-y py-4" style={{ borderColor: 'var(--border-subtle)' }}>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em]" style={{ color: 'var(--text-secondary)' }}>
                      {isNonWedding ? 'Host Names' : 'Bride & Groom'}
                    </p>
                    <p className="mt-1 font-serif text-3xl font-semibold tracking-wide" style={{ color: 'var(--text-primary)' }}>
                      {hostNames || (
                        <button
                          type="button"
                          onClick={() => {
                            setStep(2);
                            setOpenAccordion('names');
                          }}
                          className="text-xl font-medium underline underline-offset-4"
                          style={{ color: 'var(--portal-accent-strong)' }}
                        >
                          Add names in Details
                        </button>
                      )}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    <div className="min-w-0">
                      <span className="block text-[9px] uppercase tracking-[0.14em]" style={{ color: 'var(--accent-gold)' }}>Ritual</span>
                      <span className="block break-words leading-snug">{OPENINGS.find((o) => o.id === openingStyle)?.label ?? openingStyle}</span>
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[9px] uppercase tracking-[0.14em]" style={{ color: 'var(--accent-gold)' }}>Events</span>
                      <span className="block leading-snug">{subEvents.length} function{subEvents.length > 1 ? 's' : ''}</span>
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[9px] uppercase tracking-[0.14em]" style={{ color: 'var(--accent-gold)' }}>Header</span>
                      <span className="block break-words leading-snug">{SACRED_LABELS[sacredHeader]}</span>
                    </div>
                  </div>
                </div>

                {/* Live Slug Input + Inline Availability Badge (BUG-18A + BUG-19 #5/#10) */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--text-secondary)' }}>
                      Custom Invitation URL
                    </span>
                    {slugCheck.state === 'checking' && (
                      <span className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>Checking...</span>
                    )}
                    {slugCheck.state === 'available' && (
                      <span className="rounded-full border border-emerald-500/45 bg-emerald-100 px-2.5 py-0.5 text-[10px] font-medium text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-300">
                        {t('slugAvailable')}
                      </span>
                    )}
                    {slugCheck.state === 'owned' && (
                      <span className="rounded-full border border-[#9A7622]/45 bg-[#FEF3C7] px-2.5 py-0.5 text-[10px] font-medium text-[#7D5E16] dark:border-[#C8A24A]/50 dark:bg-[#C8A24A]/15 dark:text-[#F2D88F]">
                        {t('slugOwnedByYou')}
                      </span>
                    )}
                    {slugCheck.state === 'taken' && (
                      <span className="rounded-full border border-amber-500/50 bg-amber-100 px-2.5 py-0.5 text-[10px] font-medium text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
                        {t('slugTaken')}
                      </span>
                    )}
                  </div>
                  <div
                    className="flex items-center border-b pb-1 transition-colors"
                    style={{
                      borderColor:
                        slugCheck.state === 'taken' || slugCheck.state === 'invalid'
                          ? '#D97706'
                          : slugCheck.state === 'available' || slugCheck.state === 'owned'
                            ? '#059669'
                            : 'var(--border-subtle)',
                    }}
                  >
                    <span className="shrink-0 text-xs" style={{ color: 'var(--text-secondary)' }}>{displayHost}/i/</span>
                    <input
                      type="text"
                      data-field="slug"
                      disabled={editingPublished}
                      value={effectiveSlug}
                      onCompositionStart={() => { isComposingRef.current = true; }}
                      onCompositionEnd={(e) => {
                        isComposingRef.current = false;
                        setSlugTouched(true);
                        setSlug(sanitizeSlugInput(e.currentTarget.value));
                      }}
                      onChange={(e) => {
                        setSlugTouched(true);
                        const raw = e.target.value;
                        setSlug(
                          isComposingRef.current
                            ? raw.toLowerCase().replace(/[^a-z0-9-]/g, '')
                            : sanitizeSlugInput(raw)
                        );
                      }}
                      className="min-h-[42px] flex-1 bg-transparent text-sm focus:outline-none disabled:opacity-65"
                      style={{ color: 'var(--text-primary)' }}
                    />
                  </div>
                  {editingPublished && (
                    <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                      {t('slugLockedPublished')}
                    </span>
                  )}
                  {slugCheck.state === 'taken' && slugCheck.suggestion && (
                    <button
                      type="button"
                      onClick={() => {
                        setSlugTouched(true);
                        setSlug(slugCheck.suggestion ?? '');
                      }}
                      className="self-start text-[11px] text-amber-200 underline underline-offset-4 hover:text-[#F2D88F]"
                    >
                      {t('slugUseSuggestion')} {slugCheck.suggestion}
                    </button>
                  )}
                  {slugCheck.state === 'invalid' && slugCheck.message && (
                    <span className="text-[11px] text-amber-300/90">{slugCheck.message}</span>
                  )}
                </div>

                <label className="flex min-h-[44px] cursor-pointer items-start gap-3 border-b border-[#C8A24A]/20 pb-4 text-xs leading-relaxed">
                  <input
                    type="checkbox"
                    checked={confirmed}
                    onChange={(e) => setConfirmed(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#C8A24A]"
                  />
                  <span className="text-[var(--text-primary)]">
                    I have reviewed all names, religious greetings, dates, timings, and venues for accuracy.
                  </span>
                </label>

                {draftNotice && (
                  <p className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300">
                    {draftNotice}
                  </p>
                )}

                {errorMsg && (
                  <div className="flex flex-col gap-2.5 rounded-xl border border-amber-500/45 bg-amber-50 px-4 py-3 text-xs text-amber-950 dark:border-amber-400/35 dark:bg-amber-500/10 dark:text-amber-100">
                    <p className="font-medium text-amber-900 dark:text-amber-200">{errorMsg}</p>
                    {errorHint && <p className="text-[11px] leading-relaxed text-amber-900/80 dark:text-amber-100/80">{errorHint}</p>}
                    <div className="flex flex-wrap gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() => void handleSaveDraft()}
                        className="min-h-[36px] rounded-full border border-[#9A7622] px-3.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7D5E16] dark:border-[#C8A24A]/60 dark:text-[#F2D88F]"
                      >
                        Retry Save
                      </button>
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(`Hi Zari Support, I need help saving/publishing /i/${effectiveSlug} (${hostNames}).`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-emerald-600/50 px-3.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-800 dark:border-emerald-400/45 dark:text-emerald-300"
                      >
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        Support
                      </a>
                    </div>
                  </div>
                )}

                <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  {editingPublished ? (
                    <>
                      <strong style={{ color: 'var(--portal-accent-strong)' }}>
                        Published {effectiveTier.toUpperCase()} Edition:
                      </strong>{' '}
                      Changes update your live invitation in place with no re-payment required.
                    </>
                  ) : isPaidTheme ? (
                    <>
                      <strong style={{ color: 'var(--portal-accent-strong)' }}>{activeTheme.requiredTier.toUpperCase()} Edition ({tierPriceLabel}):</strong>{' '}
                      Your draft is saved first, then you complete UPI payment + UTR to unlock and publish live.
                    </>
                  ) : (
                    <>
                      <strong className="text-emerald-600 dark:text-emerald-300">FREE Edition (₹0):</strong>{' '}
                      Publishes live immediately with a subtle “Crafted with Zari” footer mark.
                    </>
                  )}
                </p>
              </div>
            )}

            {/* Sticky Compact Wizard Nav Buttons — theme-aware surface */}
            <div
              className="sticky bottom-0 z-20 -mx-5 border-t px-5 py-3 backdrop-blur-md sm:-mx-7 sm:px-7"
              style={{
                borderColor: 'var(--portal-border)',
                backgroundColor:
                  portalTheme === 'light'
                    ? 'rgba(241, 236, 227, 0.95)'
                    : 'rgba(20, 19, 17, 0.94)',
              }}
            >
              {step === 4 ? (
                <div className="flex flex-col gap-2">
                  <ShimmerButton
                    type="button"
                    disabled={publishing || savingDraft}
                    onClick={handlePublish}
                    className="min-h-[46px] w-full justify-center whitespace-nowrap text-xs sm:text-sm"
                  >
                    {publishing
                      ? 'Saving...'
                      : editingPublished
                        ? t('saveChangesLabel')
                        : isPaidTheme
                          ? `Proceed to Payment & Publish (${tierPriceLabel})`
                          : 'Publish Free Invite'}
                  </ShimmerButton>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setStep((s) => Math.max(1, s - 1))}
                      className="zari-btn-secondary inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full border px-3 text-xs font-medium uppercase tracking-[0.14em]"
                    >
                      <ArrowLeft className="h-4 w-4" /> Back
                    </button>
                    <button
                      type="button"
                      disabled={savingDraft || publishing}
                      onClick={() => void handleSaveDraft()}
                      className="zari-btn-secondary inline-flex min-h-[42px] flex-1 items-center justify-center rounded-full border px-3 text-xs font-medium uppercase tracking-[0.14em] disabled:opacity-50"
                    >
                      {savingDraft ? 'Saving...' : 'Save Draft'}
                    </button>
                    <button
                      type="button"
                      onClick={openLivePreview}
                      aria-label="Preview invitation"
                      title="Preview invitation"
                      className="inline-flex h-[42px] w-[42px] shrink-0 touch-manipulation items-center justify-center rounded-full border border-[#C8A24A]/80 bg-[#3B0D19] text-[#F2D88F] transition-colors hover:border-[#F2D88F] active:scale-95 lg:hidden"
                    >
                      <Play className="h-4 w-4 fill-current pl-0.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      step === 1 ? requestExit('/themes') : setStep((s) => Math.max(1, s - 1))
                    }
                    className="zari-btn-secondary inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border px-4 text-xs font-medium uppercase tracking-[0.14em]"
                  >
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={openLivePreview}
                      aria-label="Preview invitation"
                      title="Preview invitation"
                      className="inline-flex h-[44px] w-[44px] shrink-0 touch-manipulation items-center justify-center rounded-full border border-[#C8A24A]/80 bg-[#3B0D19] text-[#F2D88F] transition-colors hover:border-[#F2D88F] active:scale-95 lg:hidden"
                    >
                      <Play className="h-4 w-4 fill-current pl-0.5" aria-hidden="true" />
                    </button>
                    <ShimmerButton
                      type="button"
                      onClick={() => goToStep(step + 1)}
                    >
                      Next <ArrowRight className="h-4 w-4" />
                    </ShimmerButton>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sticky Desktop Live Preview */}
          <aside className="hidden lg:col-span-4 lg:block">
            <div className="sticky top-8 flex flex-col items-center gap-3">
              <p className="text-[10px] font-medium uppercase tracking-[0.2em]" style={{ color: 'var(--portal-accent)' }}>
                Live Preview
              </p>
              {PreviewCard}
              <button
                type="button"
                onClick={openLivePreview}
                className="inline-flex min-h-[44px] touch-manipulation items-center gap-2 rounded-full border border-[#C8A24A]/70 bg-[#0B0B0C] px-5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F2D88F] transition-colors hover:border-[#F2D88F]"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                Preview Full Opening
              </button>
            </div>
          </aside>
        </div>
      </div>

      {/* Preview button docked inside sticky bottom bar so it never overlaps form controls (BUG-39) */}

      {authToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 top-5 z-[95] -translate-x-1/2 rounded-full border border-[#C8A24A] bg-[#0B0B0C] px-5 py-2.5 text-xs font-medium text-[#F2D88F] shadow-2xl"
        >
          {authToast}
        </div>
      )}

      {/* Unsaved Changes "Save as Draft?" Confirmation Modal (BUG-10) */}
      {pendingExitHref && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Save unsaved draft"
          dir="ltr"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            className="w-full max-w-sm rounded-2xl border p-6 text-center shadow-2xl"
            style={{
              borderColor: 'var(--accent-gold)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
            }}
          >
            <h2 className="font-serif text-2xl font-medium" style={{ color: 'var(--portal-accent-strong)' }}>Save as Draft?</h2>
            <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              You have unsaved invitation details. Save them as a draft so you can finish later from My Designs.
            </p>
            {errorMsg && <p className="mt-2 text-xs text-rose-700 dark:text-rose-300">{errorMsg}</p>}
            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                disabled={savingDraft}
                onClick={() => void handleSaveDraft(pendingExitHref)}
                className="min-h-[44px] w-full rounded-full bg-[#C8A24A] px-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] disabled:opacity-60"
              >
                {savingDraft ? 'Saving Draft...' : 'Save Draft & Exit'}
              </button>
              <button
                type="button"
                disabled={savingDraft}
                onClick={() => {
                  const target = pendingExitHref;
                  setPendingExitHref(null);
                  router.push(target);
                }}
                className="min-h-[44px] w-full rounded-full border border-rose-500/45 px-4 text-xs font-medium uppercase tracking-[0.14em] text-rose-700 hover:bg-rose-500/10 dark:text-rose-300"
              >
                Discard &amp; Exit
              </button>
              <button
                type="button"
                disabled={savingDraft}
                onClick={() => setPendingExitHref(null)}
                className="min-h-[40px] w-full rounded-full px-4 text-xs font-medium uppercase tracking-[0.14em]"
                style={{ color: 'var(--text-secondary)' }}
              >
                Keep Editing
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CR-70/CR-71: Opt-In Split-Screen Live Edit Studio (shares 100% of draft state) */}
      {liveEditMode && (
        <LiveEditStudio
          activeTheme={activeTheme}
          previewInvitation={previewInvitation}
          eventCategory={eventCategory}
          setEventCategory={setEventCategory}
          eventTypes={EVENT_TYPES}
          aestheticChips={AESTHETIC_CHIPS}
          matchAesthetic={(theme, chipId) => matchCreateAesthetic(theme, chipId as CreateAestheticId)}
          themeVisibility={themeVisibility}
          timezone={timezone}
          setTimezone={(tz) => setTimezoneOverride(tz)}
          timezoneOptions={Array.from(new Set([formatDisplayTimezone(detectedTimezone), ...COMMON_TIMEZONES]))}
          galleryUrls={galleryUrls}
          uploading={uploading}
          uploadMsg={uploadMsg}
          onPhotoUpload={(file) => void handlePhotoUpload(file)}
          maxPhotos={tierLimits.maxPhotos}
          effectiveTier={effectiveTier}
          postEventMode={postEventMode}
          setPostEventMode={setPostEventMode}
          postEventTitle={postEventTitle}
          setPostEventTitle={setPostEventTitle}
          postEventNote={postEventNote}
          setPostEventNote={setPostEventNote}
          postEventAlbumUrl={postEventAlbumUrl}
          setPostEventAlbumUrl={setPostEventAlbumUrl}
          confirmed={confirmed}
          setConfirmed={setConfirmed}
          displayHost={displayHost}
          openingStyle={openingStyle}
          setOpeningStyle={setOpeningStyle}
          openingDurationMs={openingDurationMs}
          setOpeningDurationMs={setOpeningDurationMs}
          waxSealColor={waxSealColor}
          setWaxSealColor={setWaxSealColor}
          envelopeColor={envelopeColor}
          setEnvelopeColor={setEnvelopeColor}
          sacredHeader={sacredHeader}
          setSacredHeader={setSacredHeader}
          allowedSacredHeaders={allowedSacredHeaders}
          sacredLabels={SACRED_LABELS}
          openings={OPENINGS}
          customRituals={customRituals}
          photoOptionalMode={photoOptionalMode}
          setPhotoOptionalMode={setPhotoOptionalMode}
          language={language}
          setLanguage={setLanguage}
          religion={religion}
          brideName={brideName}
          setBrideName={setBrideName}
          groomName={groomName}
          setGroomName={setGroomName}
          groomFirst={groomFirst}
          setGroomFirst={setGroomFirst}
          isNonWedding={isNonWedding}
          headline={headline}
          setHeadline={setHeadline}
          greetingLine={greetingLine}
          setGreetingLine={setGreetingLine}
          weddingHashtag={weddingHashtag}
          setWeddingHashtag={setWeddingHashtag}
          customMonogram={customMonogram}
          setCustomMonogram={setCustomMonogram}
          subEvents={subEvents}
          updateSubEvent={updateSubEvent}
          addSubEvent={addSubEvent}
          removeSubEvent={removeSubEvent}
          moveSubEvent={moveSubEvent}
          enableScratchReveal={enableScratchReveal}
          setEnableScratchReveal={setEnableScratchReveal}
          whatsappGroupUrl={whatsappGroupUrl}
          setWhatsappGroupUrl={setWhatsappGroupUrl}
          dayNightSlider={dayNightSlider}
          setDayNightSlider={setDayNightSlider}
          blessingsWallEnabled={blessingsWallEnabled}
          setBlessingsWallEnabled={setBlessingsWallEnabled}
          rsvpEnabled={rsvpEnabled}
          setRsvpEnabled={setRsvpEnabled}
          showCrackersOption={showCrackersOption}
          festiveCrackersEnabled={festiveCrackersEnabled}
          setFestiveCrackersEnabled={setFestiveCrackersEnabled}
          scratchCardText={scratchCardText}
          setScratchCardText={setScratchCardText}
          onSelectTheme={(id) => {
            setThemeId(id);
            const nextTheme = getThemeConfig(id);
            setOpeningStyle(nextTheme.defaultOpening);
          }}
          onSwitchToClassic={() => toggleLiveEditMode(false)}
          onReplayOpening={() => {
            setPreviewStageOpen(false);
            openLivePreview();
          }}
          onOpenFullPreview={() => {
            setPreviewStageOpen(true);
            setPreviewSession((n) => n + 1);
            setPreviewModalOpen(true);
          }}
          onSaveDraft={() => void handleSaveDraft()}
          onPublish={() => void handlePublish()}
          savingDraft={savingDraft}
          publishing={publishing}
          savedLocallyAt={savedLocallyAt}
          errorMsg={errorMsg}
          errorHint={errorHint}
          draftNotice={draftNotice}
          slug={slug}
          setSlug={setSlug}
          setSlugTouched={setSlugTouched}
          effectiveSlug={effectiveSlug}
          slugCheckState={slugCheck.state}
          slugSuggestion={slugCheck.suggestion}
          editingPublished={editingPublished}
          isPaidTheme={isPaidTheme}
          tierPriceLabel={tierPriceLabel}
          canScanCard={canScanCard}
          canPasteJson={canPasteJson}
          aiFlags={aiFlags}
          inviteSlug={editingMeta?.slug}
          user={user}
          onSignInPrompt={handleGoogleSignIn}
          onApplyParsedCard={applyParsedCard}
          onApplyExtractedInvite={applyExtractedInvite}
        />
      )}

      {/* Full-Screen Live Interactive Preview Modal (starts from opening ritual) */}
      {previewModalOpen && (
        <div
          key={previewSession}
          role="dialog"
          aria-modal="true"
          aria-label="Live Invitation Preview"
          dir="ltr"
          className="fixed inset-0 z-[70] h-[100dvh] w-full overflow-y-auto bg-[#0B0B0C]"
        >
          <button
            type="button"
            onClick={() => {
              setPreviewModalOpen(false);
              setPreviewStageOpen(false);
            }}
            aria-label="Close Preview"
            className="fixed left-4 top-4 z-[90] inline-flex min-h-[44px] touch-manipulation items-center gap-1.5 rounded-full border border-amber-300/35 bg-black/65 px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-200 backdrop-blur-md transition-colors hover:bg-black/85"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span>Close</span>
          </button>

          <OpeningStage
            openingStyle={openingStyle}
            openingDurationMs={openingDurationMs}
            theme={activeTheme}
            waxSealColor={waxSealColor}
            envelopeColor={envelopeColor}
            hostNames={previewInvitation.hostNames}
            greetingLine={previewInvitation.greetingLine}
            sacredHeader={previewInvitation.sacredHeader}
            isRtl={previewLocale === 'ur'}
            dict={getDictionary(previewLocale)}
            isOpen={previewStageOpen}
            onOpen={() => setPreviewStageOpen(true)}
            soundEnabled={previewSound}
            onToggleSound={() => setPreviewSound((p) => !p)}
          />

          <ScrollStory
            invitation={previewInvitation}
            theme={activeTheme}
            capabilities={getPlanCapabilities(activeTheme.requiredTier)}
            locale={previewLocale}
            onLocaleChange={setPreviewLocale}
            onReplayOpening={() => setPreviewStageOpen(false)}
            soundEnabled={previewSound}
            onToggleSound={() => setPreviewSound((p) => !p)}
            isOpen={previewStageOpen}
            isDemo
            hideDemoCta
          />

          <RoyalTouchSparkles
            theme={activeTheme}
            enabled={previewStageOpen && activeTheme.requiredTier === 'royal'}
          />
        </div>
      )}
    </main>
  );
}

export default function CreatePage() {
  return (
    <Suspense fallback={<div className="min-h-[100dvh]" style={{ backgroundColor: 'var(--portal-bg)' }} />}>
      <CreatorWizardInner />
    </Suspense>
  );
}
