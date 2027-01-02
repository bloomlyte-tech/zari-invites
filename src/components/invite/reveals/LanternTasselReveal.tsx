'use client';

import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, CalendarPlus } from 'lucide-react';
import type { DateRevealProps } from './types';

/**
 * CR-34: Downward pull on a hanging silk latkan tassel cord (~100px threshold)
 * that warms card lighting, unrolls the date parchment, and offers instant
 * Add to Calendar action. Includes tap fallback.
 */
export function LanternTasselReveal({
  formattedDate,
  startTime,
  palette,
  dict,
  prefersReduced,
  onRevealComplete,
  onAddToCalendar,
}: DateRevealProps) {
  const startYRef = useRef<number | null>(null);
  const [pullPx, setPullPx] = useState(0);
  const [revealed, setRevealed] = useState(prefersReduced);

  const finish = () => {
    if (revealed) return;
    setRevealed(true);
    setPullPx(0);
    onRevealComplete?.();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (revealed) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    startYRef.current = e.clientY;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (startYRef.current === null || revealed) return;
    const dy = Math.max(0, Math.min(125, e.clientY - startYRef.current));
    setPullPx(dy);
    if (dy >= 96) {
      startYRef.current = null;
      finish();
    }
  };

  const handlePointerEnd = () => {
    startYRef.current = null;
    if (!revealed) setPullPx(0);
  };

  return (
    <div
      dir="ltr"
      className="relative mx-auto flex w-full max-w-[360px] flex-col items-center gap-3 overflow-hidden rounded-2xl border px-5 py-6 text-center transition-colors duration-500"
      style={{
        borderColor: revealed ? palette.accent : palette.accentSoft,
        backgroundColor: palette.surfaceAlt,
        backgroundImage: revealed
          ? `radial-gradient(circle at 50% 0%, ${palette.accentSoft} 0%, transparent 72%)`
          : undefined,
      }}
    >
      {/* Hanging silk latkan cord & tassel handle */}
      <div className="relative flex w-full flex-col items-center">
        <motion.span
          aria-hidden="true"
          animate={{ scaleY: revealed ? 0.45 : 1 + pullPx / 90 }}
          className="h-8 w-[1.5px] origin-top"
          style={{ backgroundColor: palette.accent }}
        />

        {!revealed ? (
          <motion.button
            type="button"
            aria-label={dict.pullToReveal}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onClick={finish}
            animate={{ y: pullPx }}
            transition={{ type: 'spring', stiffness: 250, damping: 24 }}
            style={{
              touchAction: 'none',
              borderColor: palette.accent,
              backgroundColor: palette.sealBg,
            }}
            className="flex h-12 w-12 select-none touch-none items-center justify-center rounded-full border-2 text-[#FAF6F0] shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D88F]"
          >
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </motion.button>
        ) : (
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rotate-45"
            style={{ backgroundColor: palette.accent }}
          />
        )}
      </div>

      {/* Unrolling Date Parchment / High-Contrast Pull Prompt */}
      {revealed ? (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReduced ? 0.01 : 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center gap-1.5 pt-1"
        >
          <p className="font-serif text-2xl font-medium" style={{ color: palette.ink }}>
            {formattedDate}
          </p>
          <p className="font-sans text-[11px] uppercase tracking-[0.16em]" style={{ color: palette.inkMuted }}>
            {startTime}
          </p>
          {onAddToCalendar && (
            <button
              type="button"
              onClick={onAddToCalendar}
              className="mt-2 inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-4 font-sans text-[10px] font-semibold uppercase tracking-[0.14em]"
              style={{ borderColor: palette.accent, color: palette.accent }}
            >
              <CalendarPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{dict.addToCalendar}</span>
            </button>
          )}
        </motion.div>
      ) : (
        <p
          className="mt-1 rounded-full border px-3.5 py-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.16em]"
          style={{
            color: palette.isDarkCard ? palette.ink : '#5C1A2A',
            borderColor: palette.isDarkCard ? palette.accentSoft : 'rgba(92,26,42,0.28)',
            backgroundColor: palette.surface,
          }}
        >
          {dict.pullToReveal}
        </p>
      )}
    </div>
  );
}
