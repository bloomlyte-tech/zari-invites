'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useReducedMotion } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowLeft, MessageCircle, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { ScratchDateCard } from './ScratchDateCard';
import { buildGoogleCalendarUrl, downloadIcsFile } from '@/lib/calendar';
import { classifyEventPhase, formatEventClock, getEventTimestampMs } from '@/lib/utils/eventDate';
import { TopJumpChip } from './TopJumpChip';
import type { Invitation, SubEvent, WishRecipient } from '@/types/invitation';
import type { ThemeConfig } from '@/lib/themes/registry';
import type { PlanCapabilities } from '@/lib/config/planFeatures';
import { getDictionary, getDirection, getLocaleMeta, type LocaleCode } from '@/lib/i18n';
import { resolveVerseDisplay } from '@/lib/verses/registry';
import { useLocalizedInvite } from '@/lib/useLocalizedInvite';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { LivingAtmosphere } from './experience/LivingAtmosphere';
import { ThumbGatefoldCard } from './experience/ThumbGatefoldCard';
import { DepthParallaxHero } from './experience/DepthParallaxHero';
import { ComposableLayers } from './experience/ComposableLayers';
import { FestiveCrackersCanvas } from './experience/FestiveCrackersCanvas';
import { PersonalizedGreetingBanner } from './GuestInteractions';
import { VoiceWelcomePlayer } from '@/components/invitation/VoiceWelcomePlayer';
import { getRevealShowcaseConfig } from '@/lib/themes/revealShowcase';
import { getMiniGameConfig } from '@/lib/themes/miniGames';
import { DateRevealModule } from './reveals/DateRevealModule';
import { EventsShowcaseModule } from './events/EventsShowcaseModule';
import { MiniGameModule } from './games/MiniGameModule';
import { PaperGrainOverlay } from '@/components/openings/PaperGrainOverlay';
import { ArchSanctuaryLayout } from './layouts/ArchSanctuaryLayout';
import { SilkFolioLayout } from './layouts/SilkFolioLayout';
import { CourtyardMosaicLayout } from './layouts/CourtyardMosaicLayout';
import { OrderOfServiceLayout } from './layouts/OrderOfServiceLayout';
import { EditorialGazetteLayout } from './layouts/EditorialGazetteLayout';
import { CelestialNocturneLayout } from './layouts/CelestialNocturneLayout';
import type { BlessingItem, ChapterId, InnerLayoutProps } from './layouts/types';

interface ScrollStoryProps {
  invitation: Invitation;
  theme: ThemeConfig;
  capabilities: PlanCapabilities;
  guestToName?: string;
  locale: LocaleCode;
  onLocaleChange: (next: LocaleCode) => void;
  onReplayOpening: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  initialBlessings?: BlessingItem[];
  isDemo?: boolean;
  isOpen?: boolean;
  crackersTrigger?: number;
  hideChrome?: boolean;
  hideDemoCta?: boolean;
}

function getTargetTimestamp(ev: SubEvent, timeZone: string): number {
  return getEventTimestampMs(ev.dateIso, ev.startTime, timeZone);
}

