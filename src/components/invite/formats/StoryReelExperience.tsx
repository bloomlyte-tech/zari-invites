'use client';

import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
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
import type { BlessingItem } from '../layouts/types';

interface StoryReelExperienceProps {
  invitation: Invitation;
  theme: ThemeConfig;
  locale: LocaleCode;
  onLocaleChange: (next: LocaleCode) => void;
  dict: Dictionary;
  prefersReduced: boolean;
  initialBlessings: BlessingItem[];
  isDemo?: boolean;
  onReplayOpening: () => void;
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
 * CR-45a Signature Format 1: Story Reel Chapters (`story-reel-premiere`).
 * After the cover `tap` reveal, renders full-viewport chapters with:
 * - Top progress segments
 * - Always-visible Prev/Next buttons (plus subtle left/right tap zones)
 * - ArrowLeft / ArrowRight keyboard navigation
 * - `aria-live="polite"` announcement ("Chapter N of M")
 * - "Jump to RSVP" shortcut to final chapter
 * - Instant switching under `prefers-reduced-motion: reduce`
 */
export function StoryReelExperience({
  invitation,
  theme,
  locale,
  onLocaleChange,
  dict,
  prefersReduced,
  initialBlessings,
  isDemo = false,
  onReplayOpening,
}: StoryReelExperienceProps) {
  const { palette } = theme;
  const dir = getDirection(locale);
  const localeMeta = getLocaleMeta(locale);

  const [chapterIdx, setChapterIdx] = useState(0);
  const [blessings, setBlessings] = useState<BlessingItem[]>(initialBlessings);

  // RSVP controller state
  const [guestName, setGuestName] = useState('');
  const [attending, setAttending] = useState(true);
  const [guestCount, setGuestCount] = useState(2);
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [blessingMessage, setBlessingMessage] = useState('');
  const [songRequest, setSongRequest] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const chapters = useMemo(() => {
    const list: Array<{ id: string; kind: 'cover' | 'event' | 'blessings' | 'rsvp'; event?: SubEvent; label: string }> = [
      { id: 'cover', kind: 'cover', label: dict.chapterCover },
    ];
    invitation.subEvents.forEach((ev, idx) => {
      list.push({ id: `ev-${ev.id || idx}`, kind: 'event', event: ev, label: ev.title });
    });
    if (blessings.length > 0) {
      list.push({ id: 'blessings', kind: 'blessings', label: dict.blessingsWall });
    }
    list.push({ id: 'rsvp', kind: 'rsvp', label: dict.chapterRsvp });
    return list;
  }, [invitation.subEvents, blessings.length, dict.chapterCover, dict.blessingsWall, dict.chapterRsvp]);

  const total = chapters.length;
  const safeIdx = Math.min(total - 1, Math.max(0, chapterIdx));
  const current = chapters[safeIdx];
  const rsvpIndex = total - 1;

  const goPrev = useCallback(() => setChapterIdx((i) => Math.max(0, i - 1)), []);
  const goNext = useCallback(() => setChapterIdx((i) => Math.min(total - 1, i + 1)), [total]);
  const jumpToRsvp = useCallback(() => setChapterIdx(rsvpIndex), [rsvpIndex]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goPrev, goNext]);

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

