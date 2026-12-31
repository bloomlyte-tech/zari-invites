'use client';

import { Suspense, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInAnonymously,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  InvitationSchema,
  type Invitation,
  type OpeningStyle,
  type ReligionCategory,
  type SacredHeader,
  type SubEvent,
} from '@/types/invitation';
import { getFirebaseAuth, getFirebaseDb, getFirebaseStorage } from '@/lib/firebase/client';
import { THEME_REGISTRY, getThemeConfig } from '@/lib/themes/registry';
import { SUPPORTED_LOCALES, type LocaleCode } from '@/lib/i18n';
import { compressImageToWebP } from '@/lib/media/compressImage';
import { getAppSettings } from '@/lib/config/defaultSettings';
import { getVersesForReligion } from '@/lib/verses/registry';
import { VenuePicker } from '@/components/create/VenuePicker';
import {
  PasteToFillDrawer,
  VenueStylizerButton,
  type ExtractedInviteData,
} from '@/components/create/AiAssistPanel';
import { PortalThemeToggle } from '@/components/providers/ThemeProvider';
import { SacredHeaderMark } from '@/components/invite/SacredHeaderMark';
import { MonogramCrest } from '@/components/invite/MonogramCrest';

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
];

const OPENINGS: Array<{ id: OpeningStyle; label: string; badge?: string }> = [
  { id: 'wax-envelope', label: 'Wax-Seal Envelope' },
  { id: 'toran-pull', label: 'Marigold Toran Pull' },
  { id: 'palm-fan', label: 'Palm Fan Folio' },
  { id: 'diya-ignition', label: 'Diya Wick Ignition', badge: 'Classic+' },
  { id: 'jaali-shadow-sweep', label: 'Backlit Jaali Shadow Sweep', badge: 'Classic+' },
  { id: 'bifold-doors', label: 'Carved Bi-Fold Doors', badge: 'Classic+' },
  { id: 'velvet-curtains', label: 'Velvet Curtains', badge: 'Classic+' },
  { id: 'lotus-bloom', label: 'Lotus Bloom', badge: 'Classic+' },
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

function slugifyHostNames(names: string): string {
  const base = names
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  const year = new Date().getFullYear();
  return `${base || 'celebration'}-${year}`;
}

function CreatorWizardInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialThemeParam = searchParams.get('theme');
  const initialTheme = THEME_REGISTRY.some((t) => t.id === initialThemeParam)
    ? String(initialThemeParam)
    : 'minimal-editorial';

  const [step, setStep] = useState(1);
  const [user, setUser] = useState<User | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  // Step 1
  const matchedTheme = getThemeConfig(initialTheme);
  const [religion, setReligion] = useState<ReligionCategory>(matchedTheme.tradition);
  const [eventCategory, setEventCategory] = useState('Wedding Celebration');
  const [themeId, setThemeId] = useState(initialTheme);
  const [openingStyle, setOpeningStyle] = useState<OpeningStyle>(matchedTheme.defaultOpening);
  const [language, setLanguage] = useState<LocaleCode>('en');
  const [sacredHeader, setSacredHeader] = useState<SacredHeader>('none'); // Opt-in default
  const [photoOptionalMode, setPhotoOptionalMode] = useState(true);

  // Step 2
  const [hostNames, setHostNames] = useState('');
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
  const [aiFlags, setAiFlags] = useState({ aiEnabled: false, aiStylizerEnabled: false });
  const [themeVisibility, setThemeVisibility] = useState<Record<string, boolean>>({});
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState('');
  const [dayNightSlider, setDayNightSlider] = useState(false);
  const [scratchCardText, setScratchCardText] = useState('');
  const [blessingsWallEnabled, setBlessingsWallEnabled] = useState(true);
  const [rsvpEnabled, setRsvpEnabled] = useState(true);

  // Step 4
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const activeTheme = useMemo(() => getThemeConfig(themeId), [themeId]);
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
        });
        setThemeVisibility(s.themeVisibility ?? {});
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Auto Firebase Anonymous Auth
  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, (current) => {
      if (current) {
        setUser(current);
      } else {
        signInAnonymously(auth).catch(() => {
          // Allow UI exploration even if Firebase env is unconfigured locally
        });
      }
    });
    return () => unsub();
  }, []);

  const effectiveSlug = slugTouched ? slug : slugifyHostNames(hostNames);

  const handleReligionChange = (next: ReligionCategory) => {
    setReligion(next);
    const meta = RELIGION_OPTIONS.find((r) => r.id === next);
    if (meta) {
      if (!meta.headers.includes(sacredHeader)) setSacredHeader('none');
      setHeadline(`${meta.greeting}, we warmly invite you to celebrate with us.`);
    }
  };

  const handleGoogleSignIn = async () => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch {
      // ignore cancelled popup
    }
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

  const applyExtractedInvite = (data: ExtractedInviteData) => {
    if (data.hostNames) setHostNames(data.hostNames);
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
    if (galleryUrls.length >= 3) {
      setUploadMsg('Free tier supports up to 3 photos. Upgrade later for up to 20.');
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

  const handlePublish = async () => {
    setErrorMsg('');
    if (!confirmed) {
      setErrorMsg('Please confirm all names, greetings, dates, and venues before publishing.');
      return;
    }

    const db = getFirebaseDb();
    if (!db || !user) {
      setErrorMsg('Firebase is not connected. Add NEXT_PUBLIC_FIREBASE_* values in .env.local to publish.');
      return;
    }

    const now = new Date();
    const expires = new Date(now.getTime() + 30 * 86400 * 1000);
    const candidate: Invitation = {
      slug: effectiveSlug.toLowerCase().trim(),
      ownerUid: user.uid,
      planTier: 'free',
      watermarkEnabled: true,
      currency: 'INR',
      timezone,
      religion,
      eventCategory,
      themeId,
      openingStyle,
      sacredHeader,
      verseId: verseId !== 'none' ? verseId : undefined,
      customVerseText: customVerseText.trim() || undefined,
      customVerseTranslation: customVerseTranslation.trim() || undefined,
      photoOptionalMode,
      language,
      isRtl: language === 'ur',
      hostNames: hostNames.trim(),
      headline: headline.trim(),
      greetingLine: greetingLine.trim(),
      heroImageUrl: !photoOptionalMode && galleryUrls[0] ? galleryUrls[0] : undefined,
      galleryUrls,
      subEvents: subEvents.map((ev) => ({
        ...ev,
        title: ev.title.trim(),
        venueName: ev.venueName.trim(),
        address: ev.address.trim(),
        mapUrl: ev.mapUrl?.trim() || undefined,
      })),
      interactiveExtras: {
        dayNightSlider,
        scratchCardText: scratchCardText.trim() || undefined,
        confettiPreset: activeTheme.confettiPreset,
        blessingsWallEnabled,
        rsvpEnabled,
      },
      aiCreditsUsed: 0,
      status: 'published',
      createdAt: now.toISOString(),
      expiresAt: expires.toISOString(),
    };

    const parsed = InvitationSchema.safeParse(candidate);
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? 'Please review required fields.');
      return;
    }

    setPublishing(true);
    try {
      await setDoc(doc(db, 'invitations', parsed.data.slug), parsed.data);
      router.push(`/share/${parsed.data.slug}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not publish invitation.');
      setPublishing(false);
    }
  };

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
        />
      )}
      <h3 className="font-serif text-2xl font-medium">{hostNames || 'Host Names'}</h3>
      <p className="text-xs leading-relaxed" style={{ color: activeTheme.palette.inkMuted }}>
        {headline}
      </p>
      {subEvents[0]?.venueName && (
        <p className="font-sans text-[10px] uppercase tracking-[0.14em]" style={{ color: activeTheme.palette.accent }}>
          {subEvents[0].dateIso} · {subEvents[0].venueName}
        </p>
      )}
    </div>
  );

  return (
    <main
      className="min-h-[100dvh] px-4 py-6 sm:px-8"
      style={{ backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
    >
      <div className="mx-auto max-w-6xl">
        <header
          className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b pb-4"
          style={{ borderColor: 'var(--portal-border)' }}
        >
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium uppercase tracking-[0.16em]"
            style={{ color: 'var(--portal-accent-strong)' }}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back</span>
          </Link>

          <div className="flex items-center gap-2">
            {user?.isAnonymous !== false && (
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="zari-btn-secondary min-h-[44px] rounded-full border px-4 text-[10px] font-medium uppercase tracking-[0.14em]"
              >
                Sign in with Google
              </button>
            )}
            <PortalThemeToggle />
          </div>
        </header>

        {/* Collapsible Mobile Preview Drawer */}
        <div className="mb-5 lg:hidden">
          <button
            type="button"
            onClick={() => setPreviewOpen((p) => !p)}
            className="flex min-h-[44px] w-full items-center justify-between rounded-xl border px-4 text-xs font-medium uppercase tracking-[0.16em]"
            style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-surface)' }}
          >
            <span className="inline-flex items-center gap-2">
              <Eye className="h-4 w-4" style={{ color: 'var(--portal-accent)' }} />
              Live Mobile Preview
            </span>
            {previewOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          {previewOpen && <div className="mt-3">{PreviewCard}</div>}
        </div>

        {/* Step Indicator */}
        <div className="mb-6 grid grid-cols-4 gap-2">
          {['Style', 'Details', 'Extras', 'Publish'].map((lbl, idx) => {
            const n = idx + 1;
            const active = step === n;
            const done = step > n;
            return (
              <button
                key={lbl}
                type="button"
                onClick={() => setStep(n)}
                className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border text-[10px] font-medium uppercase tracking-[0.14em] ${
                  active ? 'zari-btn-primary' : 'zari-btn-secondary'
                }`}
              >
                {done && <Check className="h-3.5 w-3.5" />}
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

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                      Religion / Culture
                    </span>
                    <select
                      value={religion}
                      onChange={(e) => handleReligionChange(e.target.value as ReligionCategory)}
                      className="min-h-[44px] rounded-lg border px-3 text-sm"
                      style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                    >
                      {RELIGION_OPTIONS.map((r) => (
                        <option key={r.id} value={r.id}>{r.label}</option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                      Event Type
                    </span>
                    <select
                      value={eventCategory}
                      onChange={(e) => setEventCategory(e.target.value)}
                      className="min-h-[44px] rounded-lg border px-3 text-sm"
                      style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                    >
                      {EVENT_TYPES.map((ev) => (
                        <option key={ev} value={ev}>{ev}</option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                    Theme Edition (Free ready now · Classic/Royal unlock via /upgrade)
                  </span>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {THEME_REGISTRY.filter((t) => themeVisibility[t.id] !== false).map((t) => {
                      const active = t.id === themeId;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setThemeId(t.id);
                            setOpeningStyle(t.defaultOpening);
                          }}
                          className={`flex min-h-[56px] flex-col items-start justify-between gap-1 rounded-xl border px-3 py-2 text-start text-xs font-medium ${
                            active ? 'zari-btn-primary' : 'zari-btn-secondary'
                          }`}
                        >
                          <span className="line-clamp-1">{t.name}</span>
                          <span
                            className="text-[9px] uppercase tracking-[0.14em] opacity-80"
                          >
                            {t.requiredTier === 'royal' ? '👑 Royal' : t.requiredTier === 'classic' ? 'Classic' : 'Free'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {activeTheme.requiredTier !== 'free' && (
                    <p
                      className="rounded-lg border border-dashed px-3 py-2 text-[11px]"
                      style={{ borderColor: 'var(--portal-accent)', color: 'var(--portal-accent-strong)' }}
                    >
                      You selected a <strong className="uppercase">{activeTheme.requiredTier}</strong> edition — design &amp; preview freely now, then unlock watermark removal and full effects on <strong>/upgrade/[slug]</strong> after publishing.
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                      Opening Ritual
                    </span>
                    <select
                      value={openingStyle}
                      onChange={(e) => setOpeningStyle(e.target.value as OpeningStyle)}
                      className="min-h-[44px] rounded-lg border px-3 text-sm"
                      style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                    >
                      {OPENINGS.map((op) => (
                        <option key={op.id} value={op.id}>
                          {op.label} {op.badge ? `(${op.badge})` : ''}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                      Language
                    </span>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value as LocaleCode)}
                      className="min-h-[44px] rounded-lg border px-3 text-sm"
                      style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                    >
                      {SUPPORTED_LOCALES.map((loc) => (
                        <option key={loc.code} value={loc.code}>
                          {loc.nativeName} ({loc.dir.toUpperCase()})
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                    Opt-In Sacred Header (strictly tradition-isolated)
                  </span>
                  <select
                    value={sacredHeader}
                    onChange={(e) => setSacredHeader(e.target.value as SacredHeader)}
                    className="min-h-[44px] rounded-lg border px-3 text-sm"
                    style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                  >
                    {allowedSacredHeaders.map((sh) => (
                      <option key={sh} value={sh}>{SACRED_LABELS[sh]}</option>
                    ))}
                  </select>
                </label>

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

            {step === 2 && (
              <div className="flex flex-col gap-5">
                <h1 className="font-serif text-3xl font-medium">Details &amp; Multi-Function Itinerary</h1>

                {aiFlags.aiEnabled && <PasteToFillDrawer onApply={applyExtractedInvite} />}

                {/* Opt-In Verified Sacred / Poetic Verse Picker */}
                <div
                  className="flex flex-col gap-2.5 rounded-xl border p-4"
                  style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)' }}
                >
                  <label className="flex flex-col gap-1.5">
                    <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-accent)' }}>
                      Opt-In Sacred / Poetic Verse (Verified Unicode · Default None)
                    </span>
                    <select
                      value={verseId}
                      onChange={(e) => setVerseId(e.target.value)}
                      className="min-h-[44px] rounded-lg border px-3 text-sm"
                      style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-surface)', color: 'var(--portal-ink)' }}
                    >
                      <option value="none">None / Minimal</option>
                      {getVersesForReligion(religion).map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.label} {v.tradition === 'universal' ? '(Universal Poetic)' : ''}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      maxLength={280}
                      value={customVerseText}
                      onChange={(e) => setCustomVerseText(e.target.value)}
                      placeholder="Optional custom verse / quote override"
                      className="min-h-[40px] rounded-lg border px-3 text-xs"
                      style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-surface)', color: 'var(--portal-ink)' }}
                    />
                    <input
                      type="text"
                      maxLength={280}
                      value={customVerseTranslation}
                      onChange={(e) => setCustomVerseTranslation(e.target.value)}
                      placeholder="Optional English translation"
                      className="min-h-[40px] rounded-lg border px-3 text-xs"
                      style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-surface)', color: 'var(--portal-ink)' }}
                    />
                  </div>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                    Host / Couple Names *
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={hostNames}
                    onChange={(e) => setHostNames(e.target.value)}
                    placeholder="e.g. Aisha & Zain"
                    className="min-h-[44px] rounded-lg border px-3 text-sm"
                    style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                    Invitation Headline (Editable) *
                  </span>
                  <textarea
                    rows={2}
                    maxLength={180}
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    className="rounded-lg border px-3 py-2 text-sm"
                    style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                  />
                </label>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                      City / Subtitle Line
                    </span>
                    <input
                      type="text"
                      maxLength={240}
                      value={greetingLine}
                      onChange={(e) => setGreetingLine(e.target.value)}
                      placeholder="e.g. Bengaluru, Karnataka"
                      className="min-h-[44px] rounded-lg border px-3 text-sm"
                      style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                      IANA Timezone
                    </span>
                    <input
                      type="text"
                      value={timezone}
                      onChange={(e) => setTimezoneOverride(e.target.value)}
                      className="min-h-[44px] rounded-lg border px-3 text-sm"
                      style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                    />
                  </label>
                </div>

                {/* Sub-Events */}
                <div className="flex flex-col gap-4 border-t pt-5" style={{ borderColor: 'var(--portal-border)' }}>
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-xl font-medium">Sub-Events ({subEvents.length})</h2>
                    <button
                      type="button"
                      onClick={addSubEvent}
                      className="zari-btn-secondary inline-flex min-h-[40px] items-center gap-1 rounded-full border px-3 text-[10px] font-medium uppercase tracking-[0.14em]"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Event
                    </button>
                  </div>

                  {subEvents.map((ev, idx) => (
                    <div
                      key={ev.id}
                      className="flex flex-col gap-3 rounded-xl border p-4"
                      style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)' }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-accent)' }}>
                          Function {idx + 1}
                        </span>
                        {subEvents.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setSubEvents((prev) => prev.filter((_, i) => i !== idx))}
                            aria-label="Remove event"
                            className="inline-flex h-8 w-8 items-center justify-center text-red-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        <input
                          type="text"
                          value={ev.title}
                          onChange={(e) => updateSubEvent(idx, { title: e.target.value })}
                          placeholder="Title (e.g. Reception)"
                          className="min-h-[44px] rounded-lg border px-3 text-sm"
                          style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-surface)', color: 'var(--portal-ink)' }}
                        />
                        <input
                          type="date"
                          value={ev.dateIso}
                          onChange={(e) => updateSubEvent(idx, { dateIso: e.target.value })}
                          className="min-h-[44px] rounded-lg border px-3 text-sm"
                          style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-surface)', color: 'var(--portal-ink)' }}
                        />
                        <input
                          type="time"
                          value={ev.startTime}
                          onChange={(e) => updateSubEvent(idx, { startTime: e.target.value })}
                          className="min-h-[44px] rounded-lg border px-3 text-sm"
                          style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-surface)', color: 'var(--portal-ink)' }}
                        />
                      </div>

                      <VenuePicker
                        venueName={ev.venueName}
                        address={ev.address}
                        mapUrl={ev.mapUrl}
                        onChange={(sel) => updateSubEvent(idx, sel)}
                      />

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <input
                          type="text"
                          value={ev.dressCode ?? ''}
                          onChange={(e) => updateSubEvent(idx, { dressCode: e.target.value })}
                          placeholder="Dress Code (optional)"
                          className="min-h-[44px] rounded-lg border px-3 text-sm"
                          style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-surface)', color: 'var(--portal-ink)' }}
                        />
                        <div className="flex items-center gap-2">
                          {(ev.dressCodeColors ?? []).map((hex, cIdx) => (
                            <input
                              key={cIdx}
                              type="color"
                              value={hex}
                              onChange={(e) => {
                                const next = [...(ev.dressCodeColors ?? [])];
                                next[cIdx] = e.target.value;
                                updateSubEvent(idx, { dressCodeColors: next });
                              }}
                              aria-label="Dress code swatch"
                              className="h-9 w-9 cursor-pointer rounded-full border-0 bg-transparent"
                            />
                          ))}
                          {(ev.dressCodeColors ?? []).length < 4 && (
                            <button
                              type="button"
                              onClick={() =>
                                updateSubEvent(idx, {
                                  dressCodeColors: [...(ev.dressCodeColors ?? []), '#C8A24A'],
                                })
                              }
                              className="text-[10px] uppercase tracking-[0.12em] underline"
                              style={{ color: 'var(--portal-accent)' }}
                            >
                              + Swatch
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="flex flex-col gap-5">
                <h1 className="font-serif text-3xl font-medium">Media &amp; Guest Extras</h1>

                <div className="flex flex-col gap-3 rounded-xl border p-4" style={{ borderColor: 'var(--portal-border)' }}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium">Photos (WebP auto-compressed &lt;250KB)</span>
                    <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--portal-accent)' }}>
                      {galleryUrls.length} / 3 Free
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

                  {aiFlags.aiStylizerEnabled && (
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
                  <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-sm" style={{ borderColor: 'var(--portal-border)' }}>
                    <span>Day-to-Night Ambiance Slider <em className="text-[10px] uppercase tracking-[0.14em] opacity-70">(Royal)</em></span>
                    <input type="checkbox" checked={dayNightSlider} onChange={(e) => setDayNightSlider(e.target.checked)} className="h-4 w-4 accent-[#C8A24A]" />
                  </label>

                  <label className="flex flex-col gap-1.5 rounded-xl border p-4 text-sm" style={{ borderColor: 'var(--portal-border)' }}>
                    <span>Scratch-to-Reveal Note <em className="text-[10px] uppercase tracking-[0.14em] opacity-70">(Royal)</em></span>
                    <input
                      type="text"
                      maxLength={160}
                      value={scratchCardText}
                      onChange={(e) => setScratchCardText(e.target.value)}
                      placeholder="e.g. #AishaWedsZain · Secret Venue Update"
                      className="min-h-[44px] rounded-lg border px-3 text-sm"
                      style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                    />
                  </label>

                  <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-sm" style={{ borderColor: 'var(--portal-border)' }}>
                    <span>Blessings Wall <em className="text-[10px] uppercase tracking-[0.14em] opacity-70">(Royal)</em></span>
                    <input type="checkbox" checked={blessingsWallEnabled} onChange={(e) => setBlessingsWallEnabled(e.target.checked)} className="h-4 w-4 accent-[#C8A24A]" />
                  </label>

                  <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-sm" style={{ borderColor: 'var(--portal-border)' }}>
                    <span>Envelope RSVP Form</span>
                    <input type="checkbox" checked={rsvpEnabled} onChange={(e) => setRsvpEnabled(e.target.checked)} className="h-4 w-4 accent-[#C8A24A]" />
                  </label>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="flex flex-col gap-5">
                <h1 className="font-serif text-3xl font-medium">Review &amp; Publish</h1>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                    Custom Invitation URL Slug
                  </span>
                  <div className="flex items-center overflow-hidden rounded-lg border" style={{ borderColor: 'var(--portal-border)' }}>
                    <span className="px-3 text-xs opacity-65">/i/</span>
                    <input
                      type="text"
                      value={effectiveSlug}
                      onChange={(e) => {
                        setSlugTouched(true);
                        setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''));
                      }}
                      className="min-h-[44px] flex-1 bg-transparent pe-3 text-sm focus:outline-none"
                    />
                  </div>
                </label>

                <div className="rounded-xl border p-4 text-xs leading-relaxed" style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)' }}>
                  <p><strong>Hosts:</strong> {hostNames || '—'}</p>
                  <p><strong>Theme:</strong> {activeTheme.name} ({openingStyle})</p>
                  <p><strong>Sacred Header:</strong> {SACRED_LABELS[sacredHeader]}</p>
                  <p><strong>Events:</strong> {subEvents.length} · <strong>Timezone:</strong> {timezone}</p>
                  <p><strong>Tier:</strong> Free (upgrade anytime from your dashboard)</p>
                </div>

                <label className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border p-4 text-xs leading-relaxed" style={{ borderColor: 'var(--portal-accent)' }}>
                  <input
                    type="checkbox"
                    checked={confirmed}
                    onChange={(e) => setConfirmed(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#C8A24A]"
                  />
                  <span>
                    I have reviewed all names, religious greetings, dates, timings, and venues for accuracy.
                  </span>
                </label>

                {errorMsg && <p className="text-xs text-red-500">{errorMsg}</p>}
              </div>
            )}

            {/* Wizard Nav Buttons */}
            <div className="flex items-center justify-between border-t pt-5" style={{ borderColor: 'var(--portal-border)' }}>
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                className="zari-btn-secondary inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-5 text-xs font-medium uppercase tracking-[0.14em] disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </button>

              {step < 4 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(4, s + 1))}
                  className="zari-btn-primary inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-6 text-xs font-medium uppercase tracking-[0.14em]"
                >
                  Next <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={publishing}
                  onClick={handlePublish}
                  className="zari-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-full border px-6 text-xs font-medium uppercase tracking-[0.16em] disabled:opacity-60"
                >
                  {publishing ? 'Publishing...' : 'Publish Invitation'}
                </button>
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
            </div>
          </aside>
        </div>
      </div>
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
