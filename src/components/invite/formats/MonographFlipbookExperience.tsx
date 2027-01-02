'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowLeft, ChevronLeft, ChevronRight, Heart, Navigation } from 'lucide-react';
import type { Invitation, SubEvent } from '@/types/invitation';
import type { ThemeConfig } from '@/lib/themes/registry';
import type { Dictionary, LocaleCode } from '@/lib/i18n';
import { getDirection, getLocaleMeta } from '@/lib/i18n';
import { buildGoogleCalendarUrl, downloadIcsFile } from '@/lib/calendar';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { MonogramCrest } from '../MonogramCrest';
import { AddToCalendarButton } from '../AddToCalendarButton';
import { RsvpStationeryForm } from '../layouts/RsvpStationeryForm';
import { PaperGrainOverlay } from '@/components/openings/PaperGrainOverlay';
import type { BlessingItem } from '../layouts/types';

interface MonographFlipbookExperienceProps {
  invitation: Invitation;
  theme: ThemeConfig;
  locale: LocaleCode;
  onLocaleChange: (next: LocaleCode) => void;
  dict: Dictionary;
  prefersReduced: boolean;
  initialBlessings: BlessingItem[];
  isDemo?: boolean;
}

function formatDate(dateIso: string, locale: string): string {
  const [y, m, d] = (dateIso ?? '').split('-').map(Number);
  if (!y || !m || !d) return dateIso;
  try {
    return new Intl.DateTimeFormat(locale === 'ur' ? 'ur-PK' : locale, {
      weekday: 'long',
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
 * CR-45a Signature Format 2: Editorial Monograph Flipbook (`monograph-spread-folio`).
 * After the cover `tap` reveal, renders horizontal CSS scroll-snap spreads:
 * - `overscroll-behavior-x: none` and `touch-action: pan-y` to avoid iOS back-swipe clash
 * - Dynamic page counter (`01 / N`)
 * - Synced Prev/Next edge controls
 * - ArrowLeft / ArrowRight keyboard navigation
 */
export function MonographFlipbookExperience({
  invitation,
  theme,
  locale,
  onLocaleChange,
  dict,
  prefersReduced,
  initialBlessings,
  isDemo = false,
}: MonographFlipbookExperienceProps) {
  const { palette } = theme;
  const dir = getDirection(locale);
  const localeMeta = getLocaleMeta(locale);

  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [pageIdx, setPageIdx] = useState(0);
  const [blessings, setBlessings] = useState<BlessingItem[]>(initialBlessings);

  const [guestName, setGuestName] = useState('');
  const [attending, setAttending] = useState(true);
  const [guestCount, setGuestCount] = useState(2);
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [blessingMessage, setBlessingMessage] = useState('');
  const [songRequest, setSongRequest] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const spreads = useMemo(() => {
    const pages: Array<{ id: string; kind: 'cover' | 'event' | 'notes' | 'rsvp'; event?: SubEvent; folio: string }> = [
      { id: 'folio-cover', kind: 'cover', folio: dict.chapterCover },
    ];
    invitation.subEvents.forEach((ev, idx) => {
      pages.push({ id: `folio-ev-${ev.id || idx}`, kind: 'event', event: ev, folio: ev.title });
    });
    if (blessings.length > 0 || invitation.travelConcierge?.stayNote) {
      pages.push({ id: 'folio-notes', kind: 'notes', folio: dict.blessingsWall });
    }
    pages.push({ id: 'folio-rsvp', kind: 'rsvp', folio: dict.chapterRsvp });
    return pages;
  }, [invitation.subEvents, invitation.travelConcierge, blessings.length, dict.chapterCover, dict.blessingsWall, dict.chapterRsvp]);

  const total = spreads.length;

  const scrollToSpread = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(total - 1, idx));
      setPageIdx(clamped);
      const el = scrollerRef.current;
      if (!el) return;
      el.scrollTo({
        left: clamped * el.clientWidth,
        behavior: prefersReduced ? 'auto' : 'smooth',
      });
    },
    [total, prefersReduced]
  );

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el || el.clientWidth === 0) return;
    const next = Math.round(el.scrollLeft / el.clientWidth);
    if (next !== pageIdx && next >= 0 && next < total) {
      setPageIdx(next);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        scrollToSpread(pageIdx - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        scrollToSpread(pageIdx + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pageIdx, scrollToSpread]);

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
        if (blessingMessage.trim()) {
          setBlessings((prev) => [
            { id: String(Date.now()), guestName: guestName.trim(), message: blessingMessage.trim() },
            ...prev,
          ]);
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

  const getDirectionsUrl = (ev: SubEvent) =>
    ev.mapUrl ??
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${ev.venueName}, ${ev.address}`)}`;

  return (
    <div
      dir="ltr"
      lang={locale}
      className="min-h-[100dvh] w-full"
      style={{ backgroundColor: palette.backdrop }}
    >
      <article
        className="relative mx-auto flex h-[100dvh] max-h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden shadow-2xl"
        style={{
          backgroundColor: palette.surface,
          color: palette.ink,
          fontFamily: `${localeMeta.fontVar}, var(--font-cormorant), Georgia, serif`,
        }}
      >
        {/* Top Masthead Header (strictly LTR) */}
        <header
          dir="ltr"
          className="relative z-20 flex items-center justify-between gap-2 border-b px-4 py-3"
          style={{ borderColor: palette.accentSoft }}
        >
          <Link
            href={isDemo ? '/themes' : '/'}
            aria-label="Back"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border"
            style={{ borderColor: palette.accentSoft, color: palette.ink }}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>

          <span
            className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] tabular-nums"
            style={{ color: palette.accent }}
            aria-live="polite"
          >
            {dict.monographPageLabel} {String(pageIdx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>

          <LanguageSwitcher value={locale} onChange={onLocaleChange} tone="light" />
        </header>

        {/* Horizontal Scroll-Snap Flipbook Spreads */}
        <div
          ref={scrollerRef}
          onScroll={handleScroll}
          style={{
            overscrollBehaviorX: 'none',
            touchAction: 'pan-y',
          }}
          className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {spreads.map((sp) => (
            <section
              key={sp.id}
              dir={dir}
              className="relative flex h-full w-full shrink-0 snap-start flex-col justify-center overflow-y-auto px-6 py-8"
              style={{
                boxShadow: 'inset 8px 0 18px rgba(26, 35, 50, 0.08)',
              }}
            >
              <PaperGrainOverlay surface="light" opacity={0.05} />
              {sp.kind === 'cover' && (
                <div className="flex flex-col items-center gap-4 border-y py-10 text-center" style={{ borderColor: palette.accentSoft }}>
                  <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.26em]" style={{ color: palette.accent }}>
                    {invitation.eventCategory}
                  </p>
                  <MonogramCrest
                    hostNames={invitation.hostNames}
                    accent={palette.accent}
                    surface={palette.surface}
                    size={96}
                    isRtl={dir === 'rtl'}
                    customMonogram={invitation.customMonogram}
                  />
                  <h1 className="font-serif text-4xl font-medium leading-tight">
                    {invitation.hostNames}
                  </h1>
                  <p className="max-w-[30ch] font-serif text-base italic leading-relaxed" style={{ color: palette.inkMuted }}>
                    {invitation.headline}
                  </p>
                  {invitation.greetingLine && (
                    <p className="font-sans text-[10px] uppercase tracking-[0.2em]" style={{ color: palette.accent }}>
                      {invitation.greetingLine}
                    </p>
                  )}
                </div>
              )}

              {sp.kind === 'event' && sp.event && (
                <div className="flex flex-col items-center gap-4 border-y py-8 text-center" style={{ borderColor: palette.accentSoft }}>
                  <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.24em]" style={{ color: palette.accent }}>
                    {formatDate(sp.event.dateIso, locale)}
                  </p>
                  <h2 className="font-serif text-4xl font-medium leading-tight">
                    {sp.event.title}
                  </h2>
                  <p className="font-sans text-xs uppercase tracking-[0.18em]" style={{ color: palette.inkMuted }}>
                    {sp.event.startTime}
                  </p>
                  <div className="h-px w-16" style={{ backgroundColor: palette.accent }} />
                  <p className="font-serif text-xl">{sp.event.venueName}</p>
                  <p className="font-sans text-xs leading-relaxed" style={{ color: palette.inkMuted }}>
                    {sp.event.address}
                  </p>
                  {sp.event.dressCode && (
                    <p className="font-sans text-[10px] uppercase tracking-[0.14em]" style={{ color: palette.accent }}>
                      {dict.dressCode}: {sp.event.dressCode}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <a
                      href={getDirectionsUrl(sp.event)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-4 font-sans text-[10px] font-semibold uppercase tracking-[0.14em]"
                      style={{ borderColor: palette.accent, color: palette.ink }}
                    >
                      <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                      {dict.getDirections}
                    </a>
                    <AddToCalendarButton
                      googleCalendarUrl={buildGoogleCalendarUrl(invitation, sp.event)}
                      onDownloadIcs={() => downloadIcsFile(invitation, sp.event!)}
                      label={dict.addToCalendar}
                      borderColor={palette.accentSoft}
                      textColor={palette.ink}
                      compact
                    />
                  </div>
                </div>
              )}

              {sp.kind === 'notes' && (
                <div className="flex flex-col gap-5">
                  {invitation.travelConcierge?.stayNote && (
                    <div className="border-y py-5 text-center" style={{ borderColor: palette.accentSoft }}>
                      <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em]" style={{ color: palette.accent }}>
                        {dict.travelConcierge}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed" style={{ color: palette.inkMuted }}>
                        {invitation.travelConcierge.stayNote}
                      </p>
                    </div>
                  )}
                  {blessings.length > 0 && (
                    <div className="flex flex-col gap-3">
                      <p className="flex items-center justify-center gap-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.22em]" style={{ color: palette.accent }}>
                        <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                        {dict.blessingsWall}
                      </p>
                      {blessings.map((b) => (
                        <blockquote key={b.id} className="border-b pb-3 text-center" style={{ borderColor: palette.accentSoft }}>
                          <p className="font-serif text-lg italic">&ldquo;{b.message}&rdquo;</p>
                          <footer className="mt-1 font-sans text-[10px] uppercase tracking-[0.16em]" style={{ color: palette.accent }}>
                            — {b.guestName}
                          </footer>
                        </blockquote>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {sp.kind === 'rsvp' && (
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
                  variant="farman"
                />
              )}
            </section>
          ))}
        </div>

        {/* Synced Prev / Next Edge Footer (strictly LTR) */}
        <footer
          dir="ltr"
          className="relative z-20 flex items-center justify-between gap-2 border-t px-4 py-3"
          style={{ borderColor: palette.accentSoft, backgroundColor: palette.surfaceAlt }}
        >
          <button
            type="button"
            disabled={pageIdx === 0}
            onClick={() => scrollToSpread(pageIdx - 1)}
            className="inline-flex min-h-[42px] items-center gap-1 rounded-full border px-4 font-sans text-[10px] font-semibold uppercase tracking-[0.14em] disabled:opacity-35"
            style={{ borderColor: palette.accentSoft, color: palette.ink }}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>{dict.prevLabel}</span>
          </button>

          <span className="font-sans text-[10px] uppercase tracking-[0.18em] tabular-nums" style={{ color: palette.inkMuted }}>
            {String(pageIdx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>

          <button
            type="button"
            disabled={pageIdx >= total - 1}
            onClick={() => scrollToSpread(pageIdx + 1)}
            className="inline-flex min-h-[42px] items-center gap-1 rounded-full px-4 font-sans text-[10px] font-semibold uppercase tracking-[0.14em] disabled:opacity-35"
            style={{ backgroundColor: palette.ink, color: palette.surface }}
          >
            <span>{dict.nextLabel}</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </footer>
      </article>
    </div>
  );
}
