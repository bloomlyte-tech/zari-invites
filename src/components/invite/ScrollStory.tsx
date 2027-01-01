'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useReducedMotion } from 'motion/react';
import confetti from 'canvas-confetti';
import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { Invitation, SubEvent } from '@/types/invitation';
import type { ThemeConfig } from '@/lib/themes/registry';
import type { PlanCapabilities } from '@/lib/config/planFeatures';
import { getDictionary, getDirection, getLocaleMeta, type LocaleCode } from '@/lib/i18n';
import { resolveVerseDisplay } from '@/lib/verses/registry';
import { useLocalizedInvite } from '@/lib/useLocalizedInvite';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { LivingAtmosphere } from './experience/LivingAtmosphere';
import { ThumbGatefoldCard } from './experience/ThumbGatefoldCard';
import { DepthParallaxHero } from './experience/DepthParallaxHero';
import { GuestPocketDock } from './experience/GuestPocketDock';
import { ComposableLayers } from './experience/ComposableLayers';
import { FestiveCrackersCanvas } from './experience/FestiveCrackersCanvas';
import { getRevealShowcaseConfig } from '@/lib/themes/revealShowcase';
import { getMiniGameConfig } from '@/lib/themes/miniGames';
import { DateRevealModule } from './reveals/DateRevealModule';
import { EventsShowcaseModule } from './events/EventsShowcaseModule';
import { MiniGameModule } from './games/MiniGameModule';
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
  crackersTrigger?: number;
}

