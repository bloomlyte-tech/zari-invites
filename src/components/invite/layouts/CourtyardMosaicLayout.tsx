'use client';

import Image from 'next/image';
import { CalendarPlus, Heart, MapPin, Navigation } from 'lucide-react';
import { SacredHeaderMark } from '../SacredHeaderMark';
import { MonogramCrest } from '../MonogramCrest';
import { DayNightSlider } from '../DayNightSlider';
import { ScratchRevealCard } from '../ScratchRevealCard';
import {
  PersonalizedGreetingBanner,
  OneTapBlessings,
  DressCodeSwatches,
  StoryTimeline,
  TravelConciergeCard,
  VoiceWelcomePill,
} from '../GuestInteractions';
import { BotanicalHairlineDivider, VerifiedVerseHeader } from './EditorialPrimitives';
import { RsvpStationeryForm } from './RsvpStationeryForm';
import type { InnerLayoutProps } from './types';

/**
 * ARCHETYPAL LAYOUT 3: Courtyard Mosaic
 * Courtyard vignette with geometric corner tile borders → circular double-bordered
 * medallion countdown dials → day-by-day postcard stack with postage-stamp map CTA
 * → textured linen postcard RSVP.
 */
export function CourtyardMosaicLayout(props: InnerLayoutProps) {
  const { invitation, theme, capabilities, guestToName, verse, isRtl, dict, countdown, blessings, isDemo, rsvp } = props;
  const { palette } = theme;
  const showGallery = !invitation.photoOptionalMode && invitation.galleryUrls.length > 0;
  const headingLH = isRtl ? 'leading-[2.0]' : 'leading-tight';

  return (
    <div className="relative z-10 flex flex-col">
      {/* 1. Courtyard Vignette Hero with Geometric Corner Tiles */}
      <section className="relative mx-5 mt-5 border px-6 py-12 text-center" style={{ borderColor: palette.accentSoft }}>
        {/* 4 Geometric corner tile brackets */}
        {['start-0 top-0', 'end-0 top-0', 'start-0 bottom-0', 'end-0 bottom-0'].map((pos, i) => (
          <svg key={pos} aria-hidden="true" width="22" height="22" viewBox="0 0 22 22" className={`pointer-events-none absolute ${pos}`} style={{ transform: i === 1 ? 'scaleX(-1)' : i === 2 ? 'scaleY(-1)' : i === 3 ? 'scale(-1)' : undefined }}>
            <path d="M1 21V1H21" stroke={palette.accent} strokeWidth="2" fill="none" />
            <rect x="4" y="4" width="6" height="6" stroke={palette.accent} strokeWidth="0.9" fill="none" opacity="0.7" />
          </svg>
        ))}

        <div className="flex flex-col items-center gap-4">
          <SacredHeaderMark header={invitation.sacredHeader} color={palette.accent} />
          <VerifiedVerseHeader verse={verse} accent={palette.accent} inkMuted={palette.inkMuted} isRtl={isRtl} />

          {capabilities.personalizedGreeting && guestToName && (
            <PersonalizedGreetingBanner guestName={guestToName} locale={props.locale} palette={palette} />
          )}
          {capabilities.voiceWelcome && invitation.voiceWelcomeUrl && (
            <VoiceWelcomePill url={invitation.voiceWelcomeUrl} palette={palette} dict={dict} />
          )}

          {!invitation.photoOptionalMode && invitation.heroImageUrl ? (
            <div className="relative h-48 w-48 overflow-hidden rounded-full border-2 p-1" style={{ borderColor: palette.accent }}>
              <div className="relative h-full w-full overflow-hidden rounded-full">
                <Image src={invitation.heroImageUrl} alt={invitation.hostNames} fill sizes="192px" className="object-cover" />
              </div>
            </div>
          ) : (
            <MonogramCrest hostNames={invitation.hostNames} accent={palette.accent} surface={palette.surface} size={136} isRtl={isRtl} />
          )}

          <p className="font-sans text-[10px] font-medium uppercase tracking-[0.26em]" style={{ color: palette.accent }}>
            {invitation.eventCategory}
          </p>
          <h1 className={`font-serif text-4xl font-medium ${headingLH}`}>{invitation.hostNames}</h1>
          <p className="max-w-[270px] font-serif text-base italic leading-relaxed" style={{ color: palette.inkMuted }}>
            {invitation.headline}
          </p>
        </div>
      </section>

      {/* 2. Circular Double-Bordered Medallion Countdown Dials */}
      <section className="px-5 py-10 text-center">
        {countdown.started ? (
          <p className="font-serif text-2xl italic" style={{ color: palette.accent }}>{dict.celebrationBegins}</p>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {[
              { label: dict.days, val: countdown.days },
              { label: dict.hours, val: countdown.hours },
              { label: dict.mins, val: countdown.mins },
              { label: dict.secs, val: countdown.secs },
            ].map((item) => (
              <div
                key={item.label}
                className="mx-auto flex h-[74px] w-[74px] flex-col items-center justify-center rounded-full border outline outline-1 -outline-offset-4"
                style={{ borderColor: palette.accent, outlineColor: palette.accentSoft }}
              >
                <span className="font-serif text-2xl font-medium leading-none tabular-nums" style={{ color: palette.accent }}>
                  {String(item.val).padStart(2, '0')}
                </span>
                <span className="mt-1 font-sans text-[8px] uppercase tracking-[0.14em]" style={{ color: palette.inkMuted }}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        )}
        <BotanicalHairlineDivider color={palette.accent} className="mb-0 mt-9" />
      </section>

      {/* 3. Day-by-Day Postcard Stack w/ Vintage Postage-Stamp Map CTA */}
      <section className="flex flex-col gap-5 px-5 pb-10">
        <p className="text-center font-sans text-[10px] font-semibold uppercase tracking-[0.26em]" style={{ color: palette.accent }}>
          {dict.events}
        </p>

        {invitation.subEvents.map((ev) => (
          <article
            key={ev.id}
            className="flex flex-col gap-3 rounded-sm border p-5 text-start"
            style={{ backgroundColor: palette.surfaceAlt, borderColor: palette.accentSoft }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-sans text-[10px] uppercase tracking-[0.18em]" style={{ color: palette.accent }}>
                  {props.formatDate(ev.dateIso)}
                </p>
                <h3 className={`mt-0.5 font-serif text-2xl font-medium ${headingLH}`}>{ev.title}</h3>
                <p className="mt-1 font-sans text-xs" style={{ color: palette.inkMuted }}>
                  {ev.startTime}{ev.endTime ? ` – ${ev.endTime}` : ''}
                </p>
              </div>
              {/* Vintage Postage-Stamp Map Button */}
              <a
                href={props.getDirectionsUrl(ev)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[60px] min-w-[60px] shrink-0 flex-col items-center justify-center gap-1 border-2 border-dotted p-1.5 text-center font-sans text-[8px] font-semibold uppercase tracking-[0.1em]"
                style={{ borderColor: palette.accent, color: palette.accent }}
              >
                <MapPin className="h-3.5 w-3.5" />
                Map
              </a>
            </div>

            <div className="border-t pt-3" style={{ borderColor: palette.accentSoft }}>
              <p className="font-serif text-base">{ev.venueName}</p>
              <p className="font-sans text-[11px] leading-relaxed" style={{ color: palette.inkMuted }}>{ev.address}</p>
              {ev.dressCode && (
                <div className="mt-2">
                  <p className="font-sans text-[10px] uppercase tracking-[0.14em]" style={{ color: palette.inkMuted }}>{ev.dressCode}</p>
                  {capabilities.dressCodeSwatches && <DressCodeSwatches colors={ev.dressCodeColors} accentSoft={palette.accentSoft} />}
                </div>
              )}
            </div>

            <div className="flex gap-4 pt-1">
              <a
                href={props.getDirectionsUrl(ev)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1 font-sans text-[10px] font-semibold uppercase tracking-[0.14em]"
                style={{ color: palette.accent }}
              >
                <Navigation className="h-3 w-3" /> {dict.getDirections}
              </a>
              <button
                type="button"
                onClick={() => props.onDownloadIcs(ev)}
                className="inline-flex min-h-[44px] items-center gap-1 font-sans text-[10px] uppercase tracking-[0.14em]"
                style={{ color: palette.inkMuted }}
              >
                <CalendarPlus className="h-3 w-3" /> {dict.addToCalendar}
              </button>
            </div>
          </article>
        ))}
      </section>

      {capabilities.oneTapBlessings && <OneTapBlessings slug={invitation.slug} isDemo={isDemo} palette={palette} dict={dict} />}
      {capabilities.storyTimeline && <StoryTimeline milestones={invitation.storyMilestones} palette={palette} dict={dict} />}

      {((capabilities.dayNightSlider && invitation.interactiveExtras.dayNightSlider) ||
        (capabilities.scratchCard && invitation.interactiveExtras.scratchCardText)) && (
        <section className="flex flex-col gap-10 px-6 py-8">
          {capabilities.dayNightSlider && invitation.interactiveExtras.dayNightSlider && (
            <DayNightSlider accent={palette.accent} ink={palette.ink} dict={dict} />
          )}
          {capabilities.scratchCard && invitation.interactiveExtras.scratchCardText && (
            <ScratchRevealCard revealText={invitation.interactiveExtras.scratchCardText} accent={palette.accent} surface={palette.surface} ink={palette.ink} dict={dict} />
          )}
        </section>
      )}

      {showGallery && (
        <section className="px-5 py-8">
          <div className="grid grid-cols-2 gap-3">
            {invitation.galleryUrls.map((url, idx) => (
              <div key={url} className="relative aspect-square overflow-hidden border p-1" style={{ borderColor: palette.accentSoft }}>
                <div className="relative h-full w-full overflow-hidden">
                  <Image src={url} alt={`${invitation.hostNames} ${idx + 1}`} fill sizes="180px" loading="lazy" className="object-cover" />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {capabilities.blessingsWall && invitation.interactiveExtras.blessingsWallEnabled && blessings.length > 0 && (
        <section className="px-6 py-8">
          <p className="mb-5 flex items-center justify-center gap-2 font-sans text-[10px] uppercase tracking-[0.24em]" style={{ color: palette.accent }}>
            <Heart className="h-3 w-3" /> {dict.blessingsWall}
          </p>
          <div className="flex flex-col gap-4">
            {blessings.map((b) => (
              <blockquote key={b.id} className="border-s-2 ps-4 text-start" style={{ borderColor: palette.accent }}>
                <p className="font-serif text-base italic">“{b.message}”</p>
                <footer className="mt-1 font-sans text-[9px] uppercase tracking-[0.18em]" style={{ color: palette.accent }}>— {b.guestName}</footer>
              </blockquote>
            ))}
          </div>
        </section>
      )}

      {invitation.interactiveExtras.rsvpEnabled && (
        <section className="px-5 py-10">
          <RsvpStationeryForm rsvp={rsvp} palette={palette} dict={dict} songRequestEnabled={capabilities.songRequest} variant="postcard" />
        </section>
      )}

      {capabilities.travelConcierge && <TravelConciergeCard concierge={invitation.travelConcierge} palette={palette} dict={dict} />}
    </div>
  );
}
