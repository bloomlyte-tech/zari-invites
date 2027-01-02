'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowLeft, ChevronDown, ChevronUp, MapPin, Plane } from 'lucide-react';
import type { Invitation, SubEvent } from '@/types/invitation';
import type { ThemeConfig } from '@/lib/themes/registry';
import type { Dictionary, LocaleCode } from '@/lib/i18n';
import { getDirection, getLocaleMeta } from '@/lib/i18n';
import { buildGoogleCalendarUrl, downloadIcsFile } from '@/lib/calendar';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { AddToCalendarButton } from '../AddToCalendarButton';
import { RsvpStationeryForm } from '../layouts/RsvpStationeryForm';
import { PaperGrainOverlay } from '@/components/openings/PaperGrainOverlay';

interface PassportPassExperienceProps {
  invitation: Invitation;
  theme: ThemeConfig;
  guestToName?: string;
  locale: LocaleCode;
  onLocaleChange: (next: LocaleCode) => void;
  dict: Dictionary;
  isDemo?: boolean;
}

const MAX_STAMPS = 5;

function formatStampDate(dateIso: string, locale: string): string {
  const [y, m, d] = (dateIso ?? '').split('-').map(Number);
  if (!y || !m || !d) return dateIso;
  try {
    return new Intl.DateTimeFormat(locale === 'ur' ? 'ur-PK' : locale, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(y, m - 1, d, 12, 0, 0)));
  } catch {
    return dateIso;
  }
}

/**
 * CR-45b Signature Format 3: Destination Passport & Boarding Pass (`destination-passport-pass`).
 * - Personalized via `?to=` (React-escaped, safely truncated, fallback "Distinguished Guest")
 * - Geometric compass emblem only (zero national crests, animals, or human figures)
 * - Stylized visa stamps for first 5 events; overflow collapses cleanly
 * - Perforated Boarding Pass RSVP + Google Maps gate info
 */
