'use client';

import type { ReactNode } from 'react';
import { useRef } from 'react';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'motion/react';
import type { Invitation } from '@/types/invitation';
import type { ThemeConfig } from '@/lib/themes/registry';
import type { ResolvedVerse } from '../layouts/types';
import { SacredHeaderMark } from '../SacredHeaderMark';
import { MonogramCrest } from '../MonogramCrest';
import { HeirloomPortraitFrame } from '../HeirloomPortraitFrame';
import { VerifiedVerseHeader } from '../layouts/EditorialPrimitives';

interface DepthParallaxHeroProps {
  invitation: Invitation;
  theme: ThemeConfig;
  verse: ResolvedVerse | null;
  primaryDateLabel?: string;
  isRtl: boolean;
  prefersReduced: boolean;
  isDemo?: boolean;
  personalizedSlot?: ReactNode;
  voiceSlot?: ReactNode;
}

/**
 * 3-plane 2.5D full-bleed storybook hero (opt-in via heroMode: 'fullbleed-parallax'):
 * - Plane 1 (0.2x): Atmospheric backdrop image / jewel-toned gradient sky
 * - Plane 2 (1.0x): Floating portrait/monogram + serif names + verified verse (zero boxy frame)
 * - Plane 3 (1.15x): Subtle top-corner botanical / lantern SVG silhouette framing
 */
export function DepthParallaxHero({
  invitation,
  theme,
  verse,
  primaryDateLabel,
  isRtl,
  prefersReduced,
  isDemo = false,
  personalizedSlot,
  voiceSlot,
}: DepthParallaxHeroProps) {
  const { palette, artAssets } = theme;
  const heroRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '20%']);
  const fgY = useTransform(scrollYProgress, [0, 1], ['0%', '-15%']);

  const bgPlate = artAssets.backdropImage ?? artAssets.doorsImage ?? artAssets.curtainsImage;
  const headingLH = isRtl ? 'leading-[1.95]' : 'leading-[1.1]';

  return (
    <section
      ref={heroRef}
      className="relative -mt-2 flex min-h-[76dvh] w-full flex-col items-center justify-center overflow-hidden px-6 py-16 text-center"
    >
      {/* Plane 1 — 0.2x Atmospheric Scene Backdrop */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-y-12 inset-x-0 z-0"
        style={{
          y: prefersReduced ? 0 : bgY,
          background: `radial-gradient(circle at 50% 30%, ${palette.surfaceAlt} 0%, ${palette.surface} 58%, ${palette.doorSecondary} 100%)`,
        }}
      >
        {bgPlate && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={bgPlate}
            alt=""
            loading="eager"
            decoding="sync"
            className="h-full w-full object-cover opacity-[0.22]"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background: palette.isDarkCard
              ? `linear-gradient(180deg, rgba(6,10,9,0.22) 0%, rgba(6,10,9,0.45) 65%, ${palette.surface} 100%)`
              : `linear-gradient(180deg, rgba(255,253,248,0.3) 0%, rgba(255,253,248,0.5) 65%, ${palette.surface} 100%)`,
          }}
        />
      </motion.div>

      {/* Plane 2 — 1.0x Floating Typography & Portrait/Monogram directly over open sky */}
      <div className="relative z-10 flex flex-col items-center gap-4">
        <SacredHeaderMark header={invitation.sacredHeader} color={palette.accent} />
        <VerifiedVerseHeader
          verse={verse}
          accent={palette.accent}
          inkMuted={palette.inkMuted}
          isRtl={isRtl}
        />

        {personalizedSlot}
        {voiceSlot}

        {(() => {
          const crestFallback = (
            <div className="my-1">
              <MonogramCrest
                hostNames={invitation.hostNames}
                accent={palette.accent}
                surface="transparent"
                size={122}
                isRtl={isRtl}
                customMonogram={invitation.customMonogram}
                customMonogramUrl={invitation.customMonogramUrl}
              />
            </div>
          );

          if (!invitation.photoOptionalMode && invitation.heroImageUrl) {
            return (
              <div
                className="relative my-2 h-44 w-36 overflow-hidden rounded-t-full border"
                style={{ borderColor: palette.accentSoft }}
              >
                <Image
                  src={invitation.heroImageUrl}
                  alt={invitation.hostNames}
                  fill
                  sizes="144px"
                  className="object-cover"
                />
              </div>
            );
          }

          if (isDemo && theme.demoCouplePhoto) {
            return (
              <HeirloomPortraitFrame
                src={theme.demoCouplePhoto}
                alt={theme.demoCouplePhotoAlt ?? invitation.hostNames}
                objectPosition={theme.demoCouplePhotoPosition ?? '50% 18%'}
                accent={palette.accent}
                accentSoft={palette.accentSoft}
                widthPx={152}
                fallback={crestFallback}
              />
            );
          }

          return crestFallback;
        })()}

        <p
          className="font-sans text-[10px] font-medium uppercase tracking-[0.28em]"
          style={{ color: palette.accent }}
        >
          {invitation.eventCategory}
        </p>
        <h1 className={`font-serif text-[40px] font-medium ${headingLH}`} style={{ color: palette.ink }}>
          {invitation.hostNames}
        </h1>
        <p className="max-w-[290px] font-serif text-base italic leading-relaxed" style={{ color: palette.inkMuted }}>
          {invitation.headline}
        </p>
        {invitation.greetingLine && (
          <p className="font-sans text-[10px] uppercase tracking-[0.22em]" style={{ color: palette.accent }}>
            {invitation.greetingLine}
          </p>
        )}
        {primaryDateLabel && (
          <p className="mt-1 font-sans text-[10px] uppercase tracking-[0.22em]" style={{ color: palette.accent }}>
            {primaryDateLabel}
          </p>
        )}
      </div>

      {/* Plane 3 — 1.15x Subtle Foreground Corner Framing (SVG only, zero image cost) */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 430 140"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-32 w-full opacity-55"
        style={{ y: prefersReduced ? 0 : fgY }}
        fill="none"
      >
        {/* Left hanging botanical / lantern sprig */}
        <path d="M0 0 Q42 36 28 96" stroke={palette.accent} strokeWidth="1.2" />
        <circle cx="28" cy="100" r="3" fill={palette.accent} />
        <path d="M22 22 C44 18 58 34 42 46" stroke={palette.accent} strokeWidth="0.9" opacity="0.65" />
        {/* Right mirrored sprig */}
        <path d="M430 0 Q388 36 402 96" stroke={palette.accent} strokeWidth="1.2" />
        <circle cx="402" cy="100" r="3" fill={palette.accent} />
        <path d="M408 22 C386 18 372 34 388 46" stroke={palette.accent} strokeWidth="0.9" opacity="0.65" />
      </motion.svg>
    </section>
  );
}
