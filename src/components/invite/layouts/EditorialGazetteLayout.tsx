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
import { GoldDiamondDivider, VerifiedVerseHeader } from './EditorialPrimitives';
import { RsvpStationeryForm } from './RsvpStationeryForm';
import { formatEventClock } from '@/lib/utils/eventDate';
import type { InnerLayoutProps } from './types';

/**
 * ARCHETYPAL LAYOUT 5: Editorial Gazette
 * Luxury wedding magazine masthead (Date · City · Issue line + oversized serif couple names)
 * → bold tabular ticker countdown → asymmetric 2-column editorial event grid
 * → tear-off perforated reply ticket RSVP.
 */
export function EditorialGazetteLayout(props: InnerLayoutProps) {
  const { invitation, theme, capabilities, guestToName, verse, isRtl, dict, countdown, blessings, isDemo, rsvp } = props;
  const { palette } = theme;
  const showGallery = !invitation.photoOptionalMode && invitation.galleryUrls.length > 0;
  const primary = invitation.subEvents[0];
  const headingLH = isRtl ? 'leading-[2.0]' : 'leading-[0.98]';

  return (
    <div className="relative z-10 flex flex-col">
      {/* 1. Magazine Masthead Hero (skipped when DepthParallaxHero renders) */}
      {!props.hasParallaxHero && (
      <section className="px-6 pb-10 pt-8 text-center">
        <div
          className="flex items-center justify-between border-y py-2 font-sans text-[9px] font-semibold uppercase tracking-[0.22em]"
          style={{ borderColor: palette.ink, color: palette.inkMuted }}
        >
          <span>{primary ? props.formatDate(primary.dateIso) : 'Save the Date'}</span>
          <span>Issue No. 01</span>
        </div>

        <div className="flex flex-col items-center gap-4 py-10">
          <SacredHeaderMark header={invitation.sacredHeader} color={palette.accent} />
          <VerifiedVerseHeader verse={verse} accent={palette.accent} inkMuted={palette.inkMuted} isRtl={isRtl} />

          {capabilities.personalizedGreeting && guestToName && (
            <PersonalizedGreetingBanner guestName={guestToName} locale={props.locale} palette={palette} />
          )}
          {capabilities.voiceWelcome && (invitation.voiceNoteUrl || invitation.voiceWelcomeUrl) && (
            <VoiceWelcomePlayer url={invitation.voiceNoteUrl || invitation.voiceWelcomeUrl} palette={palette} dict={dict} />
          )}

          <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.3em]" style={{ color: palette.accent }}>
            {invitation.eventCategory}
          </p>
          <h1 className={`font-serif text-[52px] font-medium tracking-tight ${headingLH}`}>
            {invitation.hostNames}
          </h1>

          {!invitation.photoOptionalMode && invitation.heroImageUrl ? (
            <div className="relative mt-2 aspect-[4/3] w-full overflow-hidden border" style={{ borderColor: palette.accentSoft }}>
              <Image src={invitation.heroImageUrl} alt={invitation.hostNames} fill sizes="380px" className="object-cover" />
            </div>
          ) : (
            <div className="pt-2">
              <MonogramCrest
                hostNames={invitation.hostNames}
                accent={palette.accent}
                surface={palette.surface}
                size={118}
                isRtl={isRtl}
                customMonogram={invitation.customMonogram}
                customMonogramUrl={invitation.customMonogramUrl}
                animateRing={Boolean(props.isOpen)}
              />
            </div>
          )}

          <p className="max-w-[300px] font-serif text-lg italic leading-relaxed" style={{ color: palette.inkMuted }}>
            {invitation.headline}
          </p>
          {invitation.greetingLine && (
            <p className="font-sans text-[10px] uppercase tracking-[0.2em]" style={{ color: palette.accent }}>
              {invitation.greetingLine}
            </p>
          )}
        </div>
      </section>
      )}

      {/* 2. Bold Tabular Ticker Countdown */}
      <section className="border-y px-6 py-6" style={{ borderColor: palette.ink, backgroundColor: palette.surfaceAlt }}>
        {countdown.started ? (
          <p className="text-center font-serif text-xl italic" style={{ color: palette.accent }}>
            {countdown.phase === 'past' ? dict.celebrationConcluded : dict.celebrationToday}
          </p>
        ) : (
          <div className="grid grid-cols-4 divide-x text-center" style={{ borderColor: palette.accentSoft }}>
            {[
              { label: dict.days, val: countdown.days },
              { label: dict.hours, val: countdown.hours },
              { label: dict.mins, val: countdown.mins },
              { label: dict.secs, val: countdown.secs },
            ].map((item) => (
              <div key={item.label} className="px-1">
                <span className="block font-sans text-2xl font-bold tabular-nums tracking-tight" style={{ color: palette.ink }}>
                  {String(item.val).padStart(2, '0')}
                </span>
                <span className="font-sans text-[8px] uppercase tracking-[0.18em]" style={{ color: palette.accent }}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Asymmetric 2-Column Editorial Event Grid */}
      {props.afterCountdownSlot}
      {!props.skipInlineEvents && (
      <section id="chapter-events" className="scroll-mt-20 px-6 py-12">
        <p className="mb-6 font-sans text-[10px] font-semibold uppercase tracking-[0.28em]" style={{ color: palette.accent }}>
          {dict.theWeekendLabel} · {dict.events}
        </p>
        <div className="grid grid-cols-1 gap-8">
          {invitation.subEvents.map((ev, idx) => (
            <div
              key={ev.id}
              className="grid grid-cols-12 gap-4 border-t pt-6"
              style={{ borderColor: palette.accentSoft }}
            >
              <div className="col-span-3 text-start">
                <span className="font-serif text-3xl font-light italic" style={{ color: palette.accent }}>
                  0{idx + 1}
                </span>
                <p className="mt-1 whitespace-nowrap font-sans text-[10px] uppercase tracking-[0.12em]" style={{ color: palette.inkMuted }}>
                  {formatEventClock(ev.startTime)}
                </p>
              </div>
              <div className="col-span-9 flex flex-col gap-1.5 text-start">
                <h3 className={`font-serif text-3xl font-medium ${headingLH}`}>{ev.title}</h3>
                <p className="font-sans text-[10px] uppercase tracking-[0.16em]" style={{ color: palette.accent }}>
                  {props.formatDate(ev.dateIso)}
                </p>
                <p className="mt-1 font-serif text-base">{ev.venueName}</p>
                <p className="font-sans text-[11px] leading-relaxed" style={{ color: palette.inkMuted }}>{ev.address}</p>
                {ev.dressCode && (
                  <div className="mt-1">
                    <p className="font-sans text-[10px] uppercase tracking-[0.14em]" style={{ color: palette.inkMuted }}>{ev.dressCode}</p>
                    {capabilities.dressCodeSwatches && <DressCodeSwatches colors={ev.dressCodeColors} accentSoft={palette.accentSoft} />}
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={props.getDirectionsUrl(ev)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] shrink-0 items-center gap-1 whitespace-nowrap font-sans text-[10px] font-semibold uppercase tracking-[0.12em] underline underline-offset-4"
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
        <section className="flex flex-col gap-10 px-6 py-8">
          {capabilities.dayNightSlider && invitation.interactiveExtras.dayNightSlider && (
            <DayNightSlider accent={palette.accent} ink={palette.ink} dict={dict} subEvents={invitation.subEvents} />
          )}
          {capabilities.scratchCard && invitation.interactiveExtras.scratchCardText && (
            <ScratchRevealCard revealText={invitation.interactiveExtras.scratchCardText} accent={palette.accent} surface={palette.surface} ink={palette.ink} dict={dict} />
          )}
        </section>
      )}

      {showGallery && (
        <section className="px-6 py-8">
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
        <section className="px-6 py-8">
          <GoldDiamondDivider color={palette.accent} className="mb-6 mt-0" />
          <p className="mb-5 flex items-center justify-center gap-2 font-sans text-[10px] uppercase tracking-[0.26em]" style={{ color: palette.accent }}>
            <Heart className="h-3 w-3" /> {dict.blessingsWall}
          </p>
          {blessings.map((b) => (
            <blockquote key={b.id} className="mb-5 text-center last:mb-0">
              <p className="font-serif text-lg italic">“{b.message}”</p>
              <footer className="mt-1 font-sans text-[9px] uppercase tracking-[0.2em]" style={{ color: palette.accent }}>— {b.guestName}</footer>
            </blockquote>
          ))}
        </section>
      )}

      {/* 4. Tear-Off Perforated Reply Ticket RSVP */}
      {invitation.interactiveExtras.rsvpEnabled && (
        <section id="chapter-rsvp" className="scroll-mt-20 px-6 py-10">
          <RsvpStationeryForm rsvp={rsvp} palette={palette} dict={dict} songRequestEnabled={capabilities.songRequest} variant="ticket" />
        </section>
      )}

      {capabilities.travelConcierge && <TravelConciergeCard concierge={invitation.travelConcierge} palette={palette} dict={dict} />}
    </div>
  );
}
