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
import { ConstellationDivider, VerifiedVerseHeader } from './EditorialPrimitives';
import { RsvpStationeryForm } from './RsvpStationeryForm';
import { formatEventClock } from '@/lib/utils/eventDate';
import type { InnerLayoutProps } from './types';

const MICRO_STARS = [
  { x: '12%', y: '8%', s: 2 },
  { x: '84%', y: '14%', s: 2.5 },
  { x: '24%', y: '28%', s: 1.5 },
  { x: '76%', y: '34%', s: 2 },
  { x: '10%', y: '56%', s: 2 },
  { x: '90%', y: '62%', s: 1.5 },
  { x: '48%', y: '4%', s: 2 },
];

/**
 * ARCHETYPAL LAYOUT 6: Celestial Nocturne
 * Floating Art-Deco sunburst halo with twinkling micro-stars → luminous hairline ring
 * countdown → alternating left/right constellation-path timeline connected by dotted
 * gold line → matte velvet/parchment foil-sheen RSVP.
 */
export function CelestialNocturneLayout(props: InnerLayoutProps) {
  const { invitation, theme, capabilities, guestToName, verse, isRtl, dict, prefersReduced, countdown, blessings, isDemo, rsvp } = props;
  const { palette } = theme;
  const showGallery = !invitation.photoOptionalMode && invitation.galleryUrls.length > 0;
  const headingLH = isRtl ? 'leading-[2.0]' : 'leading-tight';

  return (
    <div className="relative z-10 flex flex-col overflow-hidden">
      {/* Subtle twinkling micro-stars */}
      {MICRO_STARS.map((st, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className="pointer-events-none absolute rounded-full"
          style={{ left: st.x, top: st.y, width: st.s, height: st.s, backgroundColor: palette.accent }}
          animate={prefersReduced ? { opacity: 0.55 } : { opacity: [0.25, 0.95, 0.25] }}
          transition={{ duration: 3.4 + (i % 3), repeat: Infinity, delay: i * 0.35 }}
        />
      ))}

      {/* 1. Art-Deco Sunburst Halo Hero (skipped when DepthParallaxHero renders) */}
      {!props.hasParallaxHero && (
      <section className="relative flex flex-col items-center gap-5 px-7 pb-12 pt-12 text-center">
        <svg
          aria-hidden="true"
          viewBox="0 0 320 320"
          className="pointer-events-none absolute top-4 h-72 w-72 opacity-25"
          fill="none"
        >
          <circle cx="160" cy="160" r="118" stroke={palette.accent} strokeWidth="0.9" />
          <circle cx="160" cy="160" r="136" stroke={palette.accent} strokeWidth="0.6" strokeDasharray="3 6" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <line
              key={deg}
              x1="160"
              y1="22"
              x2="160"
              y2="52"
              stroke={palette.accent}
              strokeWidth="0.8"
              transform={`rotate(${deg} 160 160)`}
            />
          ))}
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
            <div className="relative h-48 w-48 overflow-hidden rounded-full border" style={{ borderColor: palette.accent }}>
              <Image src={invitation.heroImageUrl} alt={invitation.hostNames} fill sizes="192px" className="object-cover" />
            </div>
          ) : (
            <MonogramCrest
              hostNames={invitation.hostNames}
              accent={palette.accent}
              surface={palette.surface}
              size={138}
              isRtl={isRtl}
              customMonogram={invitation.customMonogram}
              customMonogramUrl={invitation.customMonogramUrl}
              animateRing={Boolean(props.isOpen)}
            />
          )}

          <p className="font-sans text-[10px] font-medium uppercase tracking-[0.3em]" style={{ color: palette.accent }}>
            {invitation.eventCategory}
          </p>
          <h1 className={`font-serif text-[42px] font-medium ${headingLH}`}>{invitation.hostNames}</h1>
          <p className="max-w-[280px] font-serif text-base italic leading-relaxed" style={{ color: palette.inkMuted }}>
            {invitation.headline}
          </p>
          {invitation.greetingLine && (
            <span className="font-sans text-[10px] uppercase tracking-[0.22em]" style={{ color: palette.accent }}>
              {invitation.greetingLine}
            </span>
          )}
        </div>
      </section>
      )}

      {/* 2. Luminous Hairline Ring Countdown */}
      <section className="px-6 py-8 text-center">
        <ConstellationDivider color={palette.accent} className="mb-7 mt-0" />
        {countdown.started ? (
          <p className="font-serif text-2xl italic" style={{ color: palette.accent }}>
            {countdown.phase === 'past' ? dict.celebrationConcluded : dict.celebrationToday}
          </p>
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
                className="mx-auto flex h-[72px] w-[72px] flex-col items-center justify-center rounded-full border"
                style={{ borderColor: palette.accent }}
              >
                <span className="font-serif text-2xl font-light tabular-nums" style={{ color: palette.accent }}>
                  {String(item.val).padStart(2, '0')}
                </span>
                <span className="font-sans text-[8px] uppercase tracking-[0.14em]" style={{ color: palette.inkMuted }}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        )}
        <ConstellationDivider color={palette.accent} className="mb-0 mt-7" />
      </section>

      {/* 3. Alternating Left/Right Constellation Timeline (hidden when CR-34 deck renders) */}
      {props.afterCountdownSlot}
      {!props.skipInlineEvents && (
      <section id="chapter-events" className="scroll-mt-20 px-5 py-12">
        <p className="mb-8 text-center font-sans text-[10px] font-semibold uppercase tracking-[0.28em]" style={{ color: palette.accent }}>
          {dict.events}
        </p>
        <div className="relative flex flex-col gap-10">
          <span
            aria-hidden="true"
            className="absolute bottom-2 start-1/2 top-2 w-px -translate-x-1/2 border-s border-dotted"
            style={{ borderColor: palette.accent, opacity: 0.5 }}
          />
          {invitation.subEvents.map((ev, idx) => {
            const isEven = idx % 2 === 0;
            return (
              <div
                key={ev.id}
                className={`relative flex flex-col gap-1.5 w-[calc(50%-18px)] ${
                  isEven ? 'self-start text-end pe-1' : 'self-end text-start ps-1'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute top-2 h-2.5 w-2.5 rounded-full ${
                    isEven ? '-end-[23px]' : '-start-[23px]'
                  }`}
                  style={{ backgroundColor: palette.accent }}
                />
                <span className="whitespace-nowrap font-sans text-[9px] uppercase tracking-[0.14em]" style={{ color: palette.accent }}>
                  {formatEventClock(ev.startTime)}
                </span>
                <h3 className={`font-serif text-xl font-medium ${headingLH}`}>{ev.title}</h3>
                <p className="font-sans text-[10px]" style={{ color: palette.inkMuted }}>{props.formatDate(ev.dateIso)}</p>
                <p className="font-serif text-sm">{ev.venueName}</p>
                {capabilities.dressCodeSwatches && ev.dressCodeColors && (
                  <div className={`flex ${isEven ? 'justify-end' : 'justify-start'}`}>
                    <DressCodeSwatches colors={ev.dressCodeColors} accentSoft={palette.accentSoft} />
                  </div>
                )}
                <div className={`flex flex-wrap gap-2 pt-1 ${isEven ? 'justify-end' : 'justify-start'}`}>
                  <a
                    href={props.getDirectionsUrl(ev)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1 font-sans text-[9px] font-semibold uppercase tracking-[0.14em]"
                    style={{ color: palette.accent }}
                  >
                    <Navigation className="h-3 w-3" /> Map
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
              <div key={url} className="relative aspect-[4/5] overflow-hidden rounded-xl border" style={{ borderColor: palette.accentSoft }}>
                <Image src={url} alt={`${invitation.hostNames} ${idx + 1}`} fill sizes="180px" loading="lazy" className="object-cover" />
              </div>
            ))}
          </div>
        </section>
      )}

      {capabilities.blessingsWall && invitation.interactiveExtras.blessingsWallEnabled && blessings.length > 0 && (
        <section className="px-7 py-8 text-center">
          <p className="mb-5 flex items-center justify-center gap-2 font-sans text-[10px] uppercase tracking-[0.26em]" style={{ color: palette.accent }}>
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
          <RsvpStationeryForm rsvp={rsvp} palette={palette} dict={dict} songRequestEnabled={capabilities.songRequest} variant="velvet" />
        </section>
      )}

      {capabilities.travelConcierge && <TravelConciergeCard concierge={invitation.travelConcierge} palette={palette} dict={dict} />}
    </div>
  );
}
