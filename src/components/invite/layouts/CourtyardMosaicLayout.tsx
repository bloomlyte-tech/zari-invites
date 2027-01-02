'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Heart, MapPin, Moon, Navigation, Sun } from 'lucide-react';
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
import { BotanicalHairlineDivider, GoldDiamondDivider, VerifiedVerseHeader } from './EditorialPrimitives';
import { EditorialDateCrest } from '@/components/invitation/EditorialDateCrest';
import { RsvpStationeryForm } from './RsvpStationeryForm';
import { formatEventClock } from '@/lib/utils/eventDate';
import type { InnerLayoutProps } from './types';

/**
 * ARCHETYPAL LAYOUT 3: Courtyard Mosaic
 * Enhanced specifically for `mughal-jaali` (CR-26): strictly non-figurative
 * backlit geometric 8-point jaali lattice shadow, scalloped Mughal arch hairline
 * event cards w/ antique-gold corner diamonds, and Evening Glow courtyard toggle.
 */
export function CourtyardMosaicLayout(props: InnerLayoutProps) {
  const {
    invitation,
    theme,
    capabilities,
    guestToName,
    verse,
    isRtl,
    dict,
    countdown,
    blessings,
    isDemo,
    rsvp,
    activeChapter = 'all',
  } = props;
  const { palette } = theme;
  const isJaali = theme.id === 'mughal-jaali';
  const isDeccan = theme.id === 'noor-e-deccan-pavilion';
  const isGulbahar = theme.id === 'gulbahar-velvet-seal';
  const [eveningGlow, setEveningGlow] = useState(false);
  const showGallery = !invitation.photoOptionalMode && invitation.galleryUrls.length > 0;
  const headingLH = isRtl ? 'leading-[2.0]' : 'leading-tight';

  const showCover = activeChapter === 'all' || activeChapter === 'cover';
  const showEvents = activeChapter === 'all' || activeChapter === 'events';
  const showExtras = activeChapter === 'all' || activeChapter === 'extras';
  const showRsvp = activeChapter === 'all' || activeChapter === 'rsvp';
  const panelMinH = activeChapter === 'all' ? '' : 'min-h-[75dvh]';

  return (
    <div
      className="relative z-10 flex flex-col transition-colors duration-700"
      style={
        isJaali && eveningGlow
          ? {
              background:
                'radial-gradient(circle at 12% 18%, rgba(223,185,98,0.18) 0%, transparent 40%), radial-gradient(circle at 88% 82%, rgba(223,185,98,0.16) 0%, transparent 42%), rgba(4, 24, 18, 0.72)',
            }
          : undefined
      }
    >
      {/* Subtle non-figurative geometric 8-point jaali lattice shadow overlay for Mughal Jaali */}
      {isJaali && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 opacity-[0.12] transition-opacity duration-700"
          style={{
            opacity: eveningGlow ? 0.2 : 0.1,
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Cg fill='none' stroke='%23DFB962' stroke-width='0.9'%3E%3Cpolygon points='32,4 40,24 60,32 40,40 32,60 24,40 4,32 24,24'/%3E%3Ccircle cx='32' cy='32' r='8'/%3E%3C/g%3E%3C/svg%3E")`,
            backgroundSize: '64px 64px',
          }}
        />
      )}

      {/* Subtle non-figurative brass fanoos lantern glow & dusk horizon shimmer for Noor-e-Deccan Pavilion */}
      {isDeccan && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-0 h-64 opacity-70"
            style={{
              background:
                'radial-gradient(circle at 18% 12%, rgba(223,185,98,0.22) 0%, transparent 42%), radial-gradient(circle at 82% 12%, rgba(223,185,98,0.2) 0%, transparent 42%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-36 z-0 h-px animate-pulse opacity-65"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(200,162,74,0.65) 50%, transparent 100%)',
            }}
          />
        </>
      )}

      {/* Layered blush, champagne & warm ivory watercolor washes + dusk reflecting pool (CR-30) */}
      {isGulbahar && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0"
            style={{
              background:
                'radial-gradient(circle at 15% 18%, rgba(217,167,160,0.28) 0%, transparent 45%), radial-gradient(circle at 86% 42%, rgba(200,162,74,0.16) 0%, transparent 46%), radial-gradient(circle at 22% 78%, rgba(111,127,108,0.12) 0%, transparent 44%), linear-gradient(180deg, #FAF3E9 0%, #F7EAE2 52%, #FAF3E9 100%)',
            }}
          />
          {/* Gently drifting Damascus rose petals (pure CSS circles/ovals, non-figurative) */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute start-6 top-20 z-0 h-3 w-2 animate-pulse rounded-full bg-[#D9A7A0]/55"
            style={{ transform: 'rotate(28deg)', animationDuration: '4.2s' }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute end-9 top-44 z-0 h-2.5 w-2 animate-pulse rounded-full bg-[#D9A7A0]/45"
            style={{ transform: 'rotate(-24deg)', animationDuration: '5.1s' }}
          />
        </>
      )}

      {/* 1. COVER — Courtyard Vignette Hero */}
      {showCover && (
        <section
          className={`relative z-10 mx-5 mt-5 border px-6 py-10 text-center ${panelMinH} ${
            isJaali || isDeccan
              ? 'rounded-t-[72px] rounded-b-lg'
              : isGulbahar
                ? 'overflow-hidden rounded-t-[160px] rounded-b-xl pt-12'
                : ''
          }`}
          style={{
            borderColor: isGulbahar ? 'rgba(200,162,74,0.58)' : palette.accentSoft,
            backgroundColor:
              isJaali && eveningGlow
                ? 'rgba(6, 36, 27, 0.55)'
                : isGulbahar
                  ? 'rgba(250, 243, 233, 0.72)'
                  : undefined,
          }}
        >
          {/* Cusped Horseshoe Islamic Arch & Blush-Rose / Sage Botanical Corner Accents (CR-30) */}
          {isGulbahar && (
            <>
              <svg
                aria-hidden="true"
                viewBox="0 0 360 440"
                className="pointer-events-none absolute inset-x-2 top-2 h-[96%] w-[calc(100%-1rem)] opacity-75"
                fill="none"
                preserveAspectRatio="none"
              >
                <path
                  d="M22 430 L22 184 C22 118 68 82 112 62 C142 48 164 26 180 12 C196 26 218 48 248 62 C292 82 338 118 338 184 L338 430"
                  stroke="#C8A24A"
                  strokeWidth="1.2"
                />
                <path
                  d="M32 430 L32 190 C32 128 74 92 118 72 C148 58 166 38 180 26 C194 38 212 58 242 72 C286 92 328 128 328 190 L328 430"
                  stroke="#D9A7A0"
                  strokeWidth="0.7"
                />
                {/* Dusk reflecting-pool geometric water-ripple horizon */}
                <line x1="68" y1="382" x2="292" y2="382" stroke="#C8A24A" strokeWidth="0.7" opacity="0.55" />
                <line x1="104" y1="392" x2="256" y2="392" stroke="#D9A7A0" strokeWidth="0.6" opacity="0.55" />
                <line x1="138" y1="402" x2="222" y2="402" stroke="#6F7F6C" strokeWidth="0.6" opacity="0.45" />
              </svg>
              {/* Subtle blush-rose & muted sage botanical corner sprigs */}
              <svg
                aria-hidden="true"
                viewBox="0 0 80 80"
                className="pointer-events-none absolute start-2 top-6 h-16 w-16 opacity-70"
                fill="none"
              >
                <path d="M8 70 C18 44 38 22 66 12" stroke="#6F7F6C" strokeWidth="1.1" />
                <circle cx="28" cy="40" r="6" fill="#D9A7A0" opacity="0.65" />
                <circle cx="44" cy="24" r="4.5" fill="#D9A7A0" opacity="0.5" />
                <path d="M22 50 C14 48 12 40 20 38" stroke="#6F7F6C" strokeWidth="0.9" />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 80 80"
                className="pointer-events-none absolute end-2 top-6 h-16 w-16 -scale-x-100 opacity-70"
                fill="none"
              >
                <path d="M8 70 C18 44 38 22 66 12" stroke="#6F7F6C" strokeWidth="1.1" />
                <circle cx="28" cy="40" r="6" fill="#D9A7A0" opacity="0.65" />
                <circle cx="44" cy="24" r="4.5" fill="#D9A7A0" opacity="0.5" />
                <path d="M22 50 C14 48 12 40 20 38" stroke="#6F7F6C" strokeWidth="0.9" />
              </svg>
              {/* Subtle animated dusk pool shimmer bar */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-16 bottom-12 h-2 animate-pulse rounded-full opacity-45"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(200,162,74,0.45) 35%, rgba(217,167,160,0.48) 65%, transparent 100%)',
                }}
              />
            </>
          )}
          {/* 4 Geometric corner tile brackets / antique-gold diamonds */}
          {['start-0 top-0', 'end-0 top-0', 'start-0 bottom-0', 'end-0 bottom-0'].map((pos, i) => (
            <svg
              key={pos}
              aria-hidden="true"
              width="22"
              height="22"
              viewBox="0 0 22 22"
              className={`pointer-events-none absolute ${pos} ${isJaali && i < 2 ? 'hidden' : ''}`}
              style={{
                transform: i === 1 ? 'scaleX(-1)' : i === 2 ? 'scaleY(-1)' : i === 3 ? 'scale(-1)' : undefined,
              }}
            >
              <path d="M1 21V1H21" stroke={palette.accent} strokeWidth="2" fill="none" />
              <rect x="4" y="4" width="6" height="6" stroke={palette.accent} strokeWidth="0.9" fill="none" opacity="0.7" />
            </svg>
          ))}

          {/* Mughal Jaali Evening Glow Ambience Toggle */}
          {isJaali && (
            <button
              type="button"
              onClick={() => setEveningGlow((p) => !p)}
              className="mx-auto mb-5 inline-flex min-h-[36px] touch-manipulation items-center gap-1.5 rounded-full border border-[#DFB962]/45 bg-[#07271E]/85 px-3.5 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-[#F2D88F] transition-colors hover:border-[#F2D88F]"
            >
              {eveningGlow ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
              <span>{eveningGlow ? dict.nightView : dict.dayView}</span>
            </button>
          )}

          <div className="flex flex-col items-center gap-4">
            {!props.hasParallaxHero && (
              <>
                <SacredHeaderMark header={invitation.sacredHeader} color={palette.accent} />
                <VerifiedVerseHeader verse={verse} accent={palette.accent} inkMuted={palette.inkMuted} isRtl={isRtl} />

                {capabilities.personalizedGreeting && guestToName && (
                  <PersonalizedGreetingBanner guestName={guestToName} locale={props.locale} palette={palette} />
                )}
                {capabilities.voiceWelcome && (invitation.voiceNoteUrl || invitation.voiceWelcomeUrl) && (
                  <VoiceWelcomePlayer url={invitation.voiceNoteUrl || invitation.voiceWelcomeUrl} palette={palette} dict={dict} />
                )}

                {!invitation.photoOptionalMode && invitation.heroImageUrl ? (
                  <div className="relative h-48 w-48 overflow-hidden rounded-full border-2 p-1" style={{ borderColor: palette.accent }}>
                    <div className="relative h-full w-full overflow-hidden rounded-full">
                      <Image src={invitation.heroImageUrl} alt={invitation.hostNames} fill sizes="192px" className="object-cover" />
                    </div>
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

                <p className="font-sans text-[10px] font-medium uppercase tracking-[0.26em]" style={{ color: palette.accent }}>
                  {invitation.eventCategory}
                </p>
                <h1 className={`font-serif text-4xl font-medium ${headingLH}`}>{invitation.hostNames}</h1>
                <p className="max-w-[270px] font-serif text-base italic leading-relaxed" style={{ color: palette.inkMuted }}>
                  {invitation.headline}
                </p>
              </>
            )}
            {(isDeccan || isGulbahar) && invitation.subEvents[0] && (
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
          </div>

          {/* Circular Double-Bordered Medallion Countdown Dials */}
          <div className="mt-8 text-center">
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
                    className="mx-auto flex h-[68px] w-[68px] flex-col items-center justify-center rounded-full border outline outline-1 -outline-offset-4"
                    style={{ borderColor: palette.accent, outlineColor: palette.accentSoft }}
                  >
                    <span className="font-serif text-xl font-medium leading-none tabular-nums" style={{ color: palette.accent }}>
                      {String(item.val).padStart(2, '0')}
                    </span>
                    <span className="mt-1 font-sans text-[8px] uppercase tracking-[0.12em]" style={{ color: palette.inkMuted }}>
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
            {isJaali ? (
              <GoldDiamondDivider color={palette.accent} className="mb-0 mt-7" />
            ) : (
              <BotanicalHairlineDivider color={palette.accent} className="mb-0 mt-7" />
            )}
          </div>
        </section>
      )}

      {/* 2. EVENTS — Scalloped Mughal Arch Cards / Postcard Stack (hidden when CR-34 deck renders) */}
      {props.afterCountdownSlot}
      {showEvents && !props.skipInlineEvents && (
        <section id="chapter-events" className={`relative z-10 flex flex-col gap-5 px-5 py-8 ${panelMinH}`}>
          <p className="text-center font-sans text-[10px] font-semibold uppercase tracking-[0.26em]" style={{ color: palette.accent }}>
            {dict.events}
          </p>

          {invitation.subEvents.map((ev) => (
            <article
              key={ev.id}
              className={`relative flex flex-col gap-3 border p-5 text-start transition-colors duration-500 ${
                isJaali ? 'rounded-t-[44px] rounded-b-lg pt-8 outline outline-1 -outline-offset-[6px]' : 'rounded-sm'
              }`}
              style={{
                backgroundColor: isJaali && eveningGlow ? 'rgba(9, 48, 37, 0.88)' : palette.surfaceAlt,
                borderColor: isJaali ? palette.accent : palette.accentSoft,
                outlineColor: isJaali ? palette.accentSoft : undefined,
              }}
            >
              {isJaali && (
                <svg
                  aria-hidden="true"
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  className="mx-auto -mt-4 mb-1 opacity-85"
                >
                  <polygon points="6,0 12,6 6,12 0,6" fill={palette.accent} />
                </svg>
              )}

              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-sans text-[10px] uppercase tracking-[0.18em]" style={{ color: palette.accent }}>
                    {props.formatDate(ev.dateIso)}
                  </p>
                  <h3 className={`mt-0.5 break-words font-serif text-2xl font-medium ${headingLH}`}>{ev.title}</h3>
                  <p className="mt-1 font-sans text-xs" style={{ color: palette.inkMuted }}>
                    <span className="whitespace-nowrap">{formatEventClock(ev.startTime)}</span>
                    {ev.endTime ? <> – <span className="whitespace-nowrap">{formatEventClock(ev.endTime)}</span></> : ''}
                  </p>
                </div>
                <a
                  href={props.getDirectionsUrl(ev)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[58px] min-w-[58px] shrink-0 flex-col items-center justify-center gap-1 border border-dotted p-1.5 text-center font-sans text-[8px] font-semibold uppercase tracking-[0.1em]"
                  style={{ borderColor: palette.accent, color: palette.accent }}
                >
                  <MapPin className="h-3.5 w-3.5" />
                  Map
                </a>
              </div>

              <div className="min-w-0 border-t pt-3" style={{ borderColor: palette.accentSoft }}>
                <p className="break-words font-serif text-base">{ev.venueName}</p>
                <p className="break-words font-sans text-[11px] leading-relaxed" style={{ color: palette.inkMuted }}>{ev.address}</p>
                {ev.dressCode && (
                  <div className="mt-2">
                    <p className="font-sans text-[10px] uppercase tracking-[0.14em]" style={{ color: palette.inkMuted }}>{ev.dressCode}</p>
                    {capabilities.dressCodeSwatches && <DressCodeSwatches colors={ev.dressCodeColors} accentSoft={palette.accentSoft} />}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={props.getDirectionsUrl(ev)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-1 whitespace-nowrap font-sans text-[10px] font-semibold uppercase tracking-[0.12em]"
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
            </article>
          ))}
        </section>
      )}

      {/* 3. EXTRAS — Blessings, Story, Ambience, Scratch, Gallery */}
      {showExtras && (
        <div className={`relative z-10 scroll-mt-20 flex flex-col ${panelMinH}`}>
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
        </div>
      )}

      {/* 4. RSVP & Travel Concierge */}
      {showRsvp && (
        <div id="chapter-rsvp" className={`relative z-10 scroll-mt-20 flex flex-col ${panelMinH}`}>
          {invitation.interactiveExtras.rsvpEnabled && (
            <section className="px-5 py-10">
              <RsvpStationeryForm rsvp={rsvp} palette={palette} dict={dict} songRequestEnabled={capabilities.songRequest} variant="postcard" />
            </section>
          )}

          {capabilities.travelConcierge && <TravelConciergeCard concierge={invitation.travelConcierge} palette={palette} dict={dict} />}
        </div>
      )}
    </div>
  );
}
