'use client';

import Image from 'next/image';
import { Heart, Navigation } from 'lucide-react';
import { AddToCalendarButton } from '../AddToCalendarButton';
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
} from '../GuestInteractions';
import { VoiceWelcomePlayer } from '@/components/invitation/VoiceWelcomePlayer';
import { BotanicalHairlineDivider, VerifiedVerseHeader } from './EditorialPrimitives';
import { RsvpStationeryForm } from './RsvpStationeryForm';
import { formatEventClock } from '@/lib/utils/eventDate';
import type { InnerLayoutProps } from './types';

/**
 * ARCHETYPAL LAYOUT 4: Order of Service
 * Tall pointed lancet arch with airy negative space → whisper-quiet wide-tracked
 * uppercase countdown bar (zero boxes) → classic 2-column letterpress program
 * (Time on left, Ceremony/Venue on right) → embossed ivory pocket-card RSVP.
 */
export function OrderOfServiceLayout(props: InnerLayoutProps) {
  const { invitation, theme, capabilities, guestToName, verse, isRtl, dict, countdown, blessings, isDemo, rsvp } = props;
  const { palette } = theme;
  const showGallery = !invitation.photoOptionalMode && invitation.galleryUrls.length > 0;
  const headingLH = isRtl ? 'leading-[2.0]' : 'leading-tight';

  return (
    <div className="relative z-10 flex flex-col">
      {/* 1. Pointed Lancet Arch Hero with Airy Whitespace (skipped when DepthParallaxHero renders) */}
      {!props.hasParallaxHero && (
      <section className="flex flex-col items-center gap-6 px-8 pb-12 pt-14 text-center">
        <div
          className="flex w-full flex-col items-center gap-5 border-b px-4 pb-12 pt-10"
          style={{ borderColor: palette.accentSoft }}
        >
          <SacredHeaderMark header={invitation.sacredHeader} color={palette.accent} />
          <VerifiedVerseHeader verse={verse} accent={palette.accent} inkMuted={palette.inkMuted} isRtl={isRtl} />

          {capabilities.personalizedGreeting && guestToName && (
            <PersonalizedGreetingBanner guestName={guestToName} locale={props.locale} palette={palette} />
          )}
          {capabilities.voiceWelcome && (invitation.voiceNoteUrl || invitation.voiceWelcomeUrl) && (
            <VoiceWelcomePlayer url={invitation.voiceNoteUrl || invitation.voiceWelcomeUrl} palette={palette} dict={dict} />
          )}

          {!invitation.photoOptionalMode && invitation.heroImageUrl ? (
            <div
              className="relative h-56 w-44 overflow-hidden border"
              style={{
                borderColor: palette.accent,
                borderRadius: '100px 100px 4px 4px',
              }}
            >
              <Image src={invitation.heroImageUrl} alt={invitation.hostNames} fill sizes="176px" className="object-cover" />
            </div>
          ) : (
            <MonogramCrest
              hostNames={invitation.hostNames}
              accent={palette.accent}
              surface={palette.surface}
              size={132}
              isRtl={isRtl}
              customMonogram={invitation.customMonogram}
              customMonogramUrl={invitation.customMonogramUrl}
              animateRing={Boolean(props.isOpen)}
            />
          )}

          <p className="font-sans text-[10px] uppercase tracking-[0.34em]" style={{ color: palette.accent }}>
            {invitation.eventCategory}
          </p>
          <h1 className={`font-serif text-[40px] font-normal tracking-wide ${headingLH}`}>
            {invitation.hostNames}
          </h1>
          <p className="max-w-[260px] font-serif text-base italic leading-relaxed" style={{ color: palette.inkMuted }}>
            {invitation.headline}
          </p>
          {invitation.greetingLine && (
            <p className="font-sans text-[9px] uppercase tracking-[0.26em]" style={{ color: palette.accent }}>
              {invitation.greetingLine}
            </p>
          )}
        </div>
      </section>
      )}

      {/* 2. Whisper-Quiet Wide-Tracked Countdown Bar (Zero Boxes) */}
      <section className="px-6 pb-10 text-center">
        {countdown.started ? (
          <p className="font-serif text-xl italic" style={{ color: palette.accent }}>
            {countdown.phase === 'past' ? dict.celebrationConcluded : dict.celebrationToday}
          </p>
        ) : (
          <div className="mx-auto grid max-w-[340px] grid-cols-4 gap-1.5">
            {[
              { label: dict.days, val: countdown.days },
              { label: dict.hours, val: countdown.hours },
              { label: dict.mins, val: countdown.mins },
              { label: dict.secs, val: countdown.secs },
            ].map((item) => (
              <div key={item.label} className="flex min-w-0 flex-col items-center">
                <strong
                  className="whitespace-nowrap font-serif text-xl font-medium tabular-nums sm:text-2xl"
                  style={{ color: palette.accent }}
                >
                  {String(item.val).padStart(2, '0')}
                </strong>
                <span
                  className="mt-0.5 whitespace-nowrap font-sans text-[8.5px] font-medium uppercase tracking-[0.14em] sm:text-[9px]"
                  style={{ color: palette.inkMuted }}
                >
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        )}
        <BotanicalHairlineDivider color={palette.accent} className="mb-0 mt-8" />
      </section>

      {/* 3. Classic 2-Column Letterpress Order-of-Service Program */}
      {props.afterCountdownSlot}
      {!props.skipInlineEvents && (
      <section id="chapter-events" className="scroll-mt-20 px-7 py-10">
        <p className="mb-8 text-center font-sans text-[10px] font-semibold uppercase tracking-[0.32em]" style={{ color: palette.accent }}>
          {dict.orderOfService}
        </p>
        <div className="flex flex-col divide-y" style={{ borderColor: palette.accentSoft }}>
          {invitation.subEvents.map((ev) => (
            <div key={ev.id} className="grid grid-cols-12 gap-3 py-6 first:pt-0">
              <div className="col-span-4 flex flex-col gap-1 text-start">
                <span className="whitespace-nowrap font-serif text-xl font-medium tabular-nums" style={{ color: palette.accent }}>
                  {formatEventClock(ev.startTime)}
                </span>
                <span className="font-sans text-[9px] uppercase tracking-[0.14em]" style={{ color: palette.inkMuted }}>
                  {props.formatDate(ev.dateIso)}
                </span>
              </div>
              <div className="col-span-8 flex flex-col gap-1.5 text-start">
                <h3 className={`font-serif text-2xl font-medium ${headingLH}`}>{ev.title}</h3>
                <p className="font-serif text-base italic">{ev.venueName}</p>
                <p className="font-sans text-[11px] leading-relaxed" style={{ color: palette.inkMuted }}>{ev.address}</p>
                {ev.dressCode && (
                  <div className="pt-1">
                    <p className="font-sans text-[10px] uppercase tracking-[0.14em]" style={{ color: palette.inkMuted }}>
                      {ev.dressCode}
                    </p>
                    {capabilities.dressCodeSwatches && <DressCodeSwatches colors={ev.dressCodeColors} accentSoft={palette.accentSoft} />}
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={props.getDirectionsUrl(ev)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] shrink-0 items-center gap-1 whitespace-nowrap font-sans text-[9px] font-semibold uppercase tracking-[0.12em] underline underline-offset-4"
                    style={{ color: palette.accent }}
                  >
                    <Navigation className="h-3 w-3 shrink-0" /> {dict.getDirections}
                  </a>
                  <AddToCalendarButton
                    googleCalendarUrl={props.getGoogleCalendarUrl(ev)}
                    onDownloadIcs={() => props.onDownloadIcs(ev)}
                    label={dict.addToCalendar}
                    borderColor={palette.accentSoft}
                    textColor={palette.inkMuted}
                    compact
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
      )}

      {capabilities.oneTapBlessings && <OneTapBlessings slug={invitation.slug} isDemo={isDemo} palette={palette} dict={dict} tradition={theme.tradition} />}
      {capabilities.storyTimeline && <StoryTimeline milestones={invitation.storyMilestones} palette={palette} dict={dict} />}

      {((capabilities.dayNightSlider && invitation.interactiveExtras.dayNightSlider) ||
        (capabilities.scratchCard && invitation.interactiveExtras.scratchCardText)) && (
        <section className="flex flex-col gap-10 px-7 py-8">
          {capabilities.dayNightSlider && invitation.interactiveExtras.dayNightSlider && (
            <DayNightSlider accent={palette.accent} ink={palette.ink} dict={dict} subEvents={invitation.subEvents} />
          )}
          {capabilities.scratchCard && invitation.interactiveExtras.scratchCardText && (
            <ScratchRevealCard revealText={invitation.interactiveExtras.scratchCardText} accent={palette.accent} surface={palette.surface} ink={palette.ink} dict={dict} />
          )}
        </section>
      )}

      {showGallery && (
        <section className="px-7 py-8">
          <div className="grid grid-cols-2 gap-3">
            {invitation.galleryUrls.map((url, idx) => (
              <div key={url} className="relative aspect-[4/5] overflow-hidden border" style={{ borderColor: palette.accentSoft }}>
                <Image src={url} alt={`${invitation.hostNames} ${idx + 1}`} fill sizes="180px" loading="lazy" className="object-cover" />
              </div>
            ))}
          </div>
        </section>
      )}

      {capabilities.blessingsWall && invitation.interactiveExtras.blessingsWallEnabled && blessings.length > 0 && (
        <section className="px-8 py-10 text-center">
          <p className="mb-6 flex items-center justify-center gap-2 font-sans text-[10px] uppercase tracking-[0.26em]" style={{ color: palette.accent }}>
            <Heart className="h-3 w-3" /> {dict.blessingsWall}
          </p>
          {blessings.map((b) => (
            <blockquote key={b.id} className="mb-5 last:mb-0">
              <p className="font-serif text-base italic">“{b.message}”</p>
              <footer className="mt-1 font-sans text-[9px] uppercase tracking-[0.2em]" style={{ color: palette.accent }}>— {b.guestName}</footer>
            </blockquote>
          ))}
        </section>
      )}

      {invitation.interactiveExtras.rsvpEnabled && (
        <section id="chapter-rsvp" className="scroll-mt-20 px-6 py-10">
          <RsvpStationeryForm rsvp={rsvp} palette={palette} dict={dict} songRequestEnabled={capabilities.songRequest} variant="pocket" />
        </section>
      )}

      {capabilities.travelConcierge && <TravelConciergeCard concierge={invitation.travelConcierge} palette={palette} dict={dict} />}
    </div>
  );
}
