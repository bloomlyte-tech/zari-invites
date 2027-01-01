'use client';

import { useMemo, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, CalendarHeart, ExternalLink, Heart, Images, Sparkles } from 'lucide-react';
import type { Invitation } from '@/types/invitation';
import type { ThemeConfig } from '@/lib/themes/registry';
import { TIER_RANK } from '@/lib/config/pricingPlans';
import { getNextAnniversaryInfo } from '@/lib/utils/eventDate';
import { getDictionary, getDirection, getLocaleMeta, type LocaleCode } from '@/lib/i18n';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { MonogramCrest } from './MonogramCrest';
import { VoiceWelcomePlayer } from '@/components/invitation/VoiceWelcomePlayer';

interface BlessingItem {
  id: string;
  guestName: string;
  message: string;
}

interface PostEventViewProps {
  invitation: Invitation;
  theme: ThemeConfig;
  locale: LocaleCode;
  onLocaleChange: (next: LocaleCode) => void;
  initialBlessings: BlessingItem[];
}

function formatRecapDate(dateIso: string, locale: string): string {
  const [y, m, d] = (dateIso ?? '').split('-').map(Number);
  if (!y || !m || !d) return dateIso;
  try {
    return new Intl.DateTimeFormat(locale === 'ur' ? 'ur-PK' : locale, {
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
 * CR-43: Tier-based Post-Event Thank You & Keepsake Mode.
 * Shown automatically when `now > finalEvent + 6 hours` in the invitation's timezone.
 * - Free (30 days): minimal Thank You card + event date + Zari watermark, RSVP closed
 * - Classic (6 mo): custom Thank You title/note + readable Blessings Wall
 * - Royal (1 yr): mode switch (`Thank You Note` | `Keepsake Album` | `Anniversary Countdown`) + open late wishes
 * - Concierge (1 yr + archive): + optional external photo album URL + voice note
 */
export function PostEventView({
  invitation,
  theme,
  locale,
  onLocaleChange,
  initialBlessings,
}: PostEventViewProps) {
  const { palette } = theme;
  const dict = getDictionary(locale);
  const dir = getDirection(locale);
  const localeMeta = getLocaleMeta(locale);

  const tierRank = invitation.planTier ? (TIER_RANK[invitation.planTier] ?? 0) : TIER_RANK.royal;
  const isPaidPlus = tierRank >= TIER_RANK.royal;
  const isRoyalPlus = tierRank >= TIER_RANK.royal;
  const isConcierge = tierRank >= TIER_RANK.concierge;

  const postEvent = invitation.postEvent;
  const activeMode = isRoyalPlus ? (postEvent?.mode ?? 'thank-you') : 'thank-you';

  const firstDate = invitation.subEvents[0]?.dateIso ?? '';
  const recapDate = useMemo(() => formatRecapDate(firstDate, locale), [firstDate, locale]);
  const anniversary = useMemo(
    () => getNextAnniversaryInfo(firstDate, invitation.timezone),
    [firstDate, invitation.timezone]
  );

  const [blessings, setBlessings] = useState<BlessingItem[]>(initialBlessings);
  const [guestName, setGuestName] = useState('');
  const [wishText, setWishText] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const displayTitle =
    isPaidPlus && postEvent?.title?.trim()
      ? postEvent.title.trim()
      : dict.postEventDefaultTitle;

  const displayNote =
    isPaidPlus && postEvent?.note?.trim()
      ? postEvent.note.trim()
      : dict.postEventDefaultNote;

  const voiceUrl =
    isConcierge
      ? postEvent?.thankYouVoiceUrl || invitation.voiceNoteUrl || invitation.voiceWelcomeUrl
      : undefined;

  const externalAlbumUrl = isConcierge ? postEvent?.albumUrl : undefined;

  async function handleSendLateWish(e: FormEvent) {
    e.preventDefault();
    if (!guestName.trim() || !wishText.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: invitation.slug,
          guestName: guestName.trim(),
          attending: false,
          guestCount: 0,
          blessingMessage: wishText.trim(),
          honeypot,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setFeedback({ ok: false, msg: json.error ?? dict.rsvpError });
      } else {
        setBlessings((prev) => [
          { id: String(Date.now()), guestName: guestName.trim(), message: wishText.trim() },
          ...prev,
        ]);
        setGuestName('');
        setWishText('');
        setFeedback({ ok: true, msg: dict.lateWishSuccess });
      }
    } catch {
      setFeedback({ ok: false, msg: dict.rsvpError });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      dir="ltr"
      lang={locale}
      className="min-h-[100dvh] w-full"
      style={{ backgroundColor: palette.backdrop }}
    >
      <article
        className="relative mx-auto flex min-h-[100dvh] w-full max-w-[430px] flex-col overflow-x-clip shadow-2xl"
        style={{
          backgroundColor: palette.surface,
          color: palette.ink,
          fontFamily: `${localeMeta.fontVar}, var(--font-cormorant), Georgia, serif`,
        }}
      >
        {/* Single Top Header — strictly LTR */}
        <header dir="ltr" className="sticky top-0 z-20 flex items-center justify-between gap-2 px-4 py-3 backdrop-blur-sm">
          <Link
            href="/"
            aria-label="Home"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-amber-300/25 bg-black/50 text-amber-100 backdrop-blur-md"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>

          <span
            className="rounded-full border px-3 py-1 font-sans text-[9px] font-semibold uppercase tracking-[0.18em]"
            style={{ borderColor: palette.accentSoft, color: palette.accent }}
          >
            {dict.postEventBadge}
          </span>

          <LanguageSwitcher
            value={locale}
            onChange={onLocaleChange}
            tone={palette.isDarkCard ? 'dark' : 'light'}
          />
        </header>

        <div dir={dir} className="flex flex-1 flex-col gap-6 px-6 pb-10 pt-4 text-center">
          {/* Crest & Couple Names */}
          <div className="flex flex-col items-center gap-3">
            <MonogramCrest
              hostNames={invitation.hostNames}
              accent={palette.accent}
              surface={palette.surface}
              size={84}
              isRtl={dir === 'rtl'}
              customMonogram={invitation.customMonogram}
              customMonogramUrl={invitation.customMonogramUrl}
            />
            {recapDate && (
              <span
                className="rounded-full border px-3 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.16em]"
                style={{ borderColor: palette.accentSoft, color: palette.accent }}
              >
                {recapDate}
              </span>
            )}
            <h1 className="font-serif text-4xl font-medium leading-tight">
              {invitation.hostNames}
            </h1>
          </div>

          {/* Primary Keepsake Card (switches by Royal/Concierge mode) */}
          <section
            className="flex flex-col items-center gap-3 rounded-2xl border p-6"
            style={{ borderColor: palette.accentSoft, backgroundColor: palette.surfaceAlt }}
          >
            {activeMode === 'anniversary' ? (
              <>
                <CalendarHeart className="h-7 w-7" style={{ color: palette.accent }} aria-hidden="true" />
                <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.2em]" style={{ color: palette.accent }}>
                  {dict.anniversaryCountdownLabel}
                </p>
                <p className="font-serif text-3xl font-medium">
                  {anniversary.isToday
                    ? dict.celebrationToday
                    : `${anniversary.ordinal} ${dict.anniversaryInDays.replace('{days}', String(anniversary.daysRemaining))}`}
                </p>
                <p className="max-w-[30ch] text-sm leading-relaxed" style={{ color: palette.inkMuted }}>
                  {displayNote}
                </p>
              </>
            ) : (
              <>
                <Sparkles className="h-6 w-6" style={{ color: palette.accent }} aria-hidden="true" />
                <h2 className="font-serif text-2xl font-medium">{displayTitle}</h2>
                <p className="max-w-[32ch] text-sm leading-relaxed" style={{ color: palette.inkMuted }}>
                  {displayNote}
                </p>
              </>
            )}

            {/* Concierge Voice Note */}
            {voiceUrl && (
              <div className="mt-1">
                <VoiceWelcomePlayer url={voiceUrl} palette={palette} dict={dict} />
              </div>
            )}

            {/* Concierge External Photo Album Link (https:// validated) */}
            {externalAlbumUrl && (
              <a
                href={externalAlbumUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-6 font-sans text-[11px] font-semibold uppercase tracking-[0.14em]"
                style={{ backgroundColor: palette.accent, color: '#0B0B0C' }}
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                {dict.viewWeddingPhotos}
              </a>
            )}
          </section>

          {/* Royal+ Keepsake Album Grid */}
          {isRoyalPlus &&
            (activeMode === 'keepsake-album' || invitation.galleryUrls.length > 0) &&
            invitation.galleryUrls.length > 0 && (
              <section className="flex flex-col gap-3">
                <div className="flex items-center justify-center gap-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.2em]" style={{ color: palette.accent }}>
                  <Images className="h-3.5 w-3.5" aria-hidden="true" />
                  {dict.keepsakeAlbumTitle}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {invitation.galleryUrls.map((url, idx) => (
                    <div
                      key={url}
                      className="relative aspect-[4/5] overflow-hidden rounded-xl border"
                      style={{ borderColor: palette.accentSoft }}
                    >
                      <Image
                        src={url}
                        alt={`${invitation.hostNames} memory ${idx + 1}`}
                        fill
                        sizes="180px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}

          {/* Royal+ Readable Blessings Wall */}
          {isPaidPlus && blessings.length > 0 && (
            <section className="flex flex-col gap-3 text-start">
              <div className="flex items-center justify-center gap-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.2em]" style={{ color: palette.accent }}>
                <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                {dict.blessingsWall}
              </div>
              <div className="flex flex-col gap-2.5">
                {blessings.map((b) => (
                  <blockquote
                    key={b.id}
                    className="rounded-xl border px-4 py-3 text-sm"
                    style={{ borderColor: palette.accentSoft, backgroundColor: palette.surfaceAlt }}
                  >
                    <p className="leading-relaxed">&ldquo;{b.message}&rdquo;</p>
                    <footer className="mt-1 font-sans text-[10px] uppercase tracking-[0.14em]" style={{ color: palette.accent }}>
                      — {b.guestName}
                    </footer>
                  </blockquote>
                ))}
              </div>
            </section>
          )}

          {/* Royal+ Late Wishes Form (RSVP stays closed) */}
          {isRoyalPlus && (
            <section
              className="flex flex-col gap-3 rounded-2xl border p-5 text-start"
              style={{ borderColor: palette.accentSoft, backgroundColor: palette.surfaceAlt }}
            >
              <p className="text-center font-sans text-[10px] font-semibold uppercase tracking-[0.2em]" style={{ color: palette.accent }}>
                {dict.leaveLateWish}
              </p>
              <form onSubmit={(e) => void handleSendLateWish(e)} className="flex flex-col gap-3">
                <input
                  type="text"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                />
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder={dict.guestNamePlaceholder}
                  className="min-h-[42px] border-b bg-transparent px-1 font-sans text-xs focus:outline-none"
                  style={{ borderColor: palette.accentSoft, color: palette.ink }}
                />
                <textarea
                  required
                  rows={2}
                  maxLength={500}
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                  placeholder={dict.blessingPlaceholder}
                  className="border-b bg-transparent px-1 py-1.5 font-sans text-xs focus:outline-none"
                  style={{ borderColor: palette.accentSoft, color: palette.ink }}
                />
                {feedback && (
                  <p className="font-sans text-[11px]" style={{ color: feedback.ok ? '#10B981' : '#EF4444' }}>
                    {feedback.msg}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[42px] rounded-full font-sans text-[11px] font-semibold uppercase tracking-[0.14em] disabled:opacity-50"
                  style={{ backgroundColor: palette.accent, color: '#0B0B0C' }}
                >
                  {submitting ? dict.sending : dict.sendWish}
                </button>
              </form>
            </section>
          )}
        </div>

        {/* Free-Tier Watermark Ribbon */}
        {invitation.watermarkEnabled && (
          <footer
            dir="ltr"
            className="flex items-center justify-center border-t px-5 py-6"
            style={{ borderColor: palette.accentSoft }}
          >
            <Link
              href="/"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 py-1"
              style={{ borderColor: palette.accentSoft, color: palette.inkMuted }}
            >
              <Image src="/brand/zari-crest.svg" alt="Zari" width={20} height={20} unoptimized className="h-4 w-4" />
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
