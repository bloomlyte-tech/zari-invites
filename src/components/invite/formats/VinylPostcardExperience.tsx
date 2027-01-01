'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowLeft, Disc3, Navigation, Pause, Play } from 'lucide-react';
import type { Invitation, SubEvent } from '@/types/invitation';
import type { ThemeConfig } from '@/lib/themes/registry';
import type { Dictionary, LocaleCode } from '@/lib/i18n';
import { getDirection, getLocaleMeta } from '@/lib/i18n';
import { buildGoogleCalendarUrl, downloadIcsFile } from '@/lib/calendar';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { AddToCalendarButton } from '../AddToCalendarButton';
import { RsvpStationeryForm } from '../layouts/RsvpStationeryForm';

interface VinylPostcardExperienceProps {
  invitation: Invitation;
  theme: ThemeConfig;
  locale: LocaleCode;
  onLocaleChange: (next: LocaleCode) => void;
  dict: Dictionary;
  prefersReduced: boolean;
  isDemo?: boolean;
}

function formatDate(dateIso: string, locale: string): string {
  const [y, m, d] = (dateIso ?? '').split('-').map(Number);
  if (!y || !m || !d) return dateIso;
  try {
    return new Intl.DateTimeFormat(locale === 'ur' ? 'ur-PK' : locale, {
      weekday: 'short',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(y, m - 1, d, 12, 0, 0)));
  } catch {
    return dateIso;
  }
}

/**
 * CR-45b Signature Format 4: Brass Disc & Liner-Notes Edition (`vinyl-voice-postcard`).
 * - Silent-first audio player (manual tap to play `voiceNoteUrl || voiceWelcomeUrl`)
 * - Smooth CSS disc spin when playing; ZERO spin under `prefers-reduced-motion: reduce` (audio still plays)
 * - Calm empty state when no voice note is uploaded ("Welcome note not added")
 * - Hides transcript toggle when no dedicated transcript exists
 * - Events re-skinned as vinyl liner-notes (`Track 01`, `Track 02`…) + RSVP slip
 */
