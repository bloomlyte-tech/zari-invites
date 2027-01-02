'use client';

import Image from 'next/image';
import { Heart, Navigation } from 'lucide-react';
import { AddToCalendarButton } from '../AddToCalendarButton';
import { SacredHeaderMark } from '../SacredHeaderMark';
import { MonogramCrest } from '../MonogramCrest';
import { HeirloomPortraitFrame } from '../HeirloomPortraitFrame';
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
import { EditorialDateCrest } from '@/components/invitation/EditorialDateCrest';
import { RsvpStationeryForm } from './RsvpStationeryForm';
import { formatDisplayTimezone, formatEventClock } from '@/lib/utils/eventDate';
import type { InnerLayoutProps } from './types';

/**
 * ARCHETYPAL LAYOUT 2: Silk Folio
 * Jewel-toned silk canvas flanked by delicate woven zari side border strips →
 * oversized floating editorial italic serif countdown → horizontal swipeable silk
 * chapter cards with fabric dress-code swatches → royal farman gold-bordered RSVP.
 */
export function SilkFolioLayout(props: InnerLayoutProps) {
  const { invitation, theme, capabilities, guestToName, verse, isRtl, dict, countdown, blessings, isDemo, rsvp } = props;
  const { palette } = theme;
  const isNoir = theme.id === 'velvet-noir-soiree';
  const showGallery = !invitation.photoOptionalMode && invitation.galleryUrls.length > 0;
  const headingLH = isRtl ? 'leading-[2.0]' : 'leading-[1.08]';

  return (
    <div className="relative z-10 flex flex-col overflow-hidden">
      {/* Art-Deco twin diagonal GPU CSS spotlight rays for Velvet Noir Soirée (CR-27) */}
      {isNoir && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 left-0 z-0 h-[420px] w-full opacity-35"
            style={{
              background:
                'linear-gradient(125deg, rgba(226,195,121,0.34) 0%, transparent 48%), linear-gradient(235deg, rgba(139,38,53,0.42) 0%, transparent 50%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-4 z-0 h-[440px] rounded-t-[180px] border-x border-t opacity-45"
            style={{ borderColor: palette.accent }}
          />
        </>
      )}

      {/* Vertical woven zari side filigree strips */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 start-2 w-[3px] border-x opacity-45" style={{ borderColor: palette.accent }} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 end-2 w-[3px] border-x opacity-45" style={{ borderColor: palette.accent }} />

      {/* 1. Silk Hero Folio (skipped when DepthParallaxHero renders to prevent duplicate hero) */}
      {!props.hasParallaxHero && (
      <section className="relative z-10 flex flex-col items-center gap-5 px-8 pb-12 pt-12 text-center">
        <SacredHeaderMark header={invitation.sacredHeader} color={palette.accent} />
        <VerifiedVerseHeader verse={verse} accent={palette.accent} inkMuted={palette.inkMuted} isRtl={isRtl} />

        {capabilities.personalizedGreeting && guestToName && (
          <PersonalizedGreetingBanner guestName={guestToName} locale={props.locale} palette={palette} />
        )}
        {capabilities.voiceWelcome && (invitation.voiceNoteUrl || invitation.voiceWelcomeUrl) && (
          <VoiceWelcomePlayer url={invitation.voiceNoteUrl || invitation.voiceWelcomeUrl} palette={palette} dict={dict} />
        )}

        <GoldDiamondDivider color={palette.accent} className="my-1" />

        <p className="font-sans text-[10px] font-medium uppercase tracking-[0.3em]" style={{ color: palette.accent }}>
          {invitation.eventCategory}
        </p>

        {(() => {
          const crestFallback = (
            <MonogramCrest
              hostNames={invitation.hostNames}
              accent={palette.accent}
              surface={palette.surface}
              size={150}
              isRtl={isRtl}
              customMonogram={invitation.customMonogram}
              customMonogramUrl={invitation.customMonogramUrl}
              animateRing={Boolean(props.isOpen)}
            />
          );

          if (!invitation.photoOptionalMode && invitation.heroImageUrl) {
            return (
              <div className="relative h-56 w-44 overflow-hidden border p-1.5" style={{ borderColor: palette.accent }}>
                <div className="relative h-full w-full overflow-hidden">
                  <Image src={invitation.heroImageUrl} alt={invitation.hostNames} fill sizes="176px" className="object-cover" />
                </div>
              </div>
            );
          }

          if (props.isDemo && theme.demoCouplePhoto) {
            return (
              <HeirloomPortraitFrame
                src={theme.demoCouplePhoto}
                alt={theme.demoCouplePhotoAlt ?? invitation.hostNames}
                objectPosition={theme.demoCouplePhotoPosition ?? '50% 18%'}
                accent={palette.accent}
                accentSoft={palette.accentSoft}
                widthPx={160}
                fallback={crestFallback}
              />
            );
          }

          return crestFallback;
        })()}

        <h1 className={`font-serif text-[44px] font-medium italic ${headingLH}`} style={{ color: palette.ink }}>
          {invitation.hostNames}
        </h1>
        <p className="max-w-[290px] font-serif text-base leading-relaxed" style={{ color: palette.inkMuted }}>
          {invitation.headline}
        </p>
        {invitation.greetingLine && (
          <span className="font-sans text-[10px] uppercase tracking-[0.22em]" style={{ color: palette.accent }}>
            {invitation.greetingLine}
          </span>
        )}
        {isNoir && invitation.subEvents[0] && (
          <EditorialDateCrest
            dateIso={invitation.subEvents[0].dateIso}
            startTime={invitation.subEvents[0].startTime}
            accent={palette.accent}
            accentSoft={palette.accentSoft}
            ink={palette.ink}
            inkMuted={palette.inkMuted}
            locale={props.locale}
          />
        )}
      </section>
      )}
      {props.hasParallaxHero && isNoir && invitation.subEvents[0] && (
        <div className="relative z-10 flex justify-center px-8 pb-8">
          <EditorialDateCrest
            dateIso={invitation.subEvents[0].dateIso}
            startTime={invitation.subEvents[0].startTime}
            accent={palette.accent}
            accentSoft={palette.accentSoft}
            ink={palette.ink}
            inkMuted={palette.inkMuted}
            locale={props.locale}
          />
        </div>
      )}

      {/* 2. Oversized Floating Italic Serif Countdown */}
      <section className="border-y px-6 py-10 text-center" style={{ borderColor: palette.accentSoft }}>
        {countdown.started ? (
          <p className="font-serif text-2xl italic" style={{ color: palette.accent }}>
            {countdown.phase === 'past' ? dict.celebrationConcluded : dict.celebrationToday}
          </p>
        ) : (
          <div className="grid grid-cols-4 gap-1">
            {[
              { label: dict.days, val: countdown.days },
              { label: dict.hours, val: countdown.hours },
              { label: dict.mins, val: countdown.mins },
              { label: dict.secs, val: countdown.secs },
            ].map((item) => (
              <div key={item.label} className="flex flex-col items-center">
                <span className="font-serif text-[42px] font-light italic leading-none tabular-nums" style={{ color: palette.accent }}>
                  {String(item.val).padStart(2, '0')}
                </span>
                <span className="mt-2 font-sans text-[9px] uppercase tracking-[0.2em]" style={{ color: palette.inkMuted }}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        )}
        <p className="mt-4 font-sans text-[9px] uppercase tracking-[0.2em]" style={{ color: palette.inkMuted, opacity: 0.72 }}>
          {formatDisplayTimezone(invitation.timezone)}
        </p>
      </section>

      {/* 3. Horizontal Swipeable Silk Chapter Cards */}
      {props.afterCountdownSlot}
      {!props.skipInlineEvents && (
      <section id="chapter-events" className="scroll-mt-20 py-12">
        <div className="mb-5 flex items-center justify-between px-7">
          <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.26em]" style={{ color: palette.accent }}>
            {dict.events}
          </p>
          <span className="font-sans text-[9px] uppercase tracking-[0.18em]" style={{ color: palette.inkMuted }}>
            {dict.swipeHint}
          </span>
        </div>

        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3">
          {invitation.subEvents.map((ev, idx) => (
            <div
              key={ev.id}
              className="flex w-[84%] min-w-0 shrink-0 snap-center flex-col justify-between gap-4 border px-4 py-5 text-start"
              style={{ borderColor: palette.accent, backgroundColor: palette.surfaceAlt }}
            >
              <div className="flex min-w-0 flex-col gap-2">
                <span className="font-sans text-[9px] uppercase tracking-[0.24em]" style={{ color: palette.accent }}>
                  {dict.chapter} 0{idx + 1} · <span className="whitespace-nowrap">{formatEventClock(ev.startTime)}</span>
                </span>
                <h3 className={`min-w-0 break-words font-serif text-3xl font-medium italic ${headingLH}`}>{ev.title}</h3>
                <p className="font-sans text-[11px]" style={{ color: palette.accent }}>
                  {props.formatDate(ev.dateIso)}
                </p>
              </div>

              <div className="min-w-0 border-t pt-3" style={{ borderColor: palette.accentSoft }}>
                <p className="break-words font-serif text-base">{ev.venueName}</p>
                <p className="mt-0.5 break-words font-sans text-[11px] leading-relaxed" style={{ color: palette.inkMuted }}>
                  {ev.address}
                </p>
                {ev.dressCode && (
                  <div className="mt-3 min-w-0">
                    <p className="break-words font-sans text-[10px] uppercase tracking-[0.16em]" style={{ color: palette.inkMuted }}>
                      {ev.dressCode}
                    </p>
                    {capabilities.dressCodeSwatches && <DressCodeSwatches colors={ev.dressCodeColors} accentSoft={palette.accentSoft} />}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={props.getDirectionsUrl(ev)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap font-sans text-[10px] font-semibold uppercase tracking-[0.12em] underline underline-offset-4"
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
          <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2">
            {invitation.galleryUrls.map((url, idx) => (
              <div key={url} className="relative aspect-[3/4] w-[72%] shrink-0 snap-center overflow-hidden border" style={{ borderColor: palette.accent }}>
                <Image src={url} alt={`${invitation.hostNames} ${idx + 1}`} fill sizes="260px" loading="lazy" className="object-cover" />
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
            <blockquote key={b.id} className="mb-6 last:mb-0">
              <p className="font-serif text-lg italic leading-relaxed">“{b.message}”</p>
              <footer className="mt-1 font-sans text-[9px] uppercase tracking-[0.22em]" style={{ color: palette.accent }}>— {b.guestName}</footer>
            </blockquote>
          ))}
        </section>
      )}

      {invitation.interactiveExtras.rsvpEnabled && (
        <section id="chapter-rsvp" className="scroll-mt-20 px-7 py-10">
          <RsvpStationeryForm rsvp={rsvp} palette={palette} dict={dict} songRequestEnabled={capabilities.songRequest} variant="farman" />
        </section>
      )}

      {capabilities.travelConcierge && <TravelConciergeCard concierge={invitation.travelConcierge} palette={palette} dict={dict} />}
    </div>
  );
}
