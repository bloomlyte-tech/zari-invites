'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowDown,
  ArrowUp,
  Check,
  Maximize2,
  Play,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  OPENING_DURATION_PRESETS,
  type Invitation,
  type OpeningDurationMs,
  type OpeningStyle,
  type PlanTier,
  type PostEventMode,
  type ReligionCategory,
  type SacredHeader,
  type SubEvent,
} from '@/types/invitation';
import type { ThemeConfig } from '@/lib/themes/registry';
import { THEME_REGISTRY } from '@/lib/themes/registry';
import { getPlanCapabilities } from '@/lib/config/planFeatures';
import { TIER_RANK } from '@/lib/config/pricingPlans';
import { formatDisplayTimezone, formatPrettyEventDate } from '@/lib/utils/eventDate';
import { getDictionary, SUPPORTED_LOCALES, type LocaleCode } from '@/lib/i18n';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { ScrollStory } from '@/components/invite/ScrollStory';
import { BeveledWaxSeal } from '@/components/openings/BeveledWaxSeal';
import {
  ENVELOPE_COLOR_SWATCHES,
  WAX_SEAL_SWATCHES,
  resolveWaxSealOverride,
  type EnvelopeColor,
  type WaxSealColor,
} from '@/components/openings/stationerySwatches';
import { TemplateCardPreview } from '@/components/themes/TemplateCardPreview';
import { ZariSelect } from '@/components/ui/ZariSelect';
import {
  CardReaderBox,
  type ParsedCardData,
} from '@/components/create/CardReaderBox';
import {
  PasteToFillDrawer,
  type ExtractedInviteData,
} from '@/components/create/AiAssistPanel';

export type LiveEditTab = 'style' | 'names' | 'events' | 'extras' | 'publish';

export interface LiveEditStudioProps {
  activeTheme: ThemeConfig;
  previewInvitation: Invitation;
  eventCategory: string;
  setEventCategory: (v: string) => void;
  eventTypes: string[];
  aestheticChips: ReadonlyArray<{ id: string; label: string }>;
  matchAesthetic: (theme: ThemeConfig, chipId: string) => boolean;
  themeVisibility: Record<string, boolean>;
  timezone: string;
  setTimezone: (v: string) => void;
  timezoneOptions: string[];
  galleryUrls: string[];
  uploading: boolean;
  uploadMsg: string;
  onPhotoUpload: (file: File | undefined) => void;
  maxPhotos: number;
  effectiveTier: PlanTier;
  postEventMode: PostEventMode;
  setPostEventMode: (v: PostEventMode) => void;
  postEventTitle: string;
  setPostEventTitle: (v: string) => void;
  postEventNote: string;
  setPostEventNote: (v: string) => void;
  postEventAlbumUrl: string;
  setPostEventAlbumUrl: (v: string) => void;
  confirmed: boolean;
  setConfirmed: (v: boolean) => void;
  displayHost: string;
  openingStyle: OpeningStyle;
  setOpeningStyle: (v: OpeningStyle) => void;
  openingDurationMs: OpeningDurationMs;
  setOpeningDurationMs: (v: OpeningDurationMs) => void;
  waxSealColor?: WaxSealColor;
  setWaxSealColor: (v: WaxSealColor | undefined) => void;
  envelopeColor?: EnvelopeColor;
  setEnvelopeColor: (v: EnvelopeColor | undefined) => void;
  sacredHeader: SacredHeader;
  setSacredHeader: (v: SacredHeader) => void;
  allowedSacredHeaders: SacredHeader[];
  sacredLabels: Record<SacredHeader, string>;
  openings: Array<{ id: OpeningStyle; label: string; badge?: string }>;
  customRituals: Array<{ slug: string; name: string; baseType: string; hintLabel: string }>;
  photoOptionalMode: boolean;
  setPhotoOptionalMode: (v: boolean) => void;
  language: LocaleCode;
  setLanguage: (v: LocaleCode) => void;
  religion: ReligionCategory;
  brideName: string;
  setBrideName: (v: string) => void;
  groomName: string;
  setGroomName: (v: string) => void;
  groomFirst: boolean;
  setGroomFirst: (v: boolean) => void;
  isNonWedding: boolean;
  headline: string;
  setHeadline: (v: string) => void;
  greetingLine: string;
  setGreetingLine: (v: string) => void;
  weddingHashtag: string;
  setWeddingHashtag: (v: string) => void;
  customMonogram: string;
  setCustomMonogram: (v: string) => void;
  subEvents: SubEvent[];
  updateSubEvent: (idx: number, patch: Partial<SubEvent>) => void;
  addSubEvent: () => void;
  removeSubEvent: (idx: number) => void;
  moveSubEvent: (idx: number, dir: -1 | 1) => void;
  enableScratchReveal: boolean;
  setEnableScratchReveal: (v: boolean) => void;
  whatsappGroupUrl: string;
  setWhatsappGroupUrl: (v: string) => void;
  dayNightSlider: boolean;
  setDayNightSlider: (v: boolean) => void;
  blessingsWallEnabled: boolean;
  setBlessingsWallEnabled: (v: boolean) => void;
  rsvpEnabled: boolean;
  setRsvpEnabled: (v: boolean) => void;
  showCrackersOption: boolean;
  festiveCrackersEnabled: boolean;
  setFestiveCrackersEnabled: (v: boolean) => void;
  scratchCardText: string;
  setScratchCardText: (v: string) => void;
  onSelectTheme: (themeId: string) => void;
  onSwitchToClassic: () => void;
  onReplayOpening: () => void;
  onOpenFullPreview: () => void;
  onSaveDraft: () => void;
  onPublish: () => void;
  savingDraft: boolean;
  publishing: boolean;
  savedLocallyAt: boolean;
  errorMsg: string;
  errorHint: string;
  draftNotice: string;
  slug: string;
  setSlug: (v: string) => void;
  setSlugTouched: (v: boolean) => void;
  effectiveSlug: string;
  slugCheckState: 'idle' | 'checking' | 'available' | 'taken' | 'invalid' | 'owned' | 'error';
  slugSuggestion?: string;
  editingPublished: boolean;
  isPaidTheme: boolean;
  tierPriceLabel: string;
  canScanCard: boolean;
  canPasteJson: boolean;
  aiFlags: { aiEnabled: boolean; aiStylizerEnabled: boolean; aiCardScannerEnabled: boolean };
  inviteSlug?: string;
  user: User | null;
  onSignInPrompt: () => Promise<void>;
  onApplyParsedCard: (data: ParsedCardData) => void;
  onApplyExtractedInvite: (data: ExtractedInviteData) => void;
}

