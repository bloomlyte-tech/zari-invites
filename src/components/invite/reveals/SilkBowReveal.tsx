'use client';

import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { MoveHorizontal } from 'lucide-react';
import type { DateRevealProps } from './types';

/**
 * CR-34: Horizontal pointer-drag untie across a knotted resham silk ribbon bow.
 * Glides cleanly apart past 45% drag width; springs back if released early.
 * Includes instant one-tap fallback & prefers-reduced-motion state.
 */
export function SilkBowReveal({
  formattedDate,
  startTime,
  palette,
  dict,
  prefersReduced,
  onRevealComplete,
}: DateRevealProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const startXRef = useRef<number | null>(null);
  const [dragRatio, setDragRatio] = useState(0);
  const [revealed, setRevealed] = useState(prefersReduced);

  const finishReveal = () => {
    if (revealed) return;
    setRevealed(true);
    setDragRatio(1);
    onRevealComplete?.();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (revealed) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    startXRef.current = e.clientX;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (startXRef.current === null || revealed) return;
    const width = Math.max(180, trackRef.current?.clientWidth ?? 280);
    const delta = Math.abs(e.clientX - startXRef.current);
    const ratio = Math.min(1, delta / width);
    setDragRatio(ratio);
    if (ratio >= 0.45) {
      startXRef.current = null;
      finishReveal();
    }
  };

  const handlePointerEnd = () => {
    startXRef.current = null;
    if (!revealed) setDragRatio(0);
  };

  return (
    <div
      dir="ltr"
      className="relative mx-auto w-full max-w-[360px] overflow-hidden rounded-2xl border px-5 py-6 text-center"
      style={{
        borderColor: palette.accentSoft,
        backgroundColor: palette.surfaceAlt,
      }}
    >
      {/* Revealed Date Underneath */}
      <motion.div
        animate={{ opacity: revealed ? 1 : 0.35 + dragRatio * 0.65, scale: revealed ? 1 : 0.96 }}
        transition={{ duration: prefersReduced ? 0.01 : 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center gap-1"
      >
        <p className="font-sans text-[9px] font-semibold uppercase tracking-[0.26em]" style={{ color: palette.accent }}>
          {dict.dateLabel}
        </p>
        <p className="font-serif text-2xl font-medium" style={{ color: palette.ink }}>
          {formattedDate}
        </p>
        <p className="font-sans text-[11px] uppercase tracking-[0.16em]" style={{ color: palette.inkMuted }}>
          {startTime}
        </p>
      </motion.div>

      {/* Parting Resham Silk Ribbon Overlay */}
      {!revealed && (
        <div
          ref={trackRef}
          className="absolute inset-0 flex items-center justify-center overflow-hidden"
          style={{ touchAction: 'pan-y' }}
        >
          {/* Left ribbon wing */}
          <motion.div
            aria-hidden="true"
            animate={{ x: `${-dragRatio * 68}%` }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            className="absolute inset-y-0 start-0 w-1/2"
            style={{
              background: `linear-gradient(90deg, ${palette.doorSecondary} 0%, ${palette.doorPrimary} 100%)`,
              borderInlineEnd: `1px solid ${palette.accent}`,
            }}
          />
          {/* Right ribbon wing */}
          <motion.div
            aria-hidden="true"
            animate={{ x: `${dragRatio * 68}%` }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            className="absolute inset-y-0 end-0 w-1/2"
            style={{
              background: `linear-gradient(270deg, ${palette.doorSecondary} 0%, ${palette.doorPrimary} 100%)`,
              borderInlineStart: `1px solid ${palette.accent}`,
            }}
          />

          {/* Horizontal gold silk ribbon band */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 h-[3px] opacity-80"
            style={{ backgroundColor: palette.accent }}
          />

          {/* Knotted Resham Bow Handle (touch-action: none strictly on handle) */}
          <motion.button
            type="button"
            aria-label={dict.dragToUntie}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onClick={finishReveal}
            whileTap={{ scale: 0.94 }}
            animate={{ scale: 1 + dragRatio * 0.06 }}
            style={{
              touchAction: 'none',
              borderColor: palette.accent,
              backgroundColor: palette.surface,
              color: palette.ink,
            }}
            className="relative z-10 inline-flex min-h-[48px] select-none touch-none items-center gap-2 rounded-full border-2 px-4 shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D88F]"
          >
            <svg width="18" height="14" viewBox="0 0 24 18" fill="none" aria-hidden="true">
              <path
                d="M12 9 C7 2, 1 2, 2 9 C3 15, 7 15, 12 9 Z M12 9 C17 2, 23 2, 22 9 C21 15, 17 15, 12 9 Z"
                stroke={palette.accent}
                strokeWidth="1.6"
                fill="none"
              />
              <circle cx="12" cy="9" r="2.2" fill={palette.accent} />
            </svg>
            <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.14em]">
              {dict.dragToUntie}
            </span>
            <MoveHorizontal className="h-3.5 w-3.5" style={{ color: palette.accent }} aria-hidden="true" />
          </motion.button>
        </div>
      )}
    </div>
  );
}
