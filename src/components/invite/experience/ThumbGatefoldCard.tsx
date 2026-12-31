'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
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
 * Deterministic 3D left-hinged keepsake gatefold card (BUG-04).
 * Clean boolean `isOpen` state with smooth 3D swing + opacity transition and
 * a dedicated toggle anchored cleanly below the card frame.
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
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section
      className="relative z-10 px-6 pb-8 pt-6"
      aria-label="Interactive keepsake card"
    >
      <div
        className="relative mx-auto h-[270px] w-full max-w-[330px]"
        style={{ perspective: '1400px' }}
      >
        {/* Inner revealed keepsake panel (hidden until flap opens so text never ghosts) */}
        <motion.div
          animate={{ opacity: isOpen || prefersReduced ? 1 : 0 }}
          transition={{ duration: prefersReduced ? 0.01 : 0.4 }}
          className="relative flex h-full w-full flex-col items-center justify-center gap-2.5 overflow-hidden rounded-xl border px-6 text-center shadow-inner"
          style={{
            backgroundColor: palette.surfaceAlt,
            borderColor: palette.accentSoft,
            color: palette.ink,
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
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
          <div className="relative z-10 flex flex-col items-center gap-2">
            {greetingLine && (
              <span
                className="font-sans text-[9px] font-medium uppercase tracking-[0.22em]"
                style={{ color: palette.accent }}
              >
                {greetingLine}
              </span>
            )}
            <p className={`font-serif text-2xl font-medium ${isRtl ? 'leading-[1.9]' : 'leading-tight'}`}>
              {hostNames}
            </p>
            <span className="h-px w-12" style={{ backgroundColor: palette.accent }} />
            <p className="max-w-[230px] font-serif text-sm italic leading-relaxed" style={{ color: palette.inkMuted }}>
              {headline}
            </p>
            {primaryDateLabel && (
              <p className="mt-0.5 font-sans text-[10px] uppercase tracking-[0.16em]" style={{ color: palette.accent }}>
                {primaryDateLabel}
              </p>
            )}
          </div>
        </motion.div>

        {/* Left-hinged 3D Gatefold Cover Flap (solid opaque face, WebkitBackfaceVisibility hidden) */}
        <motion.button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={isOpen ? 'Close keepsake card' : 'Open keepsake card'}
          className="absolute inset-0 origin-left overflow-hidden rounded-xl border shadow-2xl focus:outline-none"
          style={{
            backgroundColor: palette.doorPrimary,
            borderColor: palette.accent,
            transformStyle: 'preserve-3d',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            pointerEvents: isOpen ? 'none' : 'auto',
          }}
          animate={
            prefersReduced
              ? { opacity: isOpen ? 0 : 1 }
              : { rotateY: isOpen ? -132 : 0, opacity: isOpen ? 0 : 1 }
          }
          transition={{ duration: prefersReduced ? 0.01 : 0.72, ease: [0.16, 1, 0.3, 1] }}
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
              size={88}
              isRtl={isRtl}
            />
            <span className="font-sans text-[10px] uppercase tracking-[0.2em]" style={{ color: '#F2D88F' }}>
              Tap to Peek Inside
            </span>
          </div>
        </motion.button>
      </div>

      {/* Dedicated toggle cleanly anchored below the card frame */}
      <div className="mt-5 flex justify-center">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="inline-flex min-h-[44px] touch-manipulation items-center gap-2 rounded-full border px-5 font-sans text-[10px] font-medium uppercase tracking-[0.18em] transition-colors"
          style={{
            borderColor: palette.accentSoft,
            color: palette.accent,
            backgroundColor: 'transparent',
          }}
        >
          {isOpen ? (
            <>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Close Card</span>
            </>
          ) : (
            <>
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open Card</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