const TEXT_INPUT_TYPES = new Set(['text', 'email', 'url', 'search', 'tel', 'password', 'number', 'date', 'time']);

function isTextEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.tagName === 'TEXTAREA') return true;
  if (target.tagName === 'INPUT') {
    const t = (target as HTMLInputElement).type?.toLowerCase() || 'text';
    return TEXT_INPUT_TYPES.has(t);
  }
  return false;
}

/**
 * CR-70: Opt-in split-screen Live Edit Mode (`/create?mode=live`).
 * Shares 100% of React draft state with Classic 4-step wizard — zero drift, zero lost edits.
 */
export function LiveEditStudio(props: LiveEditStudioProps) {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<LiveEditTab>('names');
  const [keyboardFocused, setKeyboardFocused] = useState(false);
  const [viewportHeight, setViewportHeight] = useState<number | null>(null);
  const [autoFillOpen, setAutoFillOpen] = useState(false);
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [themeFilter, setThemeFilter] = useState('all');
  const [previewSound, setPreviewSound] = useState(false);

  const previewScrollRef = useRef<HTMLDivElement | null>(null);
  const blurTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (blurTimerRef.current) window.clearTimeout(blurTimerRef.current);
    };
  }, []);

  // Track visualViewport height so soft keyboard never leaves an empty dead band on mobile
  useEffect(() => {
    if (typeof window === 'undefined' || !window.visualViewport) return;
    const vv = window.visualViewport;
    const sync = () => {
      setViewportHeight(Math.round(vv.height));
    };
    sync();
    vv.addEventListener('resize', sync);
    vv.addEventListener('scroll', sync);
    return () => {
      vv.removeEventListener('resize', sync);
      vv.removeEventListener('scroll', sync);
    };
  }, []);

  // Auto-scroll live preview when switching between Hero/Events tabs
  useEffect(() => {
    const container = previewScrollRef.current;
    if (!container || keyboardFocused) return;
    if (activeTab === 'events') {
      const target =
        container.querySelector('#chapter-events') ??
        container.querySelector('#events');
      if (target instanceof HTMLElement) {
        container.scrollTo({
          top: Math.max(0, target.offsetTop - 16),
          behavior: 'smooth',
        });
      }
    } else if (activeTab === 'style' || activeTab === 'names') {
      container.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeTab, keyboardFocused]);

  const handleEditorFocusCapture = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!isTextEditableTarget(e.target)) return;
    if (blurTimerRef.current) {
      window.clearTimeout(blurTimerRef.current);
      blurTimerRef.current = null;
    }
    setKeyboardFocused(true);
  };

  const handleEditorBlurCapture = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!isTextEditableTarget(e.target)) return;
    if (blurTimerRef.current) window.clearTimeout(blurTimerRef.current);
    // Short debounce prevents flickering when tapping straight into another text input
    blurTimerRef.current = window.setTimeout(() => {
      setKeyboardFocused(false);
    }, 120);
  };

  const tabs: Array<{ id: LiveEditTab; label: string }> = [
    { id: 'style', label: t('liveTabStyle') },
    { id: 'names', label: t('liveTabNames') },
    { id: 'events', label: t('liveTabEvents') },
    { id: 'extras', label: t('liveTabExtras') },
    { id: 'publish', label: t('liveTabPublish') },
  ];

  const sealOverride = resolveWaxSealOverride(props.waxSealColor);
  const sealColor = sealOverride?.color ?? props.activeTheme.palette.sealBg;
  const sealAccent = sealOverride?.accent ?? '#F2D88F';
  const sealText = props.weddingHashtag.trim() || props.customMonogram.trim() || undefined;
  const hostDisplay = props.previewInvitation.hostNames || 'Bride & Groom';
  const cityOrDate =
    props.subEvents[0]?.venueName?.trim() ||
    (props.subEvents[0]?.dateIso ? formatPrettyEventDate(props.subEvents[0].dateIso) : '') ||
    props.greetingLine.trim() ||
    props.activeTheme.name;

  const canContinue = activeTab !== 'publish';
  const nextTabMap: Record<LiveEditTab, LiveEditTab> = {
    style: 'names',
    names: 'events',
    events: 'extras',
    extras: 'publish',
    publish: 'publish',
  };

  const namesValid = Boolean(props.brideName.trim() && (props.isNonWedding || props.groomName.trim()));
  const primaryEvent = props.subEvents[0];
  const eventValid = Boolean(
    primaryEvent?.title?.trim() &&
      primaryEvent?.dateIso?.trim() &&
      primaryEvent?.venueName?.trim() &&
      primaryEvent?.address?.trim()
  );
  const waTrimmed = props.whatsappGroupUrl.trim();
  const waStatus: 'empty' | 'valid' | 'invalid' = !waTrimmed
    ? 'empty'
    : /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9_-]+(\?.*)?$/.test(waTrimmed)
      ? 'valid'
      : 'invalid';
  const waValid = waStatus !== 'invalid';
  const slugValid =
    props.editingPublished ||
    props.slugCheckState === 'available' ||
    props.slugCheckState === 'owned';
  const allReady = namesValid && eventValid && slugValid && waValid && props.confirmed;
  const matchingThemes = THEME_REGISTRY.filter(
    (th) => props.themeVisibility[th.id] !== false && props.matchAesthetic(th, themeFilter)
  );
  const activeRitualLabel =
    props.openingStyle === 'golden-cord-pull'
      ? t('openingGoldenCordPull')
      : props.openings.find((op) => op.id === props.openingStyle)?.label ?? props.openingStyle;

  return (
    <div
      dir="ltr"
      className="fixed inset-x-0 top-0 z-[55] flex h-[100dvh] w-full flex-col overflow-hidden lg:flex-row"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        color: 'var(--portal-ink)',
        height: viewportHeight ? `${viewportHeight}px` : undefined,
      }}
    >
      {/* ── LEFT / TOP: Live Preview Stage (auto-collapses on mobile soft-keyboard focus) ── */}
      <section
        aria-label={t('livePreviewTitle')}
        className={`relative shrink-0 overflow-hidden border-b transition-[height] duration-300 ease-out lg:h-full lg:w-1/2 lg:border-b-0 lg:border-e ${
          keyboardFocused ? 'h-[116px] lg:h-full' : 'h-[45%] lg:h-full'
        }`}
        style={{
          borderColor: 'var(--portal-border)',
          backgroundColor: keyboardFocused ? props.activeTheme.palette.surface : props.activeTheme.palette.backdrop,
        }}
      >
        {/* Compact Top Mode Switch Bar + Preview Controls (soft scrim keeps text legible below) */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-2 px-3 py-2"
          style={{
            background: 'linear-gradient(180deg, rgba(11,11,12,0.58) 0%, rgba(11,11,12,0) 100%)',
          }}
        >
          <button
            type="button"
            onClick={props.onSwitchToClassic}
            className="pointer-events-auto inline-flex min-h-[36px] touch-manipulation items-center gap-1.5 rounded-full border border-amber-300/35 bg-black/70 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F2D88F] backdrop-blur-md transition-colors hover:bg-black/85"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('classicFormMode')}</span>
          </button>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={props.onReplayOpening}
              aria-label={t('replayOpening')}
              title={t('replayOpening')}
              className="inline-flex h-9 w-9 touch-manipulation items-center justify-center rounded-full border border-amber-300/35 bg-black/70 text-[#F2D88F] backdrop-blur-md transition-colors hover:bg-black/85"
            >
              <Play className="h-3.5 w-3.5 fill-current pl-0.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={props.onOpenFullPreview}
              aria-label={t('liveEditExpand')}
              title={t('liveEditExpand')}
              className="inline-flex h-9 w-9 touch-manipulation items-center justify-center rounded-full border border-amber-300/35 bg-black/70 text-[#F2D88F] backdrop-blur-md transition-colors hover:bg-black/85"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Mobile Keyboard-Collapsed Compact Header Strip */}
        {keyboardFocused && (
          <div
            className="flex h-full w-full items-center gap-3 px-4 pb-2 pt-11 lg:hidden"
            style={{ backgroundColor: props.activeTheme.palette.surface }}
          >
            <div className="shrink-0">
              <BeveledWaxSeal
                hostNames={hostDisplay}
                color={sealColor}
                accent={sealAccent}
                customMonogram={sealText}
                isRtl={props.language === 'ur'}
                size={42}
              />
            </div>
            <div className="min-w-0 flex-1 text-start" dir={props.language === 'ur' ? 'rtl' : 'ltr'}>
              <p
                className="truncate font-serif text-lg font-medium leading-tight"
                style={{ color: props.activeTheme.palette.ink }}
              >
                {hostDisplay}
              </p>
              <p
                className="truncate font-sans text-[10px] uppercase tracking-[0.14em]"
                style={{ color: props.activeTheme.palette.inkMuted }}
              >
                {cityOrDate}
              </p>
            </div>
          </div>
        )}

        {/* Full Live Scrollable Invitation Preview (always mounted on lg+, visible when not collapsed on mobile) */}
        <div
          ref={previewScrollRef}
          className={`h-full w-full overflow-y-auto overflow-x-clip overscroll-contain pt-14 lg:block lg:pt-14 ${
            keyboardFocused ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="mx-auto w-full max-w-[430px] overflow-hidden rounded-t-2xl shadow-2xl">
            <ScrollStory
              invitation={props.previewInvitation}
              theme={props.activeTheme}
              capabilities={getPlanCapabilities(props.activeTheme.requiredTier)}
              locale={props.language}
              onLocaleChange={props.setLanguage}
              onReplayOpening={props.onReplayOpening}
              soundEnabled={previewSound}
              onToggleSound={() => setPreviewSound((p) => !p)}
              isOpen
              isDemo
              hideChrome
              hideDemoCta
            />
          </div>
        </div>
      </section>

      {/* ── RIGHT / BOTTOM: Tabbed Control Sheet ── */}
      <section
        className="flex min-h-0 flex-1 flex-col overflow-hidden lg:h-full lg:w-1/2"
        style={{ backgroundColor: 'var(--bg-canvas)' }}
        onFocusCapture={handleEditorFocusCapture}
        onBlurCapture={handleEditorBlurCapture}
      >
        {/* Single-row 5-tab bar — fits cleanly on 360px–390px without scrolling */}
        <div
          role="tablist"
          aria-label={t('liveEditMode')}
          className="grid shrink-0 grid-cols-5 gap-1 border-b px-2 py-2"
          style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--bg-surface)' }}
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className="flex min-h-[36px] w-full touch-manipulation items-center justify-center whitespace-nowrap rounded-full border px-1 text-[9.5px] font-semibold uppercase tracking-[0.06em] transition-colors sm:text-[10px] sm:tracking-[0.1em]"
                style={
                  active
                    ? { backgroundColor: '#C8A24A', borderColor: '#C8A24A', color: '#0B0B0C' }
                    : { borderColor: 'transparent', color: 'var(--text-secondary)' }
                }
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Active Tab Body */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-6 pt-4">
          {activeTab === 'style' && (
            <div className="flex flex-col gap-4">
              {/* Template badge + inline Change picker */}
              <div
                className="flex items-center justify-between gap-3 rounded-2xl border p-3"
                style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--bg-surface)' }}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-lg border border-[#C8A24A]/35">
                    <TemplateCardPreview theme={props.activeTheme} compact />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-serif text-sm font-medium">{props.activeTheme.name}</p>
                    <p className="truncate text-[10px] uppercase tracking-[0.12em]" style={{ color: 'var(--text-secondary)' }}>
                      {props.activeTheme.requiredTier} · {props.activeTheme.motifLabel}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowThemePicker((p) => !p)}
                  className="min-h-[36px] shrink-0 rounded-full border px-3 text-[10px] font-semibold uppercase tracking-[0.12em]"
                  style={{ borderColor: 'var(--accent-gold)', color: 'var(--portal-accent-strong)' }}
                >
                  {showThemePicker ? 'Close' : 'Change'}
                </button>
              </div>

              {showThemePicker && (
                <div className="flex flex-col gap-2.5">
                  <div className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {props.aestheticChips.map((chip) => {
                      const active = themeFilter === chip.id;
                      return (
                        <button
                          key={chip.id}
                          type="button"
                          onClick={() => setThemeFilter(chip.id)}
                          className="min-h-[32px] shrink-0 rounded-full border px-3 text-[10px] font-medium uppercase tracking-[0.1em] transition-colors"
                          style={{
                            borderColor: active ? '#C8A24A' : 'var(--portal-border)',
                            backgroundColor: active ? '#C8A24A' : 'var(--bg-elevated)',
                            color: active ? '#0B0B0C' : 'var(--text-primary)',
                          }}
                        >
                          {chip.label}
                        </button>
                      );
                    })}
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {matchingThemes.map((th) => {
                      const active = th.id === props.activeTheme.id;
                      return (
                        <button
                          key={th.id}
                          type="button"
                          onClick={() => {
                            props.onSelectTheme(th.id);
                            setShowThemePicker(false);
                          }}
                          className="flex flex-col overflow-hidden rounded-xl border text-start transition-colors"
                          style={{
                            borderColor: active ? '#C8A24A' : 'var(--portal-border)',
                            backgroundColor: 'var(--bg-surface)',
                          }}
                        >
                          <div className="relative aspect-[4/3] w-full overflow-hidden">
                            <TemplateCardPreview theme={th} compact />
                          </div>
                          <span className="truncate px-2 py-1.5 font-serif text-xs">{th.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Event Type selector (parity with Classic Step 1) */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                  Event Type
                </span>
                <ZariSelect
                  value={props.eventCategory}
                  onChange={props.setEventCategory}
                  ariaLabel="Event Type"
                  options={props.eventTypes.map((ev) => ({ value: ev, label: ev }))}
                />
              </div>

              {/* Merged Opening Ritual controls (CR-71) */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                  Opening Ritual
                </span>
                <ZariSelect
                  value={props.openingStyle}
                  onChange={(v) => props.setOpeningStyle(v as OpeningStyle)}
                  ariaLabel="Opening Ritual"
                  options={[
                    ...props.openings.map((op) => ({
                      value: op.id,
                      label: op.id === 'golden-cord-pull' ? t('openingGoldenCordPull') : op.label,
                      sublabel: op.badge,
                    })),
                    ...props.customRituals.map((cr) => ({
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

              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                  {t('openingDuration')}
                </span>
                <div role="radiogroup" aria-label={t('openingDuration')} className="grid grid-cols-4 gap-1.5">
                  {(
                    [
                      { ms: 1500, label: '1.5s', sub: t('durationQuick') },
                      { ms: 2200, label: '2.2s', sub: t('durationBalanced') },
                      { ms: 3000, label: '3.0s', sub: t('durationCeremonial') },
                      { ms: 4000, label: '4.0s', sub: t('durationGrand') },
                    ] as const
                  ).map((opt) => {
                    const active = props.openingDurationMs === opt.ms;
                    const validPreset = (OPENING_DURATION_PRESETS as readonly number[]).includes(opt.ms);
                    if (!validPreset) return null;
                    return (
                      <button
                        key={opt.ms}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => props.setOpeningDurationMs(opt.ms)}
                        className="flex min-h-[44px] flex-col items-center justify-center rounded-xl border px-1 py-1.5"
                        style={{
                          backgroundColor: active ? 'rgba(200,162,74,0.16)' : 'transparent',
                          borderColor: active ? '#C8A24A' : 'var(--portal-border)',
                          color: active ? '#C8A24A' : 'var(--portal-ink)',
                        }}
                      >
                        <span className="text-xs font-semibold tabular-nums">{opt.label}</span>
                        <span className="text-[8.5px] uppercase tracking-[0.06em]">{opt.sub}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                  Language
                </span>
                <ZariSelect
                  value={props.language}
                  onChange={(v) => props.setLanguage(v as LocaleCode)}
                  ariaLabel="Language"
                  options={SUPPORTED_LOCALES.map((loc) => ({
                    value: loc.code,
                    label: `${loc.nativeName} (${loc.dir.toUpperCase()})`,
                  }))}
                />
                <span className="text-[10px] leading-snug" style={{ color: 'var(--text-secondary)' }}>
                  {t('liveEditPreviewNote')}
                </span>
              </div>

              {/* Wax Seal Tint */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                  {t('waxSealTint')}
                </span>
                <div role="radiogroup" aria-label={t('waxSealTint')} className="grid grid-cols-7 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={!props.waxSealColor}
                    onClick={() => props.setWaxSealColor(undefined)}
                    className="flex h-9 w-9 items-center justify-center justify-self-center rounded-full border-2 sm:h-10 sm:w-10"
                    style={{ borderColor: !props.waxSealColor ? '#C8A24A' : 'var(--portal-border)' }}
                  >
                    <span
                      className="flex h-7 w-7 items-center justify-center rounded-full text-[8px] font-semibold uppercase"
                      style={{ backgroundColor: props.activeTheme.palette.sealBg, color: '#F2D88F' }}
                    >
                      Def
                    </span>
                  </button>
                  {WAX_SEAL_SWATCHES.map((sw) => {
                    const active = props.waxSealColor === sw.value;
                    return (
                      <button
                        key={sw.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        aria-label={`${t('waxSealTint')}: ${sw.label}`}
                        onClick={() => props.setWaxSealColor(sw.value)}
                        className="flex h-9 w-9 items-center justify-center justify-self-center rounded-full border-2 sm:h-10 sm:w-10"
                        style={{ borderColor: active ? '#C8A24A' : 'var(--portal-border)' }}
                      >
                        <span
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20"
                          style={{ backgroundColor: sw.value }}
                        >
                          {active && <Check className="h-3.5 w-3.5" style={{ color: sw.accent ?? '#F2D88F' }} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Envelope Tint */}
              {props.openingStyle === 'wax-envelope' && (
                <div className="flex flex-col gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                    {t('envelopeTint')}
                  </span>
                  <div role="radiogroup" aria-label={t('envelopeTint')} className="grid grid-cols-7 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
                    <button
                      type="button"
                      role="radio"
                      aria-checked={!props.envelopeColor}
                      onClick={() => props.setEnvelopeColor(undefined)}
                      className="flex h-9 w-9 items-center justify-center justify-self-center rounded-full border-2 sm:h-10 sm:w-10"
                      style={{ borderColor: !props.envelopeColor ? '#C8A24A' : 'var(--portal-border)' }}
                    >
                      <span
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-black/15 text-[8px] font-semibold uppercase"
                        style={{ backgroundColor: props.activeTheme.palette.surface, color: props.activeTheme.palette.ink }}
                      >
                        Def
                      </span>
                    </button>
                    {ENVELOPE_COLOR_SWATCHES.map((sw) => {
                      const active = props.envelopeColor === sw.value;
                      return (
                        <button
                          key={sw.value}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          aria-label={`${t('envelopeTint')}: ${sw.label}`}
                          onClick={() => props.setEnvelopeColor(sw.value)}
                          className="flex h-9 w-9 items-center justify-center justify-self-center rounded-full border-2 sm:h-10 sm:w-10"
                          style={{ borderColor: active ? '#C8A24A' : 'var(--portal-border)' }}
                        >
                          <span
                            className="flex h-7 w-7 items-center justify-center rounded-full border border-black/15"
                            style={{ backgroundColor: sw.value }}
                          >
                            {active && (
                              <Check
                                className="h-3.5 w-3.5"
                                style={{ color: sw.envelope?.isDarkPaper ? '#F2D88F' : '#201506' }}
                              />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Sacred Header */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                  Opt-In Sacred Header
                </span>
                <ZariSelect
                  value={props.sacredHeader}
                  onChange={(v) => props.setSacredHeader(v as SacredHeader)}
                  ariaLabel="Opt-In Sacred Header"
                  options={props.allowedSacredHeaders.map((sh) => ({
                    value: sh,
                    label: props.sacredLabels[sh],
                  }))}
                />
              </div>

              <label
                className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm"
                style={{ borderColor: 'var(--portal-border)' }}
              >
                <input
                  type="checkbox"
                  checked={props.photoOptionalMode}
                  onChange={(e) => props.setPhotoOptionalMode(e.target.checked)}
                  className="h-4 w-4 accent-[#C8A24A]"
                />
                <span>Photo-Optional Monogram Mode</span>
              </label>
            </div>
          )}

          {activeTab === 'names' && (
            <div className="flex flex-col gap-3.5">
              {/* Single Scan Card Entry Point (CR-72) — opens 2-tab Auto-Fill Details modal */}
              <div
                className="flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5"
                style={{ borderColor: 'var(--accent-gold)', backgroundColor: 'var(--bg-surface)' }}
              >
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--text-secondary)' }}>
                  Auto-Fill from Card
                </span>
                <button
                  type="button"
                  disabled={!props.canScanCard && !props.canPasteJson}
                  onClick={() => setAutoFillOpen(true)}
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full bg-[#C8A24A] px-3.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#0B0B0C] disabled:opacity-50"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Scan Card</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                    {props.isNonWedding ? 'Honoree / Host Name' : "Bride's Name"}
                  </span>
                  <input
                    type="text"
                    value={props.brideName}
                    onChange={(e) => props.setBrideName(e.target.value)}
                    placeholder={props.isNonWedding ? 'e.g. Aarav Sharma' : 'e.g. Meera'}
                    className="min-h-[44px] rounded-xl border bg-transparent px-3 text-sm placeholder:text-[var(--portal-ink-muted)] placeholder:opacity-55 focus:border-[#C8A24A] focus:outline-none"
                    style={{ borderColor: 'var(--portal-border)' }}
                  />
                </label>

                {!props.isNonWedding && (
                  <label className="flex flex-col gap-1">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                      Groom&apos;s Name
                    </span>
                    <input
                      type="text"
                      value={props.groomName}
                      onChange={(e) => props.setGroomName(e.target.value)}
                      placeholder="e.g. Arjun"
                      className="min-h-[44px] rounded-xl border bg-transparent px-3 text-sm placeholder:text-[var(--portal-ink-muted)] placeholder:opacity-55 focus:border-[#C8A24A] focus:outline-none"
                      style={{ borderColor: 'var(--portal-border)' }}
                    />
                  </label>
                )}
              </div>

              {!props.isNonWedding && (
                <label className="flex min-h-[38px] cursor-pointer items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  <input
                    type="checkbox"
                    checked={props.groomFirst}
                    onChange={(e) => props.setGroomFirst(e.target.checked)}
                    className="h-4 w-4 accent-[#C8A24A]"
                  />
                  <span>Show Groom&apos;s name first</span>
                </label>
              )}

              <label className="flex flex-col gap-1">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                  Headline
                </span>
                <textarea
                  rows={2}
                  value={props.headline}
                  onChange={(e) => props.setHeadline(e.target.value)}
                  className="resize-none rounded-xl border bg-transparent px-3 py-2 text-sm focus:border-[#C8A24A] focus:outline-none"
                  style={{ borderColor: 'var(--portal-border)' }}
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                  City / Greeting Line
                </span>
                <input
                  type="text"
                  value={props.greetingLine}
                  onChange={(e) => props.setGreetingLine(e.target.value)}
                  placeholder="e.g. Udaipur, Rajasthan"
                  className="min-h-[44px] rounded-xl border bg-transparent px-3 text-sm placeholder:text-[var(--portal-ink-muted)] placeholder:opacity-55 focus:border-[#C8A24A] focus:outline-none"
                  style={{ borderColor: 'var(--portal-border)' }}
                />
              </label>
            </div>
          )}

          {activeTab === 'events' && (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                  Timezone
                </span>
                <ZariSelect
                  value={formatDisplayTimezone(props.timezone)}
                  onChange={props.setTimezone}
                  ariaLabel="Timezone"
                  options={props.timezoneOptions.map((tz) => ({
                    value: formatDisplayTimezone(tz),
                    label: formatDisplayTimezone(tz),
                  }))}
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={!props.canScanCard && !props.canPasteJson}
                  onClick={() => setAutoFillOpen(true)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 text-[10px] font-semibold uppercase tracking-[0.12em] disabled:opacity-50"
                  style={{ borderColor: 'var(--accent-gold)', color: 'var(--portal-accent-strong)' }}
                >
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  <span>Scan Card</span>
                </button>
                {props.subEvents.length < 6 && (
                  <button
                    type="button"
                    onClick={props.addSubEvent}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-[#C8A24A] px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#0B0B0C]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Event</span>
                  </button>
                )}
              </div>

              {props.subEvents.map((ev, idx) => (
                <div
                  key={ev.id}
                  className="flex flex-col gap-2 rounded-2xl border p-3"
                  style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--bg-surface)' }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--portal-accent-strong)' }}>
                      Event {idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => props.moveSubEvent(idx, -1)}
                        aria-label="Move event up"
                        className="flex h-8 w-8 items-center justify-center rounded-full border disabled:opacity-35"
                        style={{ borderColor: 'var(--portal-border)' }}
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === props.subEvents.length - 1}
                        onClick={() => props.moveSubEvent(idx, 1)}
                        aria-label="Move event down"
                        className="flex h-8 w-8 items-center justify-center rounded-full border disabled:opacity-35"
                        style={{ borderColor: 'var(--portal-border)' }}
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      {props.subEvents.length > 1 && (
                        <button
                          type="button"
                          onClick={() => props.removeSubEvent(idx)}
                          aria-label="Remove event"
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-rose-500/40 text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <input
                    type="text"
                    value={ev.title}
                    onChange={(e) => props.updateSubEvent(idx, { title: e.target.value })}
                    placeholder="Ceremony / Reception"
                    className="min-h-[40px] rounded-xl border bg-transparent px-3 text-sm focus:border-[#C8A24A] focus:outline-none"
                    style={{ borderColor: 'var(--portal-border)' }}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={ev.dateIso}
                      onChange={(e) => props.updateSubEvent(idx, { dateIso: e.target.value })}
                      className="min-h-[40px] rounded-xl border bg-transparent px-3 text-xs focus:border-[#C8A24A] focus:outline-none"
                      style={{ borderColor: 'var(--portal-border)' }}
                    />
                    <input
                      type="time"
                      value={ev.startTime}
                      onChange={(e) => props.updateSubEvent(idx, { startTime: e.target.value })}
                      className="min-h-[40px] rounded-xl border bg-transparent px-3 text-xs focus:border-[#C8A24A] focus:outline-none"
                      style={{ borderColor: 'var(--portal-border)' }}
                    />
                  </div>
                  <input
                    type="text"
                    value={ev.venueName}
                    onChange={(e) => props.updateSubEvent(idx, { venueName: e.target.value })}
                    placeholder="Venue name"
                    className="min-h-[40px] rounded-xl border bg-transparent px-3 text-sm focus:border-[#C8A24A] focus:outline-none"
                    style={{ borderColor: 'var(--portal-border)' }}
                  />
                  <input
                    type="text"
                    value={ev.address}
                    onChange={(e) => props.updateSubEvent(idx, { address: e.target.value })}
                    placeholder="Full address"
                    className="min-h-[40px] rounded-xl border bg-transparent px-3 text-xs focus:border-[#C8A24A] focus:outline-none"
                    style={{ borderColor: 'var(--portal-border)' }}
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'extras' && (
            <div className="flex flex-col gap-3">
              {/* Photo Upload (parity with Classic Step 3) */}
              <div
                className="flex flex-col gap-2.5 rounded-xl border p-3.5"
                style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--bg-surface)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium">Photos (WebP auto-compressed)</span>
                  <span className="text-[10px] uppercase tracking-[0.12em]" style={{ color: 'var(--portal-accent-strong)' }}>
                    {props.galleryUrls.length} / {props.maxPhotos} {props.effectiveTier.toUpperCase()}
                  </span>
                </div>
                <label className="zari-btn-secondary inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-2 rounded-full border px-4 text-[10px] font-semibold uppercase tracking-[0.14em]">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{props.uploading ? 'Uploading...' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={props.uploading}
                    onChange={(e) => props.onPhotoUpload(e.target.files?.[0])}
                    className="hidden"
                  />
                </label>
                {props.uploadMsg && (
                  <p className="text-[11px]" style={{ color: 'var(--portal-ink-muted)' }}>
                    {props.uploadMsg}
                  </p>
                )}
                {props.galleryUrls.length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {props.galleryUrls.map((u) => (
                      <div
                        key={u}
                        className="relative aspect-square overflow-hidden rounded-lg border"
                        style={{ borderColor: 'var(--portal-border)' }}
                      >
                        <Image src={u} alt="Uploaded" fill sizes="96px" className="object-cover" />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm" style={{ borderColor: 'rgba(200,162,74,0.45)' }}>
                <span>{t('scratchDateTitle')}</span>
                <input
                  type="checkbox"
                  checked={props.enableScratchReveal}
                  onChange={(e) => props.setEnableScratchReveal(e.target.checked)}
                  className="h-4 w-4 accent-[#C8A24A]"
                />
              </label>

              <label className="flex flex-col gap-1.5 rounded-xl border px-3.5 py-3 text-sm" style={{ borderColor: 'var(--portal-border)' }}>
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                  {t('hashtagSealLabel')}
                </span>
                <input
                  type="text"
                  maxLength={14}
                  value={props.weddingHashtag}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^#A-Za-z0-9_]/g, '').slice(0, 14);
                    props.setWeddingHashtag(raw && !raw.startsWith('#') ? `#${raw}`.slice(0, 14) : raw);
                  }}
                  placeholder="#MeeraWedsArjun"
                  className="min-h-[40px] rounded-lg border bg-transparent px-3 text-sm placeholder:text-[var(--portal-ink-muted)] placeholder:opacity-55 focus:border-[#C8A24A] focus:outline-none"
                  style={{ borderColor: 'var(--portal-border)' }}
                />
                <span className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                  Optional (max 14 chars). Displays inside the wax seal instead of initials.
                </span>
              </label>

              <label className="flex flex-col gap-1.5 rounded-xl border px-3.5 py-3 text-sm" style={{ borderColor: 'var(--portal-border)' }}>
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                  {t('joinGuestGroup')} (WhatsApp URL)
                </span>
                <input
                  type="url"
                  maxLength={300}
                  value={props.whatsappGroupUrl}
                  onChange={(e) => props.setWhatsappGroupUrl(e.target.value)}
                  placeholder="https://chat.whatsapp.com/..."
                  className="min-h-[40px] rounded-lg border bg-transparent px-3 text-sm placeholder:text-[var(--portal-ink-muted)] placeholder:opacity-55 focus:border-[#C8A24A] focus:outline-none"
                  style={{ borderColor: 'var(--portal-border)' }}
                />
                {!waValid && (
                  <span className="text-[10px] text-amber-400">
                    Must start with https://chat.whatsapp.com/
                  </span>
                )}
              </label>

              <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm" style={{ borderColor: 'var(--portal-border)' }}>
                <span>Day-to-Night Ambiance Slider</span>
                <input
                  type="checkbox"
                  checked={props.dayNightSlider}
                  onChange={(e) => props.setDayNightSlider(e.target.checked)}
                  className="h-4 w-4 accent-[#C8A24A]"
                />
              </label>

              <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm" style={{ borderColor: 'var(--portal-border)' }}>
                <span>Blessings Wall</span>
                <input
                  type="checkbox"
                  checked={props.blessingsWallEnabled}
                  onChange={(e) => props.setBlessingsWallEnabled(e.target.checked)}
                  className="h-4 w-4 accent-[#C8A24A]"
                />
              </label>

              <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm" style={{ borderColor: 'var(--portal-border)' }}>
                <span>Envelope RSVP Form</span>
                <input
                  type="checkbox"
                  checked={props.rsvpEnabled}
                  onChange={(e) => props.setRsvpEnabled(e.target.checked)}
                  className="h-4 w-4 accent-[#C8A24A]"
                />
              </label>

              {props.showCrackersOption && (
                <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm" style={{ borderColor: 'rgba(200,162,74,0.45)' }}>
                  <span>Festive Sparklers / Crackers</span>
                  <input
                    type="checkbox"
                    checked={props.festiveCrackersEnabled}
                    onChange={(e) => props.setFestiveCrackersEnabled(e.target.checked)}
                    className="h-4 w-4 accent-[#C8A24A]"
                  />
                </label>
              )}

              <label className="flex flex-col gap-1 rounded-xl border px-3.5 py-3 text-sm" style={{ borderColor: 'var(--portal-border)' }}>
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                  Scratch-to-Reveal Note
                </span>
                <input
                  type="text"
                  maxLength={160}
                  value={props.scratchCardText}
                  onChange={(e) => props.setScratchCardText(e.target.value)}
                  placeholder="e.g. #MeeraWedsArjun · Secret Venue Update"
                  className="min-h-[40px] rounded-lg border bg-transparent px-3 text-sm placeholder:text-[var(--portal-ink-muted)] placeholder:opacity-55 focus:border-[#C8A24A] focus:outline-none"
                  style={{ borderColor: 'var(--portal-border)' }}
                />
              </label>

              {/* Post-Event Thank You & Keepsake Mode (parity with Classic Step 3) */}
              <div
                className="flex flex-col gap-2.5 rounded-xl border p-3.5"
                style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--bg-surface)' }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium">Post-Event Thank You &amp; Keepsake Mode</span>
                  <span
                    className="rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em]"
                    style={{ borderColor: 'var(--accent-gold)', color: 'var(--portal-accent-strong)' }}
                  >
                    {props.effectiveTier.toUpperCase()}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  Activates automatically 6 hours after your final event.
                </p>

                {TIER_RANK[props.effectiveTier] >= TIER_RANK.royal && (
                  <>
                    <input
                      type="text"
                      maxLength={120}
                      value={props.postEventTitle}
                      onChange={(e) => props.setPostEventTitle(e.target.value)}
                      placeholder="Thank You Title (e.g. Thank You for Celebrating With Us!)"
                      className="min-h-[40px] rounded-lg border bg-transparent px-3 text-sm placeholder:text-[var(--portal-ink-muted)] placeholder:opacity-55"
                      style={{ borderColor: 'var(--portal-border)' }}
                    />
                    <textarea
                      rows={2}
                      maxLength={500}
                      value={props.postEventNote}
                      onChange={(e) => props.setPostEventNote(e.target.value)}
                      placeholder="Short heartfelt thank-you note for your guests..."
                      className="rounded-lg border bg-transparent px-3 py-2 text-sm placeholder:text-[var(--portal-ink-muted)] placeholder:opacity-55"
                      style={{ borderColor: 'var(--portal-border)' }}
                    />
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'thank-you', label: 'Thank You' },
                          { id: 'keepsake-album', label: 'Album' },
                          { id: 'anniversary', label: 'Anniversary' },
                        ] as const
                      ).map((opt) => {
                        const active = props.postEventMode === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => props.setPostEventMode(opt.id)}
                            className="min-h-[36px] rounded-full border px-2 text-[9.5px] font-semibold uppercase tracking-[0.08em]"
                            style={{
                              borderColor: active ? '#C8A24A' : 'var(--portal-border)',
                              backgroundColor: active ? '#C8A24A' : 'transparent',
                              color: active ? '#0B0B0C' : 'var(--text-primary)',
                            }}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {props.effectiveTier === 'concierge' && (
                  <input
                    type="url"
                    value={props.postEventAlbumUrl}
                    onChange={(e) => props.setPostEventAlbumUrl(e.target.value)}
                    placeholder="https://photos.app.goo.gl/..."
                    className="min-h-[40px] rounded-lg border bg-transparent px-3 text-sm placeholder:text-[var(--portal-ink-muted)] placeholder:opacity-55"
                    style={{ borderColor: 'var(--portal-border)' }}
                  />
                )}
              </div>
            </div>
          )}

          {activeTab === 'publish' && (
            <div className="flex flex-col gap-3.5">
              {/* Review & Launch Summary Card (parity with Classic Step 4) */}
              <div
                className="flex flex-col gap-3 rounded-2xl border p-4"
                style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--bg-surface)' }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.16em]">
                  <span style={{ color: 'var(--accent-gold)' }}>{props.activeTheme.name}</span>
                  <span
                    className="rounded-full border px-2.5 py-0.5"
                    style={{
                      borderColor: 'var(--accent-gold)',
                      color: 'var(--portal-accent-strong)',
                    }}
                  >
                    {props.activeTheme.requiredTier.toUpperCase()} · {props.tierPriceLabel}
                  </span>
                </div>
                <div className="border-y py-3" style={{ borderColor: 'var(--portal-border)' }}>
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--text-secondary)' }}>
                    {props.isNonWedding ? 'Host Names' : 'Bride & Groom'}
                  </p>
                  <p className="mt-0.5 font-serif text-2xl font-semibold">
                    {namesValid ? (
                      props.previewInvitation.hostNames
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActiveTab('names')}
                        className="text-lg font-medium underline underline-offset-4"
                        style={{ color: 'var(--portal-accent-strong)' }}
                      >
                        Add names in Names tab
                      </button>
                    )}
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  <div className="min-w-0">
                    <span className="block text-[9px] uppercase tracking-[0.14em]" style={{ color: 'var(--accent-gold)' }}>
                      Ritual
                    </span>
                    <span className="block break-words leading-snug">{activeRitualLabel}</span>
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[9px] uppercase tracking-[0.14em]" style={{ color: 'var(--accent-gold)' }}>
                      Events
                    </span>
                    <span className="block leading-snug">
                      {props.subEvents.length} function{props.subEvents.length > 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[9px] uppercase tracking-[0.14em]" style={{ color: 'var(--accent-gold)' }}>
                      Header
                    </span>
                    <span className="block break-words leading-snug">{props.sacredLabels[props.sacredHeader]}</span>
                  </div>
                </div>
              </div>

              {/* Real Validation Checklist */}
              <div
                className="flex flex-col gap-2 rounded-2xl border p-3.5 text-xs"
                style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--bg-surface)' }}
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--portal-accent-strong)' }}>
                  Checklist
                </p>
                <div className="flex items-center gap-2">
                  <Check className={`h-3.5 w-3.5 shrink-0 ${namesValid ? 'text-emerald-400' : 'text-amber-400 opacity-70'}`} />
                  <span>{namesValid ? `Names: ${props.previewInvitation.hostNames}` : 'Required: Add couple / host name(s)'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className={`h-3.5 w-3.5 shrink-0 ${eventValid ? 'text-emerald-400' : 'text-amber-400 opacity-70'}`} />
                  <span>{eventValid ? 'Primary Event, Date, Venue & Address ready' : 'Required: Complete event title, date, venue & address'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className={`h-3.5 w-3.5 shrink-0 ${slugValid ? 'text-emerald-400' : 'text-amber-400 opacity-70'}`} />
                  <span>
                    {props.editingPublished
                      ? 'Custom Link Locked (Published)'
                      : slugValid
                        ? 'Custom Link Available'
                        : props.slugCheckState === 'checking'
                          ? 'Checking link availability...'
                          : 'Choose an available custom link'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Check
                    className={`h-3.5 w-3.5 shrink-0 ${
                      waStatus === 'valid'
                        ? 'text-emerald-400'
                        : waStatus === 'invalid'
                          ? 'text-amber-400'
                          : 'opacity-35'
                    }`}
                  />
                  <span style={{ color: waStatus === 'empty' ? 'var(--text-secondary)' : undefined }}>
                    {waStatus === 'empty'
                      ? 'WhatsApp Group Link (Optional)'
                      : waStatus === 'valid'
                        ? 'WhatsApp Group Link Valid'
                        : 'WhatsApp link must start with https://chat.whatsapp.com/'}
                  </span>
                </div>
              </div>

              {!props.editingPublished && (
                <label className="flex flex-col gap-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                    Custom Invitation URL
                  </span>
                  <div
                    className="flex items-center rounded-xl border px-3 focus-within:border-[#C8A24A]"
                    style={{
                      borderColor:
                        props.slugCheckState === 'taken' || props.slugCheckState === 'invalid'
                          ? '#D97706'
                          : props.slugCheckState === 'available' || props.slugCheckState === 'owned'
                            ? '#059669'
                            : 'var(--portal-border)',
                    }}
                  >
                    <span className="shrink-0 text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {props.displayHost}/i/
                    </span>
                    <input
                      type="text"
                      value={props.effectiveSlug}
                      onChange={(e) => {
                        props.setSlugTouched(true);
                        props.setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'));
                      }}
                      className="min-h-[44px] min-w-0 flex-1 bg-transparent text-sm focus:outline-none"
                    />
                  </div>
                  <div className="pt-1">
                    {props.slugCheckState === 'checking' && (
                      <span className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                        Checking availability...
                      </span>
                    )}
                    {props.slugCheckState === 'available' && (
                      <span className="inline-block rounded-full border border-emerald-500/45 bg-emerald-100 px-2.5 py-0.5 text-[10px] font-medium text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-300">
                        Available ✓
                      </span>
                    )}
                    {props.slugCheckState === 'owned' && (
                      <span className="inline-block rounded-full border border-[#9A7622]/45 bg-[#FEF3C7] px-2.5 py-0.5 text-[10px] font-medium text-[#7D5E16] dark:border-[#C8A24A]/50 dark:bg-[#C8A24A]/15 dark:text-[#F2D88F]">
                        Owned by you ✓
                      </span>
                    )}
                    {props.slugCheckState === 'taken' && (
                      <span className="inline-block text-[10px] text-amber-400">
                        Already taken{props.slugSuggestion ? ` — try ${props.slugSuggestion}` : ''}
                      </span>
                    )}
                  </div>
                </label>
              )}

              <label className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border p-3 text-xs leading-relaxed" style={{ borderColor: 'var(--portal-border)' }}>
                <input
                  type="checkbox"
                  checked={props.confirmed}
                  onChange={(e) => props.setConfirmed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[#C8A24A]"
                />
                <span>
                  I have reviewed all names, religious greetings, dates, timings, and venues for accuracy.
                </span>
              </label>

              {props.errorMsg && (
                <div className="rounded-xl border border-rose-500/45 bg-rose-500/10 p-3 text-xs text-rose-300">
                  <p className="font-medium">{props.errorMsg}</p>
                  {props.errorHint && <p className="mt-1 opacity-85">{props.errorHint}</p>}
                </div>
              )}
              {props.draftNotice && (
                <p className="text-xs text-emerald-400">{props.draftNotice}</p>
              )}
            </div>
          )}
        </div>

        {/* Sticky Bottom Action Bar */}
        <footer
          className="flex shrink-0 items-center justify-between gap-2.5 border-t px-4 pt-3"
          style={{
            borderColor: 'var(--portal-border)',
            backgroundColor: 'var(--bg-surface)',
            paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
          }}
        >
          <button
            type="button"
            disabled={props.savingDraft}
            onClick={props.onSaveDraft}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[10px] font-semibold uppercase tracking-[0.14em] disabled:opacity-55"
            style={{ borderColor: 'var(--portal-border)', color: 'var(--text-primary)' }}
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{props.savingDraft ? 'Saving...' : props.savedLocallyAt ? 'Saved ✓' : 'Save Draft'}</span>
          </button>

          {canContinue ? (
            <button
              type="button"
              onClick={() => setActiveTab(nextTabMap[activeTab])}
              className="min-h-[44px] flex-1 rounded-full bg-[#C8A24A] px-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0B0B0C]"
            >
              Next: {tabs.find((tb) => tb.id === nextTabMap[activeTab])?.label} →
            </button>
          ) : (
            <button
              type="button"
              disabled={props.publishing || !allReady}
              onClick={props.onPublish}
              className="min-h-[44px] flex-1 rounded-full bg-[#C8A24A] px-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#0B0B0C] disabled:opacity-45 sm:text-[11px]"
            >
              {props.publishing
                ? 'Saving...'
                : props.editingPublished
                  ? 'Save Changes'
                  : props.isPaidTheme
                    ? `Proceed to Payment & Publish (${props.tierPriceLabel})`
                    : 'Publish Free →'}
            </button>
          )}
        </footer>
      </section>

      {/* Slide-Up Auto-Fill Details Modal (CR-72: 2 tabs — AI Card Scan + External AI / Paste JSON) */}
      {autoFillOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Auto-Fill Invitation Details"
          className="fixed inset-0 z-[80] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setAutoFillOpen(false)}
        >
          <div
            className="flex max-h-[85dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border sm:rounded-3xl"
            style={{ borderColor: 'var(--accent-gold)', backgroundColor: 'var(--bg-elevated)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="sticky top-0 z-10 flex shrink-0 items-center justify-between border-b px-5 py-3.5"
              style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--bg-elevated)' }}
            >
              <span className="font-serif text-lg font-medium" style={{ color: 'var(--portal-accent-strong)' }}>
                Auto-Fill Details
              </span>
              <button
                type="button"
                onClick={() => setAutoFillOpen(false)}
                aria-label="Close"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border"
                style={{ borderColor: 'var(--portal-border)' }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4 pb-8">
              <CardReaderBox
                aiScannerEnabled={props.aiFlags.aiCardScannerEnabled}
                inviteSlug={props.inviteSlug}
                getIdToken={async () => (props.user ? props.user.getIdToken() : null)}
                onSignInPrompt={props.onSignInPrompt}
                onApply={(data) => {
                  props.onApplyParsedCard(data);
                  setAutoFillOpen(false);
                }}
              />
              {props.aiFlags.aiEnabled && (
                <PasteToFillDrawer
                  onApply={(data) => {
                    props.onApplyExtractedInvite(data);
                    setAutoFillOpen(false);
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Suppress unused import warning safely */}
      <span className="sr-only">{getDictionary(props.language).craftedWith}</span>
    </div>
  );
}
