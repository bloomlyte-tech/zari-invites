'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { getDateParts, type DateRevealProps } from './types';

/**
 * CR-34: Gilded mechanical split-flap date spinner (transform: rotateX,
 * backface-visibility: hidden) triggered by tap or in-view, settling sharply
 * on day / month / year.
 */
export function SplitFlapDateReveal({
  dateIso,
  startTime,
  palette,
  dict,
  prefersReduced,
  onRevealComplete,
}: DateRevealProps) {
  const parts = getDateParts(dateIso);
  const [settled, setSettled] = useState(prefersReduced);

  const triggerSpin = () => {
    if (settled) return;
    setSettled(true);
    onRevealComplete?.();
  };

  const tiles = [
    { label: 'DAY', value: parts.day },
    { label: 'MONTH', value: parts.month },
    { label: 'YEAR', value: parts.year },
  ];

  return (
    <button
      type="button"
      dir="ltr"
      onClick={triggerSpin}
      aria-label={`${dict.dateLabel}: ${parts.day} ${parts.month} ${parts.year}`}
      className="mx-auto flex w-full max-w-[360px] flex-col items-center gap-3 rounded-2xl border px-4 py-5 text-center transition-colors hover:border-[#F2D88F]"
      style={{
        borderColor: palette.accentSoft,
        backgroundColor: palette.surfaceAlt,
        perspective: '900px',
      }}
    >
      <span className="font-sans text-[9px] font-semibold uppercase tracking-[0.26em]" style={{ color: palette.accent }}>
        {settled ? startTime : dict.tapToOpen}
      </span>

      <div className="grid w-full grid-cols-3 gap-2.5">
        {tiles.map((tile, idx) => (
          <motion.div
            key={tile.label}
            initial={prefersReduced ? false : { rotateX: -120, opacity: 0.45 }}
            whileInView={{ rotateX: 0, opacity: 1 }}
            viewport={{ once: true, amount: 'some' }}
            animate={settled ? { rotateX: 0, opacity: 1 } : undefined}
            onAnimationComplete={idx === tiles.length - 1 ? () => {
              if (!settled) {
                setSettled(true);
                onRevealComplete?.();
              }
            } : undefined}
            transition={{
              duration: prefersReduced ? 0.01 : 0.72,
              delay: prefersReduced ? 0 : idx * 0.14,
              ease: [0.16, 1, 0.3, 1],
            }}
            style={{
              backfaceVisibility: 'hidden',
              backgroundColor: palette.isDarkCard ? '#0B0B0C' : '#3B0D19',
              borderColor: palette.accent,
            }}
            className="relative flex flex-col items-center justify-center overflow-hidden rounded-xl border py-3.5 text-[#F2D88F] shadow-inner"
          >
            {/* Mechanical center split seam */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/55"
            />
            <span className="relative z-10 font-serif text-2xl font-semibold tabular-nums tracking-[0.06em]">
              {tile.value}
            </span>
            <span className="mt-1 font-sans text-[8px] uppercase tracking-[0.2em] text-[#FAF6F0]/65">
              {tile.label}
            </span>
          </motion.div>
        ))}
      </div>
    </button>
  );
}