export function VinylPostcardExperience({
  invitation,
  theme,
  locale,
  onLocaleChange,
  dict,
  prefersReduced,
  isDemo = false,
}: VinylPostcardExperienceProps) {
  const { palette } = theme;
  const dir = getDirection(locale);
  const localeMeta = getLocaleMeta(locale);

  const audioUrl =
    invitation.voiceNoteUrl ||
    invitation.voiceWelcomeUrl ||
    (isDemo ? '/audio/concierge-demo-chime.mp3' : undefined);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);

  const [guestName, setGuestName] = useState('');
  const [attending, setAttending] = useState(true);
  const [guestCount, setGuestCount] = useState(2);
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [blessingMessage, setBlessingMessage] = useState('');
  const [songRequest, setSongRequest] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    const el = audioRef.current;
    return () => {
      if (el) el.pause();
    };
  }, []);

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el || !audioUrl || audioError) return;
    if (playing) {
      el.pause();
      setPlaying(false);
      return;
    }
    el.play()
      .then(() => setPlaying(true))
      .catch(() => {
        setPlaying(false);
        setAudioError(true);
      });
  };

  const getDirectionsUrl = (ev: SubEvent) =>
    ev.mapUrl ??
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${ev.venueName}, ${ev.address}`)}`;

  async function onSubmitRsvp(e: FormEvent) {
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
          songRequest: attending && songRequest.trim() ? songRequest.trim() : undefined,
          honeypot,
          demo: isDemo,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; demo?: boolean };
      if (!res.ok || !json.ok) {
        setFeedback({ ok: false, msg: json.error ?? dict.rsvpError });
      } else {
        setFeedback({ ok: true, msg: json.demo ? dict.demoRsvpNote : dict.rsvpSuccess });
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

  return (
    <div dir="ltr" lang={locale} className="min-h-[100dvh] w-full" style={{ backgroundColor: '#120E0D' }}>
      <article
        className="relative mx-auto flex min-h-[100dvh] w-full max-w-[430px] flex-col overflow-x-clip pb-24 shadow-2xl"
        style={{
          backgroundColor: palette.surface,
          color: palette.ink,
          fontFamily: `${localeMeta.fontVar}, var(--font-cormorant), Georgia, serif`,
        }}
      >
        {/* Top Bar (strictly LTR) */}
        <header dir="ltr" className="sticky top-0 z-30 flex items-center justify-between gap-2 px-4 py-3 backdrop-blur-sm">
          <Link
            href={isDemo ? '/themes' : '/'}
            aria-label="Back"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C8A24A]/35 bg-black/40 text-[#F4ECE0]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
          <span className="font-sans text-[9px] font-semibold uppercase tracking-[0.26em] text-[#C8A24A]">
            SIDE A · 45 RPM
          </span>
          <LanguageSwitcher value={locale} onChange={onLocaleChange} tone="dark" />
        </header>

        {/* Burgundy Sleeve + Spinning Brass Disc Hero */}
        <section dir={dir} className="mx-5 mt-2 flex flex-col items-center gap-4 rounded-2xl border border-[#C8A24A]/45 bg-[#3B0D19] p-6 text-center shadow-2xl">
          {audioUrl && (
            <audio
              ref={audioRef}
              src={audioUrl}
              preload="metadata"
              onEnded={() => setPlaying(false)}
              onError={() => {
                setPlaying(false);
                setAudioError(true);
              }}
            />
          )}

          {/* Brass Disc (spins strictly when playing AND !prefersReduced) */}
          <div className="relative flex h-44 w-44 items-center justify-center">
            <div
              className={`relative flex h-44 w-44 items-center justify-center rounded-full border-2 border-[#C8A24A] shadow-xl ${
                playing && !prefersReduced ? 'animate-[spin_9s_linear_infinite]' : ''
              }`}
              style={{
                background:
                  'radial-gradient(circle at center, #3B0D19 0%, #3B0D19 20%, #C8A24A 21%, #8F6B24 38%, #1B1614 39%, #2B2320 55%, #161210 72%, #362C27 88%, #1B1614 100%)',
              }}
            >
              <div className="flex h-14 w-14 flex-col items-center justify-center rounded-full border border-[#F2D88F]/70 bg-[#3B0D19] text-[#F2D88F]">
                <Disc3 className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>

            {audioUrl && !audioError && (
              <button
                type="button"
                onClick={togglePlay}
                aria-label={playing ? dict.voiceWelcomePlaying : dict.listenToHostsNote}
                className="absolute bottom-1 right-1 inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#F4ECE0] bg-[#C8A24A] text-[#1B1614] shadow-lg transition-transform active:scale-95"
              >
                {playing ? (
                  <Pause className="h-5 w-5 fill-current" aria-hidden="true" />
                ) : (
                  <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
                )}
              </button>
            )}
          </div>

          <div className="flex flex-col items-center gap-1">
            {!audioUrl || audioError ? (
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full border border-[#C8A24A]/35 bg-black/25 px-3.5 py-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-[#F4ECE0]/65"
              >
                <Play className="h-3 w-3 opacity-60" aria-hidden="true" />
                {isDemo ? 'Preview audio' : dict.welcomeNoteNotAdded}
              </button>
            ) : (
              <span className="font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-[#F2D88F]">
                {playing ? dict.voiceWelcomePlaying : dict.listenToHostsNote}
              </span>
            )}
          </div>

          <h1 className="font-serif text-4xl font-medium leading-tight text-[#F4ECE0]">
            {invitation.hostNames}
          </h1>
          <p className="max-w-[30ch] font-serif text-base italic leading-relaxed text-[#E2D8C8]">
            {invitation.headline}
          </p>
        </section>

        {/* Liner-Notes Tracklist (re-skinned events list) */}
        <section dir={dir} className="mx-5 mt-6 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-[#C8A24A]/35 pb-2">
            <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.24em] text-[#C8A24A]">
              {dict.linerNotesTitle}
            </span>
            <span className="font-sans text-[10px] uppercase tracking-[0.16em] text-[#C8A24A]/75">
              {invitation.subEvents.length} Tracks
            </span>
          </div>

          {invitation.subEvents.map((ev, idx) => (
            <article
              key={ev.id}
              className="flex flex-col gap-1.5 border-b border-[#C8A24A]/20 pb-4 pt-1 text-start"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C8A24A]">
                  {dict.trackLabel} {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="font-sans text-[10px] tabular-nums text-[#F4ECE0]/70">
                  {ev.startTime}
                </span>
              </div>
              <h2 className="font-serif text-2xl font-medium text-[#F4ECE0]">{ev.title}</h2>
              <p className="font-sans text-xs text-[#E2D8C8]">
                {formatDate(ev.dateIso, locale)} · {ev.venueName}
              </p>
              <p className="font-sans text-[11px] text-[#C9BEB0]">{ev.address}</p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={getDirectionsUrl(ev)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[34px] items-center gap-1 font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C8A24A] underline underline-offset-4"
                >
                  <Navigation className="h-3 w-3" aria-hidden="true" />
                  {dict.getDirections}
                </a>
                <AddToCalendarButton
                  googleCalendarUrl={buildGoogleCalendarUrl(invitation, ev)}
                  onDownloadIcs={() => downloadIcsFile(invitation, ev)}
                  label={dict.addToCalendar}
                  borderColor="rgba(200,162,74,0.35)"
                  textColor="#F4ECE0"
                  compact
                />
              </div>
            </article>
          ))}
        </section>

        {/* RSVP Reply Slip */}
        <section dir={dir} className="mx-5 mt-6">
          <RsvpStationeryForm
            rsvp={{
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
              onSubmit: onSubmitRsvp,
            }}
            palette={palette}
            dict={dict}
            songRequestEnabled
            variant="velvet"
          />
        </section>
      </article>
    </div>
  );
}