  const chapterAnnouncement = dict.chapterProgressAnnouncement
    .replace('{current}', String(safeIdx + 1))
    .replace('{total}', String(total));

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
        {/* Top Progress Segments & Single Unified Chrome */}
        <header dir="ltr" className="relative z-30 flex flex-col gap-2.5 px-4 pb-2 pt-3">
          <div className="flex gap-1" aria-hidden="true">
            {chapters.map((ch, i) => (
              <button
                key={ch.id}
                type="button"
                tabIndex={-1}
                onClick={() => setChapterIdx(i)}
                className="h-1 flex-1 overflow-hidden rounded-full"
                style={{ backgroundColor: 'rgba(216,178,94,0.22)' }}
              >
                <span
                  className="block h-full w-full origin-left rounded-full"
                  style={{
                    backgroundColor: palette.accent,
                    opacity: i <= safeIdx ? 1 : 0,
                    transition: prefersReduced ? 'none' : 'opacity 220ms ease',
                  }}
                />
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2">
            <Link
              href={isDemo ? '/themes' : '/'}
              aria-label="Back"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D8B25E]/35 bg-black/50 text-[#F6EFE4] backdrop-blur-md"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>

            <div className="flex items-center gap-2">
              {safeIdx < rsvpIndex && (
                <button
                  type="button"
                  onClick={jumpToRsvp}
                  className="min-h-[34px] rounded-full border px-3 font-sans text-[10px] font-semibold uppercase tracking-[0.14em]"
                  style={{
                    borderColor: palette.accent,
                    backgroundColor: 'rgba(74, 15, 26, 0.85)',
                    color: palette.ink,
                  }}
                >
                  {dict.jumpToRsvp}
                </button>
              )}
              <LanguageSwitcher value={locale} onChange={onLocaleChange} tone="dark" />
            </div>
          </div>
        </header>

        {/* Screen-reader live region announcing chapter transitions */}
        <p className="sr-only" aria-live="polite">
          {chapterAnnouncement}: {current.label}
        </p>

        {/* Full-Viewport Chapter Stage (touch tap zones act strictly as enhancement) */}
        <div
          dir={dir}
          className="relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-6 pb-24 pt-4"
        >
          {/* Subtle left/right touch-tap enhancement zones (never intercept buttons/forms) */}
          {current.kind !== 'rsvp' && (
            <>
              <button
                type="button"
                aria-hidden="true"
                tabIndex={-1}
                onClick={goPrev}
                className="absolute inset-y-0 left-0 z-0 w-[18%] bg-transparent"
              />
              <button
                type="button"
                aria-hidden="true"
                tabIndex={-1}
                onClick={goNext}
                className="absolute inset-y-0 right-0 z-0 w-[18%] bg-transparent"
              />
            </>
          )}

          <div
            key={current.id}
            className={`relative z-10 w-full ${prefersReduced ? '' : 'transition-opacity duration-200'}`}
          >
            {current.kind === 'cover' && (
              <section className="flex flex-col items-center gap-4 text-center">
                <span
                  className="rounded-full border px-3 py-1 font-sans text-[9px] font-semibold uppercase tracking-[0.26em]"
                  style={{ borderColor: palette.accentSoft, color: palette.accent }}
                >
                  {invitation.eventCategory}
                </span>
                <MonogramCrest
                  hostNames={invitation.hostNames}
                  accent={palette.accent}
                  surface={palette.surface}
                  size={104}
                  isRtl={dir === 'rtl'}
                  customMonogram={invitation.customMonogram}
                />
                <h1 className="font-serif text-5xl font-medium leading-[1.04]">
                  {invitation.hostNames}
                </h1>
                <p className="max-w-[28ch] font-serif text-lg italic leading-relaxed" style={{ color: palette.inkMuted }}>
                  {invitation.headline}
                </p>
                {invitation.greetingLine && (
                  <p className="font-sans text-[10px] uppercase tracking-[0.2em]" style={{ color: palette.accent }}>
                    {invitation.greetingLine}
                  </p>
                )}
              </section>
            )}

            {current.kind === 'event' && current.event && (
              <section
                className="flex flex-col items-center gap-4 rounded-2xl border p-6 text-center"
                style={{ borderColor: palette.accentSoft, backgroundColor: palette.surfaceAlt }}
              >
                <span
                  className="font-sans text-[10px] font-semibold uppercase tracking-[0.24em]"
                  style={{ color: palette.accent }}
                >
                  {chapterAnnouncement}
                </span>
                <h2 className="font-serif text-4xl font-medium leading-tight">
                  {current.event.title}
                </h2>
                <p className="font-sans text-xs font-medium uppercase tracking-[0.16em]" style={{ color: palette.accent }}>
                  {formatDate(current.event.dateIso, locale)} · {current.event.startTime}
                </p>
                <div className="h-px w-16" style={{ backgroundColor: palette.accentSoft }} />
                <p className="font-serif text-xl">{current.event.venueName}</p>
                <p className="font-sans text-xs leading-relaxed" style={{ color: palette.inkMuted }}>
                  {current.event.address}
                </p>
                {current.event.dressCode && (
                  <p className="font-sans text-[10px] uppercase tracking-[0.14em]" style={{ color: palette.accent }}>
                    {dict.dressCode}: {current.event.dressCode}
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <a
                    href={getDirectionsUrl(current.event)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-4 font-sans text-[10px] font-semibold uppercase tracking-[0.14em]"
                    style={{ borderColor: palette.accent, color: palette.accent }}
                  >
                    <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                    {dict.getDirections}
                  </a>
                  <AddToCalendarButton
                    googleCalendarUrl={buildGoogleCalendarUrl(invitation, current.event)}
                    onDownloadIcs={() => downloadIcsFile(invitation, current.event!)}
                    label={dict.addToCalendar}
                    borderColor={palette.accentSoft}
                    textColor={palette.ink}
                    compact
                  />
                </div>
              </section>
            )}

            {current.kind === 'blessings' && (
              <section
                className="relative flex flex-col items-center gap-4 rounded-2xl border px-5 py-7 text-center shadow-xl"
                style={{
                  borderColor: palette.accent,
                  background: `radial-gradient(circle at 50% 0%, ${palette.surfaceAlt} 0%, ${palette.surface} 100%)`,
                }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2.5 rounded-xl border border-dashed"
                  style={{ borderColor: palette.accentSoft }}
                />
                <div className="relative z-10 flex flex-col items-center gap-2">
                  <MonogramCrest
                    hostNames={invitation.hostNames}
                    accent={palette.accent}
                    surface={palette.surface}
                    size={56}
                    isRtl={dir === 'rtl'}
                    customMonogram={invitation.customMonogram}
                  />
                  <p
                    className="flex items-center justify-center gap-2 font-sans text-[10px] font-semibold uppercase tracking-[0.26em]"
                    style={{ color: palette.accent }}
                  >
                    <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    {dict.blessingsWall}
                    <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  </p>
                  <p className="font-sans text-[10px] tracking-[0.12em]" style={{ color: palette.inkMuted }}>
                    {invitation.hostNames} · {blessings.length} {blessings.length === 1 ? 'Note' : 'Notes'}
                  </p>
                </div>

                <div className="relative z-10 flex w-full flex-col gap-3">
                  {blessings.slice(0, 6).map((b, idx) => (
                    <blockquote
                      key={b.id}
                      className="rounded-xl border px-4 py-4 text-center"
                      style={{
                        borderColor: palette.accentSoft,
                        backgroundColor: 'rgba(18, 17, 20, 0.55)',
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="block font-serif text-2xl leading-none opacity-65"
                        style={{ color: palette.accent }}
                      >
                        &ldquo;
                      </span>
                      <p className="mt-1 font-serif text-lg italic leading-relaxed" style={{ color: palette.ink }}>
                        {b.message}
                      </p>
                      <footer
                        className="mt-2.5 flex items-center justify-center gap-2 font-sans text-[10px] font-medium uppercase tracking-[0.18em]"
                        style={{ color: palette.accent }}
                      >
                        <span className="h-px w-5" style={{ backgroundColor: palette.accentSoft }} />
                        <span>{b.guestName}</span>
                        <span className="h-px w-5" style={{ backgroundColor: palette.accentSoft }} />
                      </footer>
                      {idx < Math.min(blessings.length, 6) - 1 && (
                        <div className="sr-only">—</div>
                      )}
                    </blockquote>
                  ))}
                </div>

                <p
                  className="relative z-10 pt-1 font-sans text-[10px] uppercase tracking-[0.18em]"
                  style={{ color: palette.inkMuted }}
                >
                  {dict.tapToOpen === 'Tap to Open' ? 'Add your wish on the RSVP chapter' : dict.chapterRsvp}
                </p>
              </section>
            )}

            {current.kind === 'rsvp' && (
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
                variant="ticket"
              />
            )}
          </div>
        </div>

        {/* Always-Visible Prev / Next Chapter Controls (strictly LTR) */}
        <footer
          dir="ltr"
          className="relative z-30 flex items-center justify-between gap-2 border-t px-4 py-3"
          style={{ borderColor: palette.accentSoft, backgroundColor: palette.backdrop }}
        >
          <button
            type="button"
            disabled={safeIdx === 0}
            onClick={safeIdx === 0 ? onReplayOpening : goPrev}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-full border px-4 font-sans text-[10px] font-semibold uppercase tracking-[0.14em] disabled:opacity-35"
            style={{ borderColor: palette.accentSoft, color: palette.ink }}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>{dict.prevLabel}</span>
          </button>

          <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.18em] tabular-nums" style={{ color: palette.accent }}>
            {String(safeIdx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>

          <button
            type="button"
            disabled={safeIdx >= total - 1}
            onClick={goNext}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-full px-4 font-sans text-[10px] font-semibold uppercase tracking-[0.14em] disabled:opacity-35"
            style={{ backgroundColor: palette.accent, color: '#121114' }}
          >
            <span>{dict.nextLabel}</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </footer>
      </article>
    </div>
  );
}
