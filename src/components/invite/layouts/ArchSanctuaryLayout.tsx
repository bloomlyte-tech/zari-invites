'use client';

import Image from 'next/image';
import { motion } from 'motion/react';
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
import { formatDisplayTimezone, formatEventClock } from '@/lib/utils/eventDate';
import type { InnerLayoutProps } from './types';

/**
 * ARCHETYPAL LAYOUT 1: Arch Sanctuary
 * Full-bleed cusped palace/temple SVG arch hero → carved pill countdown numerals
 * with diamond dividers → vertical gold-thread pillar timeline → archway RSVP card.
 */
export function ArchSanctuaryLayout(props: InnerLayoutProps) {
  const { invitation, theme, capabilities, guestToName, verse, isRtl, dict, prefersReduced, countdown, blessings, isDemo, rsvp } = props;
  const { palette } = theme;
  const showGallery = !invitation.photoOptionalMode && invitation.galleryUrls.length > 0;
  const headingLH = isRtl ? 'leading-[2.0]' : 'leading-[1.12]';

  return (
    <div className="relative z-10 flex flex-col">
      {/* 1. Full-Bleed Cusped Palace Arch Hero (skipped when DepthParallaxHero renders) */}
      {!props.hasParallaxHero && (
      <section className="relative flex flex-col items-center gap-5 overflow-hidden px-6 pb-12 pt-10 text-center">
        <svg
          aria-hidden="true"
          viewBox="0 0 380 480"
          className="pointer-events-none absolute inset-x-4 top-2 h-[96%] w-[calc(100%-2rem)]"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M14 472 L14 176 C14 118 76 92 126 56 C158 34 174 16 190 6 C206 16 222 34 254 56 C304 92 366 118 366 176 L366 472"
            stroke={palette.accent}
            strokeWidth="1.5"
            opacity="0.7"
          />
          <path
            d="M24 472 L24 182 C24 128 84 102 132 68 C160 48 176 30 190 20 C204 30 220 48 248 68 C296 102 356 128 356 182 L356 472"
            stroke={palette.accent}
            strokeWidth="0.7"
            opacity="0.4"
          />
        </svg>

        <div className="relative z-10 flex flex-col items-center gap-4 pt-6">
          <SacredHeaderMark header={invitation.sacredHeader} color={palette.accent} />
          <VerifiedVerseHeader verse={verse} accent={palette.accent} inkMuted={palette.inkMuted} isRtl={isRtl} />

          {capabilities.personalizedGreeting && guestToName && (
            <PersonalizedGreetingBanner guestName={guestToName} locale={props.locale} palette={palette} />
          )}
          {capabilities.voiceWelcome && (invitation.voiceNoteUrl || invitation.voiceWelcomeUrl) && (
            <VoiceWelcomePlayer url={invitation.voiceNoteUrl || invitation.voiceWelcomeUrl} palette={palette} dict={dict} />
          )}

          {!invitation.photoOptionalMode && invitation.heroImageUrl ? (
            <div className="relative h-52 w-40 overflow-hidden rounded-t-full border" style={{ borderColor: palette.accent }}>
              <Image src={invitation.heroImageUrl} alt={invitation.hostNames} fill sizes="160px" className="object-cover" />
            </div>
          ) : (
            <MonogramCrest
              hostNames={invitation.hostNames}
              accent={palette.accent}
              surface={palette.surface}
              size={136}
              isRtl={isRtl}
              customMonogram={invitation.customMonogram}
              customMonogramUrl={invitation.customMonogramUrl}
              animateRing={Boolean(props.isOpen)}
            />
          )}

          <p className="font-sans text-[10px] font-medium uppercase tracking-[0.28em]" style={{ color: palette.accent }}>
            {invitation.eventCategory}
          </p>
          <h1 className={`font-serif text-[40px] font-medium ${headingLH}`} style={{ color: palette.ink }}>
            {invitation.hostNames}
          </h1>
          <p className="max-w-[280px] font-serif text-base italic leading-relaxed" style={{ color: palette.inkMuted }}>
            {invitation.headline}
          </p>
          {invitation.greetingLine && (
            <p className="font-sans text-[10px] uppercase tracking-[0.22em]" style={{ color: palette.accent }}>
              {invitation.greetingLine}
            </p>
          )}
        </div>
      </section>
      )}

      {/* 2. Carved Pill Numerals Countdown w/ Diamond Dividers */}
      <section className="px-6 py-8 text-center">
        <GoldDiamondDivider color={palette.accent} className="mb-7 mt-0" />
        {countdown.started ? (
          <p className="font-serif text-2xl italic" style={{ color: palette.accent }}>
            {countdown.phase === 'past' ? dict.celebrationConcluded : dict.celebrationToday}
          </p>
        ) : (
          <div className="flex items-center justify-center gap-2.5">
            {[
              { label: dict.days, val: countdown.days },
              { label: dict.hours, val: countdown.hours },
              { label: dict.mins, val: countdown.mins },
              { label: dict.secs, val: countdown.secs },
            ].map((item, idx) => (
              <div key={item.label} className="flex items-center gap-2.5">
                <div className="flex min-w-[54px] flex-col items-center rounded-full border py-3" style={{ borderColor: palette.accentSoft }}>
                  <span className="font-serif text-2xl font-medium tabular-nums" style={{ color: palette.accent }}>
                    {String(item.val).padStart(2, '0')}
                  </span>
                  <span className="font-sans text-[8px] uppercase tracking-[0.18em]" style={{ color: palette.inkMuted }}>
                    {item.label}
                  </span>
                </div>
                {idx < 3 && <span className="text-[10px]" style={{ color: palette.accent }}>◆</span>}
              </div>
            ))}
          </div>
        )}
        <p className="mt-4 font-sans text-[9px] uppercase tracking-[0.2em]" style={{ color: palette.inkMuted, opacity: 0.72 }}>
          {dict.timezoneNote} · {formatDisplayTimezone(invitation.timezone)}
        </p>
        <GoldDiamondDivider color={palette.accent} className="mb-0 mt-7" />
      </section>

      {/* 3. Vertical Gold-Thread Pillar Timeline (hidden when EventsShowcaseModule renders CR-34 deck) */}
      {props.afterCountdownSlot}
      {!props.skipInlineEvents && (
      <section id="chapter-events" className="scroll-mt-20 px-7 py-10">
        <p className="mb-8 text-center font-sans text-[10px] font-semibold uppercase tracking-[0.28em]" style={{ color: palette.accent }}>
          {dict.events}
        </p>
        <div className="relative flex flex-col gap-10 ps-7">
          <span
            aria-hidden="true"
            className="absolute bottom-2 start-2 top-2 w-px"
            style={{ backgroundColor: palette.accent, opacity: 0.45 }}
          />
          {invitation.subEvents.map((ev) => {
            const embed = props.getEmbedSrc(ev);
            return (
              <motion.div
                key={ev.id}
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.5 }}
                className="relative flex flex-col gap-2 text-start"
              >
                <span
                  aria-hidden="true"
                  className="absolute -start-[24px] top-2 h-2.5 w-2.5 rotate-45 border"
                  style={{ backgroundColor: palette.surface, borderColor: palette.accent }}
                />
                <span className="font-sans text-[10px] uppercase tracking-[0.18em]" style={{ color: palette.accent }}>
                  {props.formatDate(ev.dateIso)} ·{' '}
                  <span className="whitespace-nowrap">{formatEventClock(ev.startTime)}</span>
                  {ev.endTime ? <> – <span className="whitespace-nowrap">{formatEventClock(ev.endTime)}</span></> : ''}
                </span>
                <h3 className={`font-serif text-3xl font-medium ${headingLH}`}>{ev.title}</h3>
                <p className="font-serif text-base" style={{ color: palette.ink }}>{ev.venueName}</p>
                <p className="font-sans text-[11px] leading-relaxed" style={{ color: palette.inkMuted }}>{ev.address}</p>
                {ev.dressCode && (
                  <div className="pt-1">
                    <p className="font-sans text-[10px] uppercase tracking-[0.16em]" style={{ color: palette.inkMuted }}>
                      {dict.dressCode}: {ev.dressCode}
                    </p>
                    {capabilities.dressCodeSwatches && <DressCodeSwatches colors={ev.dressCodeColors} accentSoft={palette.accentSoft} />}
                  </div>
                )}
                {embed && (
                  <div className="mt-2 overflow-hidden rounded-lg border" style={{ borderColor: palette.accentSoft }}>
                    <iframe title={ev.venueName} src={embed} loading="lazy" className="h-36 w-full border-0" />
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={props.getDirectionsUrl(ev)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap border-b font-sans text-[10px] font-semibold uppercase tracking-[0.12em]"
                    style={{ borderColor: palette.accent, color: palette.accent }}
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
              </motion.div>
            );
          })}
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
              <div key={url} className="relative aspect-[4/5] overflow-hidden rounded-t-full border" style={{ borderColor: palette.accentSoft }}>
                <Image src={url} alt={`${invitation.hostNames} ${idx + 1}`} fill sizes="190px" loading="lazy" className="object-cover" />
              </div>
            ))}
          </div>
        </section>
      )}

      {capabilities.blessingsWall && invitation.interactiveExtras.blessingsWallEnabled && blessings.length > 0 && (
        <section className="px-7 py-10">
          <p className="mb-6 flex items-center justify-center gap-2 font-sans text-[10px] uppercase tracking-[0.26em]" style={{ color: palette.accent }}>
            <Heart className="h-3 w-3" /> {dict.blessingsWall}
          </p>
          <div className="flex flex-col gap-6 divide-y" style={{ borderColor: palette.accentSoft }}>
            {blessings.map((b) => (
              <blockquote key={b.id} className="pt-5 text-center first:pt-0">
                <p className="font-serif text-base italic leading-relaxed">“{b.message}”</p>
                <footer className="mt-1.5 font-sans text-[9px] uppercase tracking-[0.2em]" style={{ color: palette.accent }}>— {b.guestName}</footer>
              </blockquote>
            ))}
          </div>
        </section>
      )}

      {invitation.interactiveExtras.rsvpEnabled && (
        <section id="chapter-rsvp" className="scroll-mt-20 px-5 py-10">
          <RsvpStationeryForm rsvp={rsvp} palette={palette} dict={dict} songRequestEnabled={capabilities.songRequest} variant="arch" />
        </section>
      )}

      {capabilities.travelConcierge && <TravelConciergeCard concierge={invitation.travelConcierge} palette={palette} dict={dict} />}
    </div>
  );
}