function formatEventDate(dateIso: string, locale: string): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  if (!y || !m || !d) return dateIso;
  const date = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  try {
    return new Intl.DateTimeFormat(locale === 'ur' ? 'ur-PK' : locale, {
      weekday: 'short',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(date);
  } catch {
    return dateIso;
  }
}

function downloadIcs(invitation: Invitation, ev: SubEvent) {
  downloadIcsFile(invitation, ev);
}

export function ScrollStory({
  invitation,
  theme,
  capabilities,
  guestToName,
  locale,
  onLocaleChange,
  onReplayOpening,
  soundEnabled,
  onToggleSound,
  initialBlessings = [],
  isDemo = false,
  isOpen = true,
  crackersTrigger = 0,
  hideChrome = false,
  hideDemoCta = false,
}: ScrollStoryProps) {
  const { palette } = theme;
  const dict = getDictionary(locale);
  const dir = getDirection(locale);
  const isRtl = dir === 'rtl';
  const localeMeta = getLocaleMeta(locale);
  const prefersReduced = Boolean(useReducedMotion());

  const [activeTab, setActiveTab] = useState(0);
  const [countdown, setCountdown] = useState<{
    days: number;
    hours: number;
    mins: number;
    secs: number;
    started: boolean;
    phase: 'future' | 'today' | 'past';
  }>({ days: 0, hours: 0, mins: 0, secs: 0, started: false, phase: 'future' });
  const [blessings, setBlessings] = useState<BlessingItem[]>(initialBlessings);
  const [localCrackers, setLocalCrackers] = useState(0);
  const [activeChapter] = useState<ChapterId>('all');

  // RSVP form state
  const [guestName, setGuestName] = useState('');
  const [attending, setAttending] = useState(true);
  const [guestCount, setGuestCount] = useState(2);
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [blessingMessage, setBlessingMessage] = useState('');
  const [wishRecipient, setWishRecipient] = useState<WishRecipient>('both');
  const [songRequest, setSongRequest] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const primaryEvent = invitation.subEvents[0];
  const targetMs = useMemo(
    () => (primaryEvent ? getTargetTimestamp(primaryEvent, invitation.timezone) : 0),
    [primaryEvent, invitation.timezone]
  );

  useEffect(() => {
    const tick = () => {
      if (!targetMs || !primaryEvent) {
        setCountdown({ days: 0, hours: 0, mins: 0, secs: 0, started: true, phase: 'today' });
        return;
      }
      const phase = classifyEventPhase(primaryEvent.dateIso, invitation.timezone);
      const diff = targetMs - Date.now();
      if (phase === 'past') {
        setCountdown({ days: 0, hours: 0, mins: 0, secs: 0, started: true, phase: 'past' });
        return;
      }
      if (diff <= 0) {
        setCountdown({ days: 0, hours: 0, mins: 0, secs: 0, started: true, phase: phase === 'today' ? 'today' : 'past' });
        return;
      }
      const totalSec = Math.floor(diff / 1000);
      setCountdown({
        days: Math.floor(totalSec / 86400),
        hours: Math.floor((totalSec % 86400) / 3600),
        mins: Math.floor((totalSec % 3600) / 60),
        secs: totalSec % 60,
        started: false,
        phase: 'future',
      });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [targetMs, primaryEvent, invitation.timezone]);

  const mapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const getDirectionsUrl = (ev: SubEvent) =>
    ev.mapUrl ??
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${ev.venueName}, ${ev.address}`)}`;
  const getEmbedSrc = (ev: SubEvent) => {
    if (!mapsApiKey) return null;
    if (ev.placeId) {
      return `https://www.google.com/maps/embed/v1/place?key=${mapsApiKey}&q=place_id:${encodeURIComponent(ev.placeId)}`;
    }
    return `https://www.google.com/maps/embed/v1/place?key=${mapsApiKey}&q=${encodeURIComponent(`${ev.venueName}, ${ev.address}`)}`;
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!guestName.trim()) return;
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: invitation.slug,
          guestName: guestName.trim(),
          attending,
          guestCount: attending ? guestCount : 0,
          dietaryNotes: attending ? dietaryNotes.trim() || undefined : undefined,
          blessingMessage: blessingMessage.trim() || undefined,
          wishRecipient: blessingMessage.trim() ? wishRecipient : undefined,
          songRequest:
            attending && capabilities.songRequest && songRequest.trim()
              ? songRequest.trim()
              : undefined,
          honeypot,
          demo: isDemo,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string; demo?: boolean };
      if (!res.ok || !json.ok) {
        setFeedback({ ok: false, msg: json.error ?? dict.rsvpError });
      } else {
        setFeedback({ ok: true, msg: json.demo ? dict.demoRsvpNote : dict.rsvpSuccess });
        if (invitation.interactiveExtras.festiveCrackersEnabled) {
          setLocalCrackers((n) => n + 1);
        }
        if (blessingMessage.trim()) {
          setBlessings((prev) => [
            { id: String(Date.now()), guestName: guestName.trim(), message: blessingMessage.trim() },
            ...prev,
          ]);
        }
        try {
          confetti({
            particleCount: 28,
            spread: 52,
            origin: { y: 0.72 },
            colors: theme.confettiColors,
            disableForReducedMotion: true,
            scalar: 0.85,
          });
        } catch {
          // Ignore confetti errors
        }
        setGuestName('');
        setDietaryNotes('');
        setBlessingMessage('');
        setWishRecipient('both');
        setSongRequest('');
      }
    } catch {
      setFeedback({ ok: false, msg: dict.rsvpError });
    } finally {
      setSubmitting(false);
    }
  }

  const verse = useMemo(
    () =>
      resolveVerseDisplay({
        verseId: invitation.verseId,
        customVerseText: invitation.customVerseText,
        customVerseTranslation: invitation.customVerseTranslation,
      }),
    [invitation.verseId, invitation.customVerseText, invitation.customVerseTranslation]
  );

  const { localized: displayInvite, translating } = useLocalizedInvite(invitation, locale);
  const showcaseConfig = useMemo(() => getRevealShowcaseConfig(theme.id), [theme.id]);
  const miniGameConfig = useMemo(() => getMiniGameConfig(theme.id), [theme.id]);
  const hasParallaxHero = theme.experience.heroMode === 'fullbleed-parallax';
  const hasExtras = Boolean(
    capabilities.oneTapBlessings ||
      (capabilities.dayNightSlider && displayInvite.interactiveExtras.dayNightSlider) ||
      (capabilities.scratchCard && displayInvite.interactiveExtras.scratchCardText) ||
      (capabilities.blessingsWall &&
        displayInvite.interactiveExtras.blessingsWallEnabled &&
        blessings.length > 0) ||
      (!displayInvite.photoOptionalMode && displayInvite.galleryUrls.length > 0)
  );

  const hasScratchCard = Boolean(displayInvite.enableScratchReveal && primaryEvent);
  const afterCountdownSlot =
    hasScratchCard || miniGameConfig || (showcaseConfig && primaryEvent) || showcaseConfig ? (
      <>
        {hasScratchCard && primaryEvent && (
          <ScratchDateCard
            formattedDate={formatEventDate(primaryEvent.dateIso, locale)}
            startTime={formatEventClock(primaryEvent.startTime)}
            palette={palette}
            titleLabel={dict.scratchDateTitle}
            hintLabel={dict.scratchDateHint}
            revealButtonLabel={dict.tapToRevealDate}
            prefersReduced={Boolean(prefersReduced)}
          />
        )}
        {miniGameConfig && (
          <MiniGameModule
            kind={miniGameConfig.kind}
            slug={invitation.slug}
            hostNames={displayInvite.hostNames}
            primaryEvent={primaryEvent}
            subEvents={displayInvite.subEvents}
            palette={palette}
            dict={dict}
            prefersReduced={prefersReduced}
            formatDate={(dateIso) => formatEventDate(dateIso, locale)}
            getDirectionsUrl={getDirectionsUrl}
            storyHighlight={displayInvite.storyMilestones?.[0]?.note}
            secretHint={displayInvite.interactiveExtras.scratchCardText}
            trivia={{
              question: displayInvite.interactiveExtras.triviaQuestion,
              options: displayInvite.interactiveExtras.triviaOptions,
              correctIndex: displayInvite.interactiveExtras.triviaCorrectIndex,
            }}
            customMonogram={displayInvite.customMonogram}
          />
        )}
        {showcaseConfig && primaryEvent && (
          <DateRevealModule
            kind={showcaseConfig.dateReveal}
            dateIso={primaryEvent.dateIso}
            formattedDate={formatEventDate(primaryEvent.dateIso, locale)}
            startTime={formatEventClock(primaryEvent.startTime)}
            palette={palette}
            dict={dict}
            prefersReduced={prefersReduced}
            onAddToCalendar={() =>
              window.open(buildGoogleCalendarUrl(invitation, primaryEvent), '_blank', 'noopener,noreferrer')
            }
          />
        )}
        {showcaseConfig && (
          <EventsShowcaseModule
            config={showcaseConfig}
            subEvents={displayInvite.subEvents}
            palette={palette}
            dict={dict}
            prefersReduced={prefersReduced}
            formatDate={(dateIso) => formatEventDate(dateIso, locale)}
            getDirectionsUrl={getDirectionsUrl}
            getGoogleCalendarUrl={(ev) => buildGoogleCalendarUrl(invitation, ev)}
            onDownloadIcs={(ev) => downloadIcs(invitation, ev)}
          />
        )}
      </>
    ) : undefined;

  const layoutProps: InnerLayoutProps = {
    invitation: displayInvite,
    theme,
    capabilities,
    guestToName,
    verse,
    locale,
    isRtl,
    dict,
    prefersReduced,
    countdown,
    activeTab,
    onSelectTab: setActiveTab,
    getDirectionsUrl,
    getEmbedSrc,
    getGoogleCalendarUrl: (ev) => buildGoogleCalendarUrl(invitation, ev),
    onDownloadIcs: (ev) => downloadIcs(invitation, ev),
    skipInlineEvents: Boolean(showcaseConfig),
    hasParallaxHero,
    afterCountdownSlot,
    formatDate: (dateIso) => formatEventDate(dateIso, locale),
    blessings,
    isDemo,
    isOpen,
    activeChapter,
    rsvp: {
      guestName,
      setGuestName,
      attending,
      setAttending,
      guestCount,
      setGuestCount,
      dietaryNotes,
      setDietaryNotes,
      blessingMessage,
      setBlessingMessage,
      wishRecipient,
      setWishRecipient,
      songRequest,
      setSongRequest,
      honeypot,
      setHoneypot,
      submitting,
      feedback,
      onSubmit,
    },
  };

  return (
    <div
      dir="ltr"
      lang={locale}
      className="min-h-[100dvh] w-full transition-colors"
      style={{ backgroundColor: palette.backdrop }}
    >
      <article
        className="relative mx-auto min-h-[100dvh] w-full max-w-[430px] overflow-x-clip pb-32 shadow-2xl"
        style={{
          backgroundColor: palette.surface,
          color: palette.ink,
          fontFamily: `${localeMeta.fontVar}, var(--font-cormorant), Georgia, serif`,
        }}
      >
        {/* Subtle cotton-paper archival texture (CR-54 inline SVG grain) */}
        <PaperGrainOverlay
          surface={palette.isDarkCard ? 'dark' : 'light'}
          opacity={0.03}
        />
        {theme.artAssets.paperTexture && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 opacity-[0.14]"
            style={{
              backgroundImage: `url(${theme.artAssets.paperTexture})`,
              backgroundSize: '430px auto',
              backgroundRepeat: 'repeat-y',
              mixBlendMode: palette.isDarkCard ? 'soft-light' : 'multiply',
            }}
          />
        )}

        {/* SINGLE Unified Inner Navigation Bar — hidden when embedded inside Live Edit preview */}
        {!hideChrome && (
        <header
          dir="ltr"
          className="sticky top-0 z-30 grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 px-3 py-2.5 backdrop-blur-sm"
        >
          <div className="flex items-center gap-1 justify-self-start">
            <Link
              href={isDemo ? '/themes' : '/'}
              aria-label="Back"
              className="inline-flex h-8 w-8 touch-manipulation items-center justify-center rounded-full border border-amber-300/25 bg-black/50 text-amber-100 backdrop-blur-md transition-colors hover:bg-black/70 sm:h-9 sm:w-9"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={onReplayOpening}
              aria-label={dict.replayOpening}
              className="inline-flex h-8 w-8 touch-manipulation items-center justify-center rounded-full border border-amber-300/25 bg-black/50 text-amber-100 backdrop-blur-md transition-colors hover:bg-black/70 sm:h-9 sm:w-9"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              tabIndex={isOpen ? 0 : -1}
              aria-hidden={!isOpen}
              aria-label={soundEnabled ? dict.soundOn : dict.soundOff}
              className={`inline-flex h-8 w-8 touch-manipulation items-center justify-center rounded-full border border-amber-300/25 bg-black/50 text-amber-100 backdrop-blur-md transition-opacity hover:bg-black/70 sm:h-9 sm:w-9 ${
                isOpen ? 'opacity-100' : 'invisible pointer-events-none opacity-0'
              }`}
            >
              {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>
          </div>

          <div className="justify-self-center">
            <TopJumpChip
              jumpLabel={dict.jumpTo || 'Jump to'}
              sections={[
                { id: 'cover' as const, label: dict.chapterCover },
                { id: 'events' as const, label: dict.chapterEvents },
                ...(hasExtras ? [{ id: 'extras' as const, label: dict.chapterExtras }] : []),
                { id: 'rsvp' as const, label: dict.chapterRsvp },
              ]}
            />
          </div>

          <div className="justify-self-end">
            <LanguageSwitcher
              value={locale}
              onChange={onLocaleChange}
              tone={palette.isDarkCard ? 'dark' : 'light'}
            />
          </div>
        </header>
        )}

        {/* Opt-in Composable Asset Library Layers (CR-15 / US-11) */}
        <ComposableLayers layers={theme.experience.layers} />

        {/* Opt-in Feather-Light Canvas Atmosphere */}
        {theme.experience.atmosphere !== 'none' && (
          <LivingAtmosphere
            atmosphere={theme.experience.atmosphere}
            prefersReduced={prefersReduced}
          />
        )}

        {/* Subtle non-blocking shimmer indicator while auto-translating */}
        {translating && (
          <div
            aria-live="polite"
            className="mx-5 mt-3 h-1 overflow-hidden rounded-full"
            style={{ backgroundColor: palette.accentSoft }}
          >
            <div className="h-full w-1/2 animate-pulse rounded-full" style={{ backgroundColor: palette.accent }} />
          </div>
        )}

        {/* Translated invitation content flows RTL for Urdu while chrome remains LTR */}
        <div id="chapter-cover" className="scroll-mt-20" dir={dir}>
          {/* Opt-in 2.5D Full-Bleed Depth Parallax Hero */}
          {hasParallaxHero && (
            <DepthParallaxHero
              invitation={displayInvite}
              theme={theme}
              verse={verse}
              primaryDateLabel={primaryEvent ? formatEventDate(primaryEvent.dateIso, locale) : undefined}
              isRtl={isRtl}
              prefersReduced={prefersReduced}
              isDemo={isDemo}
              personalizedSlot={
                capabilities.personalizedGreeting && guestToName ? (
                  <PersonalizedGreetingBanner guestName={guestToName} locale={locale} palette={palette} />
                ) : null
              }
              voiceSlot={
                capabilities.voiceWelcome && (displayInvite.voiceNoteUrl || displayInvite.voiceWelcomeUrl) ? (
                  <VoiceWelcomePlayer
                    url={displayInvite.voiceNoteUrl || displayInvite.voiceWelcomeUrl}
                    palette={palette}
                    dict={dict}
                  />
                ) : null
              }
            />
          )}

          {/* Dispatched Inner Layout Archetype — Hero + Countdown ALWAYS first, then afterCountdownSlot */}
          {theme.innerLayout === 'arch-sanctuary' && <ArchSanctuaryLayout {...layoutProps} />}
          {theme.innerLayout === 'silk-folio' && <SilkFolioLayout {...layoutProps} />}
          {theme.innerLayout === 'courtyard-mosaic' && <CourtyardMosaicLayout {...layoutProps} />}
          {theme.innerLayout === 'order-of-service' && <OrderOfServiceLayout {...layoutProps} />}
          {theme.innerLayout === 'editorial-gazette' && <EditorialGazetteLayout {...layoutProps} />}
          {theme.innerLayout === 'celestial-nocturne' && <CelestialNocturneLayout {...layoutProps} />}

          {/* Opt-in 3D Keepsake Gatefold Card (placed cleanly after main layout to avoid duplicate hero names) */}
          {theme.experience.innerGatefold && (
            <ThumbGatefoldCard
              hostNames={displayInvite.hostNames}
              headline={displayInvite.headline}
              greetingLine={displayInvite.greetingLine}
              primaryDateLabel={primaryEvent ? formatEventDate(primaryEvent.dateIso, locale) : undefined}
              theme={theme}
              isRtl={isRtl}
              prefersReduced={prefersReduced}
            />
          )}
        </div>

        {/* Opt-in Festive Phuljhadi / Crackers Burst (CR-26) */}
        <FestiveCrackersCanvas
          triggerKey={crackersTrigger + localCrackers}
          enabled={Boolean(invitation.interactiveExtras.festiveCrackersEnabled)}
        />

        {/* CR-66: Optional Join WhatsApp Guest Group Tile */}
        {displayInvite.whatsappGroupUrl &&
          /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9_-]+(\?.*)?$/.test(
            displayInvite.whatsappGroupUrl
          ) && (
            <section className="relative z-10 mx-6 mb-4 mt-6">
              <a
                href={displayInvite.whatsappGroupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[58px] touch-manipulation items-center justify-between gap-3 rounded-2xl border px-5 py-3.5 transition-opacity hover:opacity-90"
                style={{
                  borderColor: palette.accent,
                  backgroundColor: palette.surfaceAlt,
                  color: palette.ink,
                }}
              >
                <div className="flex min-w-0 items-center gap-3 text-start">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                    style={{ backgroundColor: '#25D366', color: '#0B0B0C' }}
                  >
                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-serif text-base font-medium leading-tight">
                      {dict.joinGuestGroup}
                    </p>
                    <p className="truncate font-sans text-[11px]" style={{ color: palette.inkMuted }}>
                      {dict.joinGuestGroupDesc}
                    </p>
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className="shrink-0 font-sans text-sm font-semibold"
                  style={{ color: palette.accent }}
                >
                  →
                </span>
              </a>
            </section>
          )}

        {/* Closing Demo Conversion Card (CR-37A / BUG-22 #2 target for IntersectionObserver) */}
        {isDemo && !hideDemoCta && (
          <section
            dir="ltr"
            data-inline-demo-cta="true"
            className="relative z-10 mx-6 mb-4 mt-10 rounded-2xl border p-7 text-center"
            style={{ borderColor: palette.accentSoft, backgroundColor: palette.surfaceAlt }}
          >
            <Sparkles className="mx-auto h-5 w-5" style={{ color: palette.accent }} aria-hidden="true" />
            <h3 className="mt-2 font-serif text-xl font-medium" style={{ color: palette.ink }}>
              Ready to customize this heirloom?
            </h3>
            <p className="mt-1 font-sans text-xs" style={{ color: palette.inkMuted }}>
              Personalize names, dates, venues, and languages in minutes.
            </p>
            <Link
              href={`/create?template=${theme.id}&theme=${theme.id}`}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-6 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] transition-opacity hover:opacity-90"
              style={{ backgroundColor: palette.accent, color: '#0B0B0C' }}
            >
              <span>Use This Design →</span>
            </Link>
          </section>
        )}

        {/* Bottom GuestPocketDock permanently removed (BUG-21 #4 — single unified top nav bar) */}

        {/* Free-Tier Watermark Ribbon */}
        {(isDemo ? capabilities.watermarkEnabled : invitation.watermarkEnabled) && (
          <footer
            dir="ltr"
            className="relative z-10 flex items-center justify-center border-t px-5 py-7"
            style={{ borderColor: palette.accentSoft }}
          >
            <Link
              href="/"
              className="inline-flex min-h-[44px] touch-manipulation items-center gap-2.5 rounded-full border px-4 py-1.5 transition-opacity hover:opacity-100"
              style={{ borderColor: palette.accentSoft, color: palette.inkMuted }}
            >
              <Image
                src="/brand/zari-crest.svg"
                alt="Zari"
                width={22}
                height={22}
                unoptimized
                className="h-5 w-5"
              />
              <span className="font-sans text-[10px] font-medium uppercase tracking-[0.18em]">
                {dict.craftedWith}
              </span>
            </Link>
          </footer>
        )}
      </article>
    </div>
  );
}