export function PassportPassExperience({
  invitation,
  theme,
  guestToName,
  locale,
  onLocaleChange,
  dict,
  isDemo = false,
}: PassportPassExperienceProps) {
  const { palette } = theme;
  const dictSafe = dict;
  const dir = getDirection(locale);
  const localeMeta = getLocaleMeta(locale);

  const safeGuest = (guestToName ?? '').trim().slice(0, 42) || dictSafe.distinguishedGuest;
  const visibleEvents = invitation.subEvents.slice(0, MAX_STAMPS);
  const overflowEvents = invitation.subEvents.slice(MAX_STAMPS);
  const [showOverflow, setShowOverflow] = useState(false);

  const [guestName, setGuestName] = useState(guestToName?.trim().slice(0, 80) ?? '');
  const [attending, setAttending] = useState(true);
  const [guestCount, setGuestCount] = useState(2);
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [blessingMessage, setBlessingMessage] = useState('');
  const [songRequest, setSongRequest] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const primary = invitation.subEvents[0];
  const stampInk = '#9E4A36';
  const vellum = '#F6F0E4';
  const navy = '#142136';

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
        setFeedback({ ok: false, msg: json.error ?? dictSafe.rsvpError });
      } else {
        setFeedback({ ok: true, msg: json.demo ? dictSafe.demoRsvpNote : dictSafe.rsvpSuccess });
        setDietaryNotes('');
        setBlessingMessage('');
        setSongRequest('');
      }
    } catch {
      setFeedback({ ok: false, msg: dictSafe.rsvpError });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div dir="ltr" lang={locale} className="min-h-[100dvh] w-full" style={{ backgroundColor: '#0C1524' }}>
      <article
        className="relative mx-auto flex min-h-[100dvh] w-full max-w-[430px] flex-col overflow-x-clip pb-24 shadow-2xl"
        style={{
          backgroundColor: navy,
          color: vellum,
          fontFamily: `${localeMeta.fontVar}, var(--font-cormorant), Georgia, serif`,
        }}
      >
        {/* Top Bar (strictly LTR) */}
        <header dir="ltr" className="sticky top-0 z-30 flex items-center justify-between gap-2 px-4 py-3 backdrop-blur-sm">
          <Link
            href={isDemo ? '/themes' : '/'}
            aria-label="Back"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C8A24A]/40 bg-black/35 text-[#F6F0E4]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>

          <span className="font-sans text-[9px] font-semibold uppercase tracking-[0.26em] text-[#C8A24A]">
            {dictSafe.passportLabel}
          </span>

          <LanguageSwitcher value={locale} onChange={onLocaleChange} tone="dark" />
        </header>

        {/* Passport Cover / Holder Card */}
        <section dir={dir} className="mx-5 mt-2 flex flex-col items-center gap-4 rounded-2xl border-2 border-[#C8A24A]/70 p-7 text-center shadow-xl">
          {/* Geometric compass emblem only (zero national crests, animals, or human figures) */}
          <svg viewBox="0 0 88 88" className="h-20 w-20" fill="none" aria-hidden="true">
            <circle cx="44" cy="44" r="38" stroke="#C8A24A" strokeWidth="1.2" />
            <circle cx="44" cy="44" r="30" stroke="#C8A24A" strokeWidth="0.7" strokeDasharray="3 4" />
            <path d="M44 10 L49 39 L78 44 L49 49 L44 78 L39 49 L10 44 L39 39 Z" stroke="#C8A24A" strokeWidth="1.1" fill="rgba(200,162,74,0.12)" />
            <circle cx="44" cy="44" r="4" fill="#C8A24A" />
          </svg>

          <p className="font-sans text-[9px] font-semibold uppercase tracking-[0.28em] text-[#C8A24A]">
            {invitation.eventCategory}
          </p>
          <h1 className="font-serif text-4xl font-medium leading-tight text-[#F6F0E4]">
            {invitation.hostNames}
          </h1>
          <p className="max-w-[30ch] font-serif text-base italic leading-relaxed text-[#E3DAC8]">
            {invitation.headline}
          </p>

          <div className="mt-1 w-full rounded-xl border border-[#C8A24A]/35 bg-black/25 px-4 py-3 text-center">
            <p className="font-sans text-[9px] uppercase tracking-[0.22em] text-[#C8A24A]">
              {dictSafe.passportIssuedTo}
            </p>
            <p className="mt-0.5 truncate font-serif text-xl font-medium text-[#F6F0E4]">
              {safeGuest}
            </p>
          </div>
        </section>

        {/* Visa Stamps Sheet (Warm Ivory Vellum) */}
        <section
          dir={dir}
          className="relative mx-5 mt-6 flex flex-col gap-4 overflow-hidden rounded-2xl border border-[#C8A24A]/45 p-5 shadow-lg"
          style={{ backgroundColor: vellum, color: navy }}
        >
          <PaperGrainOverlay surface="light" opacity={0.055} />
          <div className="flex items-center justify-between border-b border-[#142136]/15 pb-2.5">
            <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em]" style={{ color: stampInk }}>
              {dictSafe.visaStampsTitle}
            </span>
            <Plane className="h-3.5 w-3.5" style={{ color: stampInk }} aria-hidden="true" />
          </div>

          <div className="flex flex-col gap-3.5">
            {visibleEvents.map((ev, idx) => (
              <article
                key={ev.id}
                className="flex flex-col gap-1.5 rounded-xl border-2 border-dashed p-3.5 text-start"
                style={{ borderColor: idx % 2 === 0 ? stampInk : '#142136' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="font-sans text-[9px] font-bold uppercase tracking-[0.2em]"
                    style={{ color: idx % 2 === 0 ? stampInk : '#142136' }}
                  >
                    STAMP 0{idx + 1} · {formatStampDate(ev.dateIso, locale)}
                  </span>
                  <span className="font-sans text-[10px] font-semibold tabular-nums text-[#142136]/75">
                    {ev.startTime}
                  </span>
                </div>
                <h2 className="font-serif text-2xl font-medium leading-tight">{ev.title}</h2>
                <p className="font-sans text-xs font-medium text-[#142136]/85">{ev.venueName}</p>
                <p className="font-sans text-[11px] text-[#142136]/65">{ev.address}</p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={getDirectionsUrl(ev)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[34px] items-center gap-1 font-sans text-[10px] font-semibold uppercase tracking-[0.14em] underline underline-offset-4"
                    style={{ color: stampInk }}
                  >
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    {dictSafe.gateDirections}
                  </a>
                  <AddToCalendarButton
                    googleCalendarUrl={buildGoogleCalendarUrl(invitation, ev)}
                    onDownloadIcs={() => downloadIcsFile(invitation, ev)}
                    label={dictSafe.addToCalendar}
                    borderColor="rgba(20,33,54,0.28)"
                    textColor={navy}
                    compact
                  />
                </div>
              </article>
            ))}
          </div>

          {overflowEvents.length > 0 && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowOverflow((v) => !v)}
                className="flex min-h-[40px] w-full items-center justify-between rounded-xl border border-[#142136]/25 px-3.5 font-sans text-[10px] font-semibold uppercase tracking-[0.16em]"
                style={{ color: navy }}
              >
                <span>+{overflowEvents.length} More Events</span>
                {showOverflow ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
              {showOverflow && (
                <div className="mt-2.5 flex flex-col gap-2">
                  {overflowEvents.map((ev) => (
                    <div key={ev.id} className="rounded-lg border border-[#142136]/15 px-3 py-2 text-start text-xs">
                      <p className="font-semibold">{ev.title}</p>
                      <p className="text-[11px] text-[#142136]/70">
                        {formatStampDate(ev.dateIso, locale)} · {ev.startTime} · {ev.venueName}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Perforated Boarding Pass RSVP */}
        <section dir={dir} className="mx-5 mt-6">
          <div className="mb-2 flex items-center justify-between px-1 font-sans text-[9px] font-semibold uppercase tracking-[0.22em] text-[#C8A24A]">
            <span>{dictSafe.boardingPassRsvp}</span>
            <span>{primary ? primary.dateIso : ''}</span>
          </div>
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
            dict={dictSafe}
            songRequestEnabled
            variant="ticket"
          />
        </section>
      </article>
    </div>
  );
}