function getTargetTimestamp(ev: SubEvent, timeZone: string): number {
  const [y, m, d] = ev.dateIso.split('-').map(Number);
  const [hh, mm] = ev.startTime.split(':').map(Number);
  if (!y || !m || !d) return Date.now();
  const approxUtc = Date.UTC(y, m - 1, d, hh || 0, mm || 0, 0);
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const parts = Object.fromEntries(
      formatter.formatToParts(new Date(approxUtc)).map((p) => [p.type, p.value])
    );
    const tzAsUtc = Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour === '24' ? '0' : parts.hour),
      Number(parts.minute),
      Number(parts.second)
    );
    return approxUtc - (tzAsUtc - approxUtc);
  } catch {
    return approxUtc;
  }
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
  const startMs = getTargetTimestamp(ev, invitation.timezone);
  const endMs = startMs + 2 * 60 * 60 * 1000;
  const toIcs = (ms: number) =>
    new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const escape = (s: string) => s.replace(/[\n,;]/g, ' ');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Zari//Bloomlite Technologies//EN',
    'BEGIN:VEVENT',
    `UID:${invitation.slug}-${ev.id}@zari.bloomlite.com`,
    `DTSTAMP:${toIcs(Date.now())}`,
    `DTSTART:${toIcs(startMs)}`,
    `DTEND:${toIcs(endMs)}`,
    `SUMMARY:${escape(`${invitation.hostNames} — ${ev.title}`)}`,
    `LOCATION:${escape(`${ev.venueName}, ${ev.address}`)}`,
    `DESCRIPTION:${escape(invitation.headline)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${invitation.slug}-${ev.id}.ics`;
  a.click();
  URL.revokeObjectURL(url);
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
  crackersTrigger = 0,
}: ScrollStoryProps) {
  const { palette } = theme;
  const dict = getDictionary(locale);
  const dir = getDirection(locale);
  const isRtl = dir === 'rtl';
  const localeMeta = getLocaleMeta(locale);
  const prefersReduced = Boolean(useReducedMotion());

  const [activeTab, setActiveTab] = useState(0);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0, started: false });
  const [blessings, setBlessings] = useState<BlessingItem[]>(initialBlessings);
  const [localCrackers, setLocalCrackers] = useState(0);
  const supportsChapters =
    theme.experience.navigationMode === 'chapters' ||
    theme.requiredTier === 'royal' ||
    invitation.planTier === 'royal' ||
    invitation.planTier === 'concierge';
  const [activeChapter, setActiveChapter] = useState<ChapterId>(
    theme.experience.navigationMode === 'chapters' ? 'cover' : 'all'
  );

  // RSVP form state
  const [guestName, setGuestName] = useState('');
  const [attending, setAttending] = useState(true);
  const [guestCount, setGuestCount] = useState(2);
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [blessingMessage, setBlessingMessage] = useState('');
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
      if (!targetMs) {
        setCountdown({ days: 0, hours: 0, mins: 0, secs: 0, started: true });
        return;
      }
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        setCountdown({ days: 0, hours: 0, mins: 0, secs: 0, started: true });
        return;
      }
      const totalSec = Math.floor(diff / 1000);
      setCountdown({
        days: Math.floor(totalSec / 86400),
        hours: Math.floor((totalSec % 86400) / 3600),
        mins: Math.floor((totalSec % 3600) / 60),
        secs: totalSec % 60,
        started: false,
      });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [targetMs]);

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
            particleCount: 42,
            spread: 60,
            origin: { y: 0.72 },
            colors: theme.confettiColors,
            disableForReducedMotion: true,
          });
        } catch {
          // Ignore confetti errors
        }
        setGuestName('');
        setDietaryNotes('');
        setBlessingMessage('');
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
    onDownloadIcs: (ev) => downloadIcs(invitation, ev),
    formatDate: (dateIso) => formatEventDate(dateIso, locale),
    blessings,
    isDemo,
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
        className="relative mx-auto min-h-[100dvh] w-full max-w-[430px] overflow-x-clip pb-28 shadow-2xl"
        style={{
          backgroundColor: palette.surface,
          color: palette.ink,
          fontFamily: `${localeMeta.fontVar}, var(--font-cormorant), Georgia, serif`,
        }}
      >
        {/* Subtle cotton-paper archival texture */}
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

        {/* Top utility controls — strictly LTR chrome so button positions never flip in Urdu (BUG-06) */}
        <header dir="ltr" className="relative z-20 flex items-center justify-between gap-2 px-5 pt-5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onReplayOpening}
              aria-label={dict.replayOpening}
              className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center rounded-full border border-amber-300/20 bg-black/45 text-amber-200 backdrop-blur-md transition-colors hover:bg-black/60"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? dict.soundOn : dict.soundOff}
              className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center rounded-full border border-amber-300/20 bg-black/45 text-amber-200 backdrop-blur-md transition-colors hover:bg-black/60"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>

          {!isDemo && (
            <LanguageSwitcher
              value={locale}
              onChange={onLocaleChange}
              tone={palette.isDarkCard ? 'dark' : 'light'}
            />
          )}
        </header>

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
        <div dir={dir}>
          {/* Opt-in 2.5D Full-Bleed Depth Parallax Hero */}
          {theme.experience.heroMode === 'fullbleed-parallax' && (
            <DepthParallaxHero
              invitation={displayInvite}
              theme={theme}
              verse={verse}
              primaryDateLabel={primaryEvent ? formatEventDate(primaryEvent.dateIso, locale) : undefined}
              isRtl={isRtl}
              prefersReduced={prefersReduced}
            />
          )}

          {/* Dispatched Inner Layout Archetype (6 distinct editorial architectures) */}
          {theme.innerLayout === 'arch-sanctuary' && <ArchSanctuaryLayout {...layoutProps} />}
          {theme.innerLayout === 'silk-folio' && <SilkFolioLayout {...layoutProps} />}
          {theme.innerLayout === 'courtyard-mosaic' && <CourtyardMosaicLayout {...layoutProps} />}
          {theme.innerLayout === 'order-of-service' && <OrderOfServiceLayout {...layoutProps} />}
          {theme.innerLayout === 'editorial-gazette' && <EditorialGazetteLayout {...layoutProps} />}
          {theme.innerLayout === 'celestial-nocturne' && <CelestialNocturneLayout {...layoutProps} />}

          {/* Opt-in CR-35 Reusable Mini-Game Module (6 new templates only) */}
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

          {/* Opt-in CR-34 Tactile Date Reveal (6 Royal + 4 Classic templates only) */}
          {showcaseConfig && primaryEvent && (
            <DateRevealModule
              kind={showcaseConfig.dateReveal}
              dateIso={primaryEvent.dateIso}
              formattedDate={formatEventDate(primaryEvent.dateIso, locale)}
              startTime={primaryEvent.startTime}
              palette={palette}
              dict={dict}
              prefersReduced={prefersReduced}
              onAddToCalendar={() => downloadIcs(invitation, primaryEvent)}
            />
          )}

          {/* Opt-in CR-34 Events Showcase, Spotlight Finale & Mini Route Card */}
          {showcaseConfig && (
            <EventsShowcaseModule
              config={showcaseConfig}
              subEvents={displayInvite.subEvents}
              palette={palette}
              dict={dict}
              prefersReduced={prefersReduced}
              formatDate={(dateIso) => formatEventDate(dateIso, locale)}
              getDirectionsUrl={getDirectionsUrl}
              onDownloadIcs={(ev) => downloadIcs(invitation, ev)}
            />
          )}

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

        {/* Compact Chapter Dock for flagship Royal/Concierge cards (CR-26) */}
        {supportsChapters && (
          <nav
            dir="ltr"
            aria-label="Invitation chapters"
            className="sticky top-2 z-30 mx-4 mt-2 flex items-center justify-between gap-1 overflow-x-auto rounded-full border border-[#C8A24A]/45 bg-[#0B0B0C]/85 p-1 text-[9px] font-medium uppercase tracking-[0.14em] text-[#FAF6F0]/75 backdrop-blur-md [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {(
              [
                { id: 'cover', label: dict.chapterCover },
                { id: 'events', label: dict.chapterEvents },
                { id: 'extras', label: dict.chapterExtras },
                { id: 'rsvp', label: dict.chapterRsvp },
                { id: 'all', label: dict.scrollAll },
              ] as Array<{ id: ChapterId; label: string }>
            ).map((ch) => {
              const active = activeChapter === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    setActiveChapter(ch.id);
                    if (ch.id !== 'all') {
                      window.setTimeout(() => {
                        const target = document.getElementById(`chapter-${ch.id}`);
                        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }, 40);
                    }
                  }}
                  className={`min-h-[34px] shrink-0 touch-manipulation rounded-full px-3 transition-colors ${
                    active ? 'bg-[#C8A24A] font-semibold text-[#0B0B0C]' : 'hover:text-[#F2D88F]'
                  }`}
                >
                  {ch.label}
                </button>
              );
            })}
          </nav>
        )}

        {/* Opt-in Auto-Dimming Guest Pocket Dock (hidden on demo routes where unified bottom bar renders) */}
        {!isDemo && theme.experience.pocketDockStyle !== 'none' && (
          <GuestPocketDock
            styleVariant={theme.experience.pocketDockStyle}
            soundEnabled={soundEnabled}
            onToggleSound={onToggleSound}
            locale={locale}
            onLocaleChange={onLocaleChange}
            dict={dict}
          />
        )}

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
