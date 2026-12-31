'use client';

import { useState } from 'react';
import Image from 'next/image';
import { CalendarPlus, Heart, MapPin, Moon, Navigation, Sun } from 'lucide-react';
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

      {/* 1. COVER — Courtyard Vignette Hero */}
      {showCover && (
        <section
          id="chapter-cover"
          className={`relative z-10 mx-5 mt-5 border px-6 py-10 text-center ${panelMinH} ${
            isJaali || isDeccan ? 'rounded-t-[72px] rounded-b-lg' : ''
          }`}
          style={{
            borderColor: palette.accentSoft,
            backgroundColor: isJaali && eveningGlow ? 'rgba(6, 36, 27, 0.55)' : undefined,
          }}
        >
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
              />
            )}

            <p className="font-sans text-[10px] font-medium uppercase tracking-[0.26em]" style={{ color: palette.accent }}>
              {invitation.eventCategory}
            </p>
            <h1 className={`font-serif text-4xl font-medium ${headingLH}`}>{invitation.hostNames}</h1>
            <p className="max-w-[270px] font-serif text-base italic leading-relaxed" style={{ color: palette.inkMuted }}>
              {invitation.headline}
            </p>
            {isDeccan && invitation.subEvents[0] && (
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

      {/* 2. EVENTS — Scalloped Mughal Arch Cards / Postcard Stack */}
      {showEvents && (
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
                    {ev.startTime}{ev.endTime ? ` – ${ev.endTime}` : ''}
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
      )}

      {/* 3. EXTRAS — Blessings, Story, Ambience, Scratch, Gallery */}
      {showExtras && (
        <div id="chapter-extras" className={`relative z-10 flex flex-col ${panelMinH}`}>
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
        </div>
      )}

      {/* 4. RSVP & Travel Concierge */}
      {showRsvp && (
        <div id="chapter-rsvp" className={`relative z-10 flex flex-col ${panelMinH}`}>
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
