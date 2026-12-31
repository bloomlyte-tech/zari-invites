'use client';

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  CalendarPlus,
  MapPin,
  Navigation,
  RotateCcw,
  Volume2,
  VolumeX,
  Heart,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import type { Invitation, SubEvent } from '@/types/invitation';
import type { ThemeConfig } from '@/lib/themes/registry';
import type { PlanCapabilities } from '@/lib/config/planFeatures';
import { getDictionary, getDirection, getLocaleMeta, type LocaleCode } from '@/lib/i18n';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { SacredHeaderMark } from './SacredHeaderMark';
import { MonogramCrest } from './MonogramCrest';
import { DayNightSlider } from './DayNightSlider';
import { ScratchRevealCard } from './ScratchRevealCard';
import {
  PersonalizedGreetingBanner,
  OneTapBlessings,
  DressCodeSwatches,
  StoryTimeline,
  TravelConciergeCard,
  VoiceWelcomePill,
} from './GuestInteractions';

interface BlessingItem {
  id: string;
  guestName: string;
  message: string;
}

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
}

function getTargetTimestamp(ev: SubEvent, timeZone: string): number {
  const [y, m, d] = ev.dateIso.split('-').map(Number);
  const [hh, mm] = ev.startTime.split(':').map(Number);
  if (!y || !m || !d) return Date.now();
  // Convert event wall-clock time in its IANA timezone to UTC ms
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
    const offset = tzAsUtc - approxUtc;
    return approxUtc - offset;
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
}: ScrollStoryProps) {
  const { palette } = theme;
  const dict = getDictionary(locale);
  const dir = getDirection(locale);
  const isRtl = dir === 'rtl';
  const localeMeta = getLocaleMeta(locale);

  const [activeTab, setActiveTab] = useState(0);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0, started: false });
  const [blessings, setBlessings] = useState<BlessingItem[]>(initialBlessings);
  const prefersReduced = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const archY = useTransform(scrollYProgress, [0, 1], [0, prefersReduced ? 0 : 28]);
  const archScale = useTransform(scrollYProgress, [0, 1], [1, prefersReduced ? 1 : 1.05]);

  // RSVP form state
  const [guestName, setGuestName] = useState('');
  const [attending, setAttending] = useState(true);
  const [guestCount, setGuestCount] = useState(2);
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [blessingMessage, setBlessingMessage] = useState('');
  const [songRequest, setSongRequest] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [rsvpFeedback, setRsvpFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const primaryEvent = invitation.subEvents[0];
  const currentEvent = invitation.subEvents[activeTab] ?? primaryEvent;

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
  const mapQuery = encodeURIComponent(`${currentEvent.venueName}, ${currentEvent.address}`);
  const directionsUrl =
    currentEvent.mapUrl ?? `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
  const embedSrc = mapsApiKey
    ? currentEvent.placeId
      ? `https://www.google.com/maps/embed/v1/place?key=${mapsApiKey}&q=place_id:${encodeURIComponent(currentEvent.placeId)}`
      : `https://www.google.com/maps/embed/v1/place?key=${mapsApiKey}&q=${mapQuery}`
    : null;

  async function handleRsvpSubmit(e: FormEvent) {
    e.preventDefault();
    if (!guestName.trim()) return;
    setSubmitting(true);
    setRsvpFeedback(null);

    const payload = {
      slug: invitation.slug,
      guestName: guestName.trim(),
      attending,
      guestCount,
      dietaryNotes: dietaryNotes.trim() || undefined,
      blessingMessage: blessingMessage.trim() || undefined,
      songRequest: capabilities.songRequest && songRequest.trim() ? songRequest.trim() : undefined,
      honeypot,
      demo: isDemo,
    };

    try {
      const res = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string; demo?: boolean };
      if (!res.ok || !json.ok) {
        setRsvpFeedback({ ok: false, msg: json.error ?? dict.rsvpError });
      } else {
        setRsvpFeedback({
          ok: true,
          msg: json.demo ? dict.demoRsvpNote : dict.rsvpSuccess,
        });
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
      setRsvpFeedback({ ok: false, msg: dict.rsvpError });
    } finally {
      setSubmitting(false);
    }
  }

  const showGallery = !invitation.photoOptionalMode && invitation.galleryUrls.length > 0;
  const headingLineHeight = isRtl ? 'leading-[2.0]' : 'leading-tight';

  return (
    <div
      dir={dir}
      lang={locale}
      className="min-h-[100dvh] w-full transition-colors"
      style={{ backgroundColor: palette.backdrop }}
    >
      {/* Centered mobile-first stationery canvas */}
      <article
        className="relative mx-auto min-h-[100dvh] w-full max-w-[430px] overflow-x-clip shadow-2xl"
        style={{
          backgroundColor: palette.surface,
          color: palette.ink,
          fontFamily: `${localeMeta.fontVar}, var(--font-cormorant), Georgia, serif`,
        }}
      >
        {/* Bespoke cotton paper texture overlay (CR-05) with theme-aware blend mode */}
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

        {/* Ornamental inner hairline border */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 z-10 rounded-sm border"
          style={{ borderColor: palette.accentSoft }}
        />

        {/* Top utility controls */}
        <header className="relative z-20 flex items-center justify-between gap-2 px-5 pt-5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onReplayOpening}
              aria-label={dict.replayOpening}
              className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center rounded-full border transition-colors"
              style={{ borderColor: palette.accentSoft, color: palette.accent }}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? dict.soundOn : dict.soundOff}
              className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center rounded-full border transition-colors"
              style={{ borderColor: palette.accentSoft, color: palette.accent }}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>

          <LanguageSwitcher
            value={locale}
            onChange={onLocaleChange}
            tone={palette.isDarkCard ? 'dark' : 'light'}
          />
        </header>

        {/* 1. Hero Card with subtle scroll-linked parallax arch frame */}
        <section
          ref={heroRef}
          className="relative z-10 flex flex-col items-center gap-5 overflow-hidden px-7 pb-10 pt-8 text-center"
        >
          <motion.div
            aria-hidden="true"
            style={{ y: archY, scale: archScale, borderColor: palette.accentSoft }}
            className="pointer-events-none absolute inset-x-7 top-4 bottom-6 rounded-t-full border opacity-65"
          />
          <SacredHeaderMark header={invitation.sacredHeader} color={palette.accent} />

          {capabilities.personalizedGreeting && guestToName && (
            <PersonalizedGreetingBanner
              guestName={guestToName}
              locale={locale}
              palette={palette}
            />
          )}

          {capabilities.voiceWelcome && invitation.voiceWelcomeUrl && (
            <VoiceWelcomePill url={invitation.voiceWelcomeUrl} palette={palette} />
          )}

          <p
            className="font-sans text-[11px] font-medium uppercase tracking-[0.22em]"
            style={{ color: palette.accent }}
          >
            {invitation.eventCategory}
          </p>

          {/* Portrait OR ornate photo-optional monogram crest */}
          {!invitation.photoOptionalMode && invitation.heroImageUrl ? (
            <div
              className="relative h-56 w-48 overflow-hidden rounded-t-full border-2 shadow-md"
              style={{ borderColor: palette.accent }}
            >
              <Image
                src={invitation.heroImageUrl}
                alt={invitation.hostNames}
                fill
                sizes="192px"
                className="object-cover"
              />
            </div>
          ) : (
            <MonogramCrest
              hostNames={invitation.hostNames}
              accent={palette.accent}
              surface={palette.surface}
              size={148}
              isRtl={isRtl}
            />
          )}

          <h1
            className={`text-4xl font-medium tracking-wide ${headingLineHeight}`}
            style={{ color: palette.ink }}
          >
            {invitation.hostNames}
          </h1>

          <p
            className={`max-w-[300px] text-base ${isRtl ? 'leading-[2.1]' : 'leading-relaxed'}`}
            style={{ color: palette.inkMuted }}
          >
            {invitation.headline}
          </p>

          {invitation.greetingLine && (
            <div className="flex w-full items-center justify-center gap-3 pt-1">
              <span className="h-px flex-1" style={{ backgroundColor: palette.accentSoft }} />
              <span
                className="font-sans text-[10px] uppercase tracking-[0.18em]"
                style={{ color: palette.accent }}
              >
                {invitation.greetingLine}
              </span>
              <span className="h-px flex-1" style={{ backgroundColor: palette.accentSoft }} />
            </div>
          )}
        </section>

        {/* 2. IANA Timezone-Aware Live Countdown */}
        <section
          className="relative z-10 mx-5 mb-8 rounded-2xl border px-4 py-6 text-center"
          style={{
            backgroundColor: palette.surfaceAlt,
            borderColor: palette.accentSoft,
          }}
        >
          {countdown.started ? (
            <p className="font-serif text-xl" style={{ color: palette.accent }}>
              {dict.celebrationBegins}
            </p>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: dict.days, val: countdown.days },
                { label: dict.hours, val: countdown.hours },
                { label: dict.mins, val: countdown.mins },
                { label: dict.secs, val: countdown.secs },
              ].map((item) => (
                <div key={item.label} className="flex flex-col items-center gap-1">
                  <span
                    className="font-serif text-3xl font-medium tabular-nums"
                    style={{ color: palette.accent }}
                  >
                    {String(item.val).padStart(2, '0')}
                  </span>
                  <span
                    className="font-sans text-[10px] uppercase tracking-[0.14em]"
                    style={{ color: palette.inkMuted }}
                  >
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          )}
          <p
            className="mt-3 font-sans text-[10px] tracking-[0.12em] opacity-75"
            style={{ color: palette.inkMuted }}
          >
            {dict.timezoneNote} · {invitation.timezone}
          </p>
        </section>

        {/* 3. Multi-Function Tabs + Maps + .ics */}
        <motion.section
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 px-5 pb-10"
        >
          <h2
            className="mb-4 text-center font-sans text-[11px] font-medium uppercase tracking-[0.24em]"
            style={{ color: palette.accent }}
          >
            {dict.events}
          </h2>

          {invitation.subEvents.length > 1 && (
            <div
              role="tablist"
              className="mb-5 flex gap-2 overflow-x-auto pb-1"
            >
              {invitation.subEvents.map((ev, idx) => {
                const active = idx === activeTab;
                return (
                  <button
                    key={ev.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(idx)}
                    className="min-h-[44px] shrink-0 touch-manipulation rounded-full border px-4 font-sans text-[11px] font-medium uppercase tracking-[0.12em] transition-colors"
                    style={{
                      backgroundColor: active ? palette.accent : 'transparent',
                      borderColor: active ? palette.accent : palette.accentSoft,
                      color: active ? (palette.isDarkCard ? '#0B0B0C' : '#FAF6F0') : palette.ink,
                    }}
                  >
                    {ev.title}
                  </button>
                );
              })}
            </div>
          )}

          <motion.div
            key={currentEvent.id}
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="flex flex-col gap-4 rounded-2xl border p-5"
            style={{
              backgroundColor: palette.surfaceAlt,
              borderColor: palette.accentSoft,
            }}
          >
            <div className="text-center">
              <h3 className={`font-serif text-2xl font-medium ${headingLineHeight}`}>
                {currentEvent.title}
              </h3>
              <p className="mt-1 font-sans text-xs tracking-[0.12em]" style={{ color: palette.accent }}>
                {formatEventDate(currentEvent.dateIso, locale)} · {currentEvent.startTime}
                {currentEvent.endTime ? ` – ${currentEvent.endTime}` : ''}
              </p>
            </div>

            <div className="flex items-start gap-3 border-t pt-4" style={{ borderColor: palette.accentSoft }}>
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: palette.accent }} aria-hidden="true" />
              <div className="text-start">
                <p className="text-base font-medium">{currentEvent.venueName}</p>
                <p className="font-sans text-xs leading-relaxed" style={{ color: palette.inkMuted }}>
                  {currentEvent.address}
                </p>
              </div>
            </div>

            {currentEvent.dressCode && (
              <div className="flex flex-col gap-1.5">
                <p
                  className="flex items-center gap-2 font-sans text-xs"
                  style={{ color: palette.inkMuted }}
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0" style={{ color: palette.accent }} aria-hidden="true" />
                  <span>
                    <strong className="uppercase tracking-[0.12em]">{dict.dressCode}:</strong>{' '}
                    {currentEvent.dressCode}
                  </span>
                </p>
                {capabilities.dressCodeSwatches && (
                  <DressCodeSwatches
                    colors={currentEvent.dressCodeColors}
                    accentSoft={palette.accentSoft}
                  />
                )}
              </div>
            )}

            {/* Free Google Maps Embed iframe (when API key is configured) */}
            {embedSrc ? (
              <div className="overflow-hidden rounded-xl border" style={{ borderColor: palette.accentSoft }}>
                <iframe
                  title={currentEvent.venueName}
                  src={embedSrc}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-44 w-full border-0"
                  allowFullScreen
                />
              </div>
            ) : (
              <div
                className="flex h-28 items-center justify-center rounded-xl border border-dashed px-4 text-center font-sans text-[11px]"
                style={{ borderColor: palette.accentSoft, color: palette.inkMuted }}
              >
                {dict.mapPreviewUnavailable}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] touch-manipulation items-center justify-center gap-1.5 rounded-full border px-3 font-sans text-[11px] font-medium uppercase tracking-[0.12em] transition-opacity hover:opacity-85"
                style={{
                  backgroundColor: palette.accent,
                  borderColor: palette.accent,
                  color: palette.isDarkCard ? '#0B0B0C' : '#FAF6F0',
                }}
              >
                <Navigation className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{dict.getDirections}</span>
              </a>
              <button
                type="button"
                onClick={() => downloadIcs(invitation, currentEvent)}
                className="inline-flex min-h-[44px] touch-manipulation items-center justify-center gap-1.5 rounded-full border px-3 font-sans text-[11px] font-medium uppercase tracking-[0.12em] transition-colors"
                style={{
                  borderColor: palette.accent,
                  color: palette.ink,
                }}
              >
                <CalendarPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{dict.addToCalendar}</span>
              </button>
            </div>
          </motion.div>
        </motion.section>

        {/* 3b. Elder-Friendly One-Tap Blessings (Classic+) */}
        {capabilities.oneTapBlessings && (
          <OneTapBlessings slug={invitation.slug} isDemo={isDemo} palette={palette} />
        )}

        {/* 3c. Our Story Timeline (Concierge) */}
        {capabilities.storyTimeline && (
          <StoryTimeline milestones={invitation.storyMilestones} palette={palette} />
        )}

        {/* 4. Optional Interactive Extras (Royal+) */}
        {((capabilities.dayNightSlider && invitation.interactiveExtras.dayNightSlider) ||
          (capabilities.scratchCard && invitation.interactiveExtras.scratchCardText)) && (
          <section className="relative z-10 flex flex-col gap-7 px-5 pb-10">
            {capabilities.dayNightSlider && invitation.interactiveExtras.dayNightSlider && (
              <div
                className="rounded-2xl border p-5"
                style={{ backgroundColor: palette.surfaceAlt, borderColor: palette.accentSoft }}
              >
                <DayNightSlider accent={palette.accent} ink={palette.ink} dict={dict} />
              </div>
            )}

            {capabilities.scratchCard && invitation.interactiveExtras.scratchCardText && (
              <div
                className="rounded-2xl border p-5"
                style={{ backgroundColor: palette.surfaceAlt, borderColor: palette.accentSoft }}
              >
                <ScratchRevealCard
                  revealText={invitation.interactiveExtras.scratchCardText}
                  accent={palette.accent}
                  surface={palette.surface}
                  ink={palette.ink}
                  dict={dict}
                />
              </div>
            )}
          </section>
        )}

        {/* 5. Photo Gallery (hidden cleanly in photo-optional mode) */}
        {showGallery && (
          <section className="relative z-10 px-5 pb-10">
            <h2
              className="mb-4 text-center font-sans text-[11px] font-medium uppercase tracking-[0.24em]"
              style={{ color: palette.accent }}
            >
              {dict.gallery}
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              {invitation.galleryUrls.map((url, idx) => (
                <div
                  key={url}
                  className="relative aspect-[4/5] overflow-hidden rounded-xl border"
                  style={{ borderColor: palette.accentSoft }}
                >
                  <Image
                    src={url}
                    alt={`${invitation.hostNames} moment ${idx + 1}`}
                    fill
                    sizes="(max-width: 430px) 46vw, 190px"
                    loading="lazy"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 6. Blessings Wall (Royal+) */}
        {capabilities.blessingsWall &&
          invitation.interactiveExtras.blessingsWallEnabled &&
          blessings.length > 0 && (
          <motion.section
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 px-5 pb-10"
          >
            <h2
              className="mb-4 flex items-center justify-center gap-2 text-center font-sans text-[11px] font-medium uppercase tracking-[0.24em]"
              style={{ color: palette.accent }}
            >
              <Heart className="h-3.5 w-3.5" aria-hidden="true" />
              {dict.blessingsWall}
            </h2>
            <div className="flex flex-col gap-3">
              {blessings.map((b) => (
                <blockquote
                  key={b.id}
                  className="rounded-xl border p-4 text-start"
                  style={{ backgroundColor: palette.surfaceAlt, borderColor: palette.accentSoft }}
                >
                  <p className={`text-sm ${isRtl ? 'leading-[2.0]' : 'leading-relaxed'}`}>
                    “{b.message}”
                  </p>
                  <footer
                    className="mt-2 font-sans text-[10px] uppercase tracking-[0.14em]"
                    style={{ color: palette.accent }}
                  >
                    — {b.guestName}
                  </footer>
                </blockquote>
              ))}
            </div>
          </motion.section>
        )}

        {/* 7. Envelope RSVP Card */}
        {invitation.interactiveExtras.rsvpEnabled && (
          <section className="relative z-10 px-5 pb-10">
            <div
              className="rounded-2xl border p-6 shadow-sm"
              style={{
                backgroundColor: palette.surfaceAlt,
                borderColor: palette.accent,
              }}
            >
              <div className="mb-5 text-center">
                <h2
                  className="font-sans text-xs font-semibold uppercase tracking-[0.24em]"
                  style={{ color: palette.accent }}
                >
                  {dict.rsvp}
                </h2>
                <p className="mt-1 font-sans text-xs" style={{ color: palette.inkMuted }}>
                  {dict.rsvpSubtitle}
                </p>
              </div>

              {rsvpFeedback?.ok ? (
                <div className="flex flex-col items-center gap-2 py-6 text-center">
                  <CheckCircle2 className="h-8 w-8" style={{ color: palette.accent }} aria-hidden="true" />
                  <p className="text-base font-medium">{rsvpFeedback.msg}</p>
                </div>
              ) : (
                <form onSubmit={handleRsvpSubmit} className="flex flex-col gap-4 font-sans text-xs">
                  {/* Hidden anti-spam honeypot */}
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    className="hidden"
                    aria-hidden="true"
                  />

                  <label className="flex flex-col gap-1.5 text-start">
                    <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: palette.inkMuted }}>
                      {dict.guestName} *
                    </span>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder={dict.guestNamePlaceholder}
                      className="min-h-[44px] rounded-lg border bg-transparent px-3 text-sm focus:outline-none"
                      style={{ borderColor: palette.accentSoft, color: palette.ink }}
                    />
                  </label>

                  <div className="flex flex-col gap-1.5 text-start">
                    <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: palette.inkMuted }}>
                      {dict.attending}
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setAttending(true)}
                        className="min-h-[44px] touch-manipulation rounded-lg border px-2 text-[11px] font-medium transition-colors"
                        style={{
                          backgroundColor: attending ? palette.accent : 'transparent',
                          borderColor: attending ? palette.accent : palette.accentSoft,
                          color: attending ? (palette.isDarkCard ? '#0B0B0C' : '#FAF6F0') : palette.ink,
                        }}
                      >
                        {dict.yesAttending}
                      </button>
                      <button
                        type="button"
                        onClick={() => setAttending(false)}
                        className="min-h-[44px] touch-manipulation rounded-lg border px-2 text-[11px] font-medium transition-colors"
                        style={{
                          backgroundColor: !attending ? palette.accent : 'transparent',
                          borderColor: !attending ? palette.accent : palette.accentSoft,
                          color: !attending ? (palette.isDarkCard ? '#0B0B0C' : '#FAF6F0') : palette.ink,
                        }}
                      >
                        {dict.notAttending}
                      </button>
                    </div>
                  </div>

                  {attending && (
                    <label className="flex flex-col gap-1.5 text-start">
                      <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: palette.inkMuted }}>
                        {dict.guestCount}
                      </span>
                      <select
                        value={guestCount}
                        onChange={(e) => setGuestCount(Number(e.target.value))}
                        className="min-h-[44px] rounded-lg border px-3 text-sm focus:outline-none"
                        style={{
                          borderColor: palette.accentSoft,
                          backgroundColor: palette.surface,
                          color: palette.ink,
                        }}
                      >
                        {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}

                  <label className="flex flex-col gap-1.5 text-start">
                    <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: palette.inkMuted }}>
                      {dict.dietaryNotes}
                    </span>
                    <input
                      type="text"
                      maxLength={240}
                      value={dietaryNotes}
                      onChange={(e) => setDietaryNotes(e.target.value)}
                      placeholder={dict.dietaryPlaceholder}
                      className="min-h-[44px] rounded-lg border bg-transparent px-3 text-sm focus:outline-none"
                      style={{ borderColor: palette.accentSoft, color: palette.ink }}
                    />
                  </label>

                  <label className="flex flex-col gap-1.5 text-start">
                    <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: palette.inkMuted }}>
                      {dict.blessingMessage}
                    </span>
                    <textarea
                      rows={3}
                      maxLength={500}
                      value={blessingMessage}
                      onChange={(e) => setBlessingMessage(e.target.value)}
                      placeholder={dict.blessingPlaceholder}
                      className="rounded-lg border bg-transparent px-3 py-2.5 text-sm focus:outline-none"
                      style={{ borderColor: palette.accentSoft, color: palette.ink }}
                    />
                  </label>

                  {capabilities.songRequest && (
                    <label className="flex flex-col gap-1.5 text-start">
                      <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: palette.inkMuted }}>
                        Song Request (Sangeet / Reception)
                      </span>
                      <input
                        type="text"
                        maxLength={120}
                        value={songRequest}
                        onChange={(e) => setSongRequest(e.target.value)}
                        placeholder="Title or artist..."
                        className="min-h-[44px] rounded-lg border bg-transparent px-3 text-sm focus:outline-none"
                        style={{ borderColor: palette.accentSoft, color: palette.ink }}
                      />
                    </label>
                  )}

                  {rsvpFeedback && !rsvpFeedback.ok && (
                    <p className="text-center text-xs text-red-500">{rsvpFeedback.msg}</p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="min-h-[48px] w-full touch-manipulation rounded-full font-sans text-xs font-semibold uppercase tracking-[0.2em] transition-opacity hover:opacity-90 disabled:opacity-60"
                    style={{
                      backgroundColor: palette.accent,
                      color: palette.isDarkCard ? '#0B0B0C' : '#FAF6F0',
                    }}
                  >
                    {submitting ? dict.sending : dict.sendRsvp}
                  </button>
                </form>
              )}
            </div>
          </section>
        )}

        {/* 7b. Travel & Host Contact Concierge (Concierge) */}
        {capabilities.travelConcierge && (
          <TravelConciergeCard concierge={invitation.travelConcierge} palette={palette} />
        )}

        {/* 8. Free-Tier Watermark Ribbon (gated by plan capabilities) */}
        {(isDemo ? capabilities.watermarkEnabled : invitation.watermarkEnabled) && (
          <footer className="relative z-10 flex items-center justify-center border-t px-5 py-6" style={{ borderColor: palette.accentSoft }}>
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
