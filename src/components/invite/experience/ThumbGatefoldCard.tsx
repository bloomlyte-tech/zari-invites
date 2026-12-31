'use client';

import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { BookOpen, X } from 'lucide-react';
import type { ThemeConfig } from '@/lib/themes/registry';
import { MonogramCrest } from '../MonogramCrest';

interface ThumbGatefoldCardProps {
  hostNames: string;
  headline: string;
  greetingLine: string;
  primaryDateLabel?: string;
  theme: ThemeConfig;
  isRtl: boolean;
  prefersReduced: boolean;
}

/**
 * Scroll-scrubbed 2.5D left-hinged gatefold invitation card inside ScrollStory.
 * Hinges smoothly from rotateY(0deg) -> -132deg as it enters viewport center,
 * with live inner shadow darkening, metallic foil sheen, and a 1-tap toggle.
 */
export function ThumbGatefoldCard({
  hostNames,
  headline,
  greetingLine,
  primaryDateLabel,
  theme,
  isRtl,
  prefersReduced,
}: ThumbGatefoldCardProps) {
  const { palette, artAssets } = theme;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [manualOpen, setManualOpen] = useState<boolean | null>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'center center'],
  });

  const scrollRotateY = useTransform(scrollYProgress, [0.1, 0.92], [0, -132]);
  const scrollShadow = useTransform(scrollYProgress, [0.1, 0.92], [0.06, 0.52]);
  const scrollSheenX = useTransform(scrollYProgress, [0.1, 0.92], ['-100%', '190%']);

  const flapAnimate =
    manualOpen !== null
      ? { rotateY: manualOpen ? -132 : 0 }
      : prefersReduced
        ? { rotateY: -132 }
        : undefined;

  return (
    <section
      ref={containerRef}
      className="relative z-10 px-6 py-10"
      aria-label="Interactive gatefold invitation card"
    >
      <div
        className="relative mx-auto h-[290px] w-full max-w-[340px]"
        style={{ perspective: '1400px' }}
      >
        {/* Inner revealed keepsake panel */}
        <div
          className="relative flex h-full w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border px-7 text-center shadow-inner"
          style={{
            backgroundColor: palette.surfaceAlt,
            borderColor: palette.accentSoft,
            color: palette.ink,
          }}
        >
          {artAssets.paperTexture && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={artAssets.paperTexture}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-multiply"
            />
          )}
          <div className="relative z-10 flex flex-col items-center gap-2.5">
            <span className="font-sans text-[9px] font-medium uppercase tracking-[0.26em]" style={{ color: palette.accent }}>
              {greetingLine || 'With Warmest Regards'}
            </span>
            <p className={`font-serif text-2xl font-medium ${isRtl ? 'leading-[1.9]' : 'leading-tight'}`}>
              {hostNames}
            </p>
            <span className="h-px w-12" style={{ backgroundColor: palette.accent }} />
            <p className="max-w-[230px] font-serif text-sm italic leading-relaxed" style={{ color: palette.inkMuted }}>
              {headline}
            </p>
            {primaryDateLabel && (
              <p className="mt-1 font-sans text-[10px] uppercase tracking-[0.18em]" style={{ color: palette.accent }}>
                {primaryDateLabel}
              </p>
            )}
          </div>

          {/* Live cast shadow darkening behind the swinging cover */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 start-0 w-24 bg-gradient-to-r from-black/35 to-transparent"
            style={
              manualOpen !== null || prefersReduced
                ? { opacity: manualOpen === false ? 0.35 : 0.08 }
                : { opacity: scrollShadow }
            }
          />
        </div>

        {/* Left-hinged 3D Gatefold Cover Flap */}
        <motion.div
          className="absolute inset-0 origin-left overflow-hidden rounded-xl border shadow-2xl"
          style={{
            backgroundColor: palette.doorPrimary,
            borderColor: palette.accent,
            transformStyle: 'preserve-3d',
            backfaceVisibility: 'hidden',
            rotateY: manualOpen === null && !prefersReduced ? scrollRotateY : undefined,
          }}
          animate={flapAnimate}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
        >
          {artAssets.backdropImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={artAssets.backdropImage}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
            />
          )}
          <div className="relative z-10 flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
            <div className="absolute inset-3 rounded-lg border" style={{ borderColor: palette.accentSoft }} />
            <MonogramCrest
              hostNames={hostNames}
              accent={palette.accent}
              surface={palette.doorPrimary}
              size={92}
              isRtl={isRtl}
            />
            <span className="font-sans text-[10px] uppercase tracking-[0.22em]" style={{ color: '#F2D88F' }}>
              Folded Keepsake
            </span>
          </div>

          {/* Diagonal metallic foil sheen tracking scroll progress */}
          {!prefersReduced && (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#FFF6D6]/35 to-transparent"
              style={{ x: scrollSheenX }}
            />
          )}
        </motion.div>
      </div>

      {/* 1-tap accessibility toggle for effortless reading */}
      <div className="mt-4 flex justify-center">
        <button
          type="button"
          onClick={() => setManualOpen((prev) => (prev === null ? false : !prev))}
          className="inline-flex min-h-[44px] touch-manipulation items-center gap-2 rounded-full border px-5 font-sans text-[10px] font-medium uppercase tracking-[0.18em] transition-colors"
          style={{
            borderColor: palette.accentSoft,
            color: palette.accent,
            backgroundColor: 'transparent',
          }}
        >
          {manualOpen === false ? (
            <>
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open Card</span>
            </>
          ) : (
            <>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Close Card</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
