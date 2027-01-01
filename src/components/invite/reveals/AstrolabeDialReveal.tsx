'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { RotateCw } from 'lucide-react';
import { getHijriDateLabel, type DateRevealProps } from './types';

/**
 * CR-34: Non-figurative rotating brass geometric/crescent astrolabe dial.
 * Dragging or tapping rotates the ring to align two gold notches and reveal
 * Gregorian + optional Hijri date with a soft glow.
 */
export function AstrolabeDialReveal({
  dateIso,
  formattedDate,
  startTime,
  palette,
  dict,
  prefersReduced,
  onRevealComplete,
}: DateRevealProps) {
  const dialRef = useRef<HTMLButtonElement | null>(null);
  const startAngleRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const [angle, setAngle] = useState(prefersReduced ? 90 : 0);
  const [revealed, setRevealed] = useState(prefersReduced);

  const hijriLabel = useMemo(() => getHijriDateLabel(dateIso), [dateIso]);

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const complete = () => {
    if (revealed) return;
    setAngle(90);
    setRevealed(true);
    onRevealComplete?.();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (revealed) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    startAngleRef.current = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (startAngleRef.current === null || revealed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const current = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
    const diff = Math.abs(current - startAngleRef.current);
    if (rafRef.current) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const clamped = Math.min(90, diff);
      setAngle(clamped);
      if (clamped >= 62) {
        startAngleRef.current = null;
        complete();
      }
    });
  };

  const handlePointerEnd = () => {
    startAngleRef.current = null;
    if (!revealed) setAngle(0);
  };

  return (
    <div
      dir="ltr"
      className="mx-auto flex w-full max-w-[360px] flex-col items-center gap-4 rounded-2xl border px-5 py-6 text-center"
      style={{ borderColor: palette.accentSoft, backgroundColor: palette.surfaceAlt }}
    >
      <div className="relative flex h-36 w-36 items-center justify-center">
        {/* Outer stationary alignment notch (top 12 o'clock) */}
        <span
          aria-hidden="true"
          className="absolute -top-1.5 h-3 w-1 rounded-full"
          style={{ backgroundColor: revealed ? '#F2D88F' : palette.accent }}
        />

        {/* Rotating brass geometric astrolabe ring */}
        <motion.button
          ref={dialRef}
          type="button"
          aria-label={dict.rotateToAlign}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onClick={complete}
          animate={{ rotate: angle }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          style={{
            touchAction: 'none',
            borderColor: palette.accent,
            boxShadow: revealed
              ? `0 0 26px ${palette.accentSoft}, inset 0 0 18px ${palette.accentSoft}`
              : 'none',
          }}
          className="relative flex h-32 w-32 select-none touch-none items-center justify-center rounded-full border bg-black/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D88F]"
        >
          <svg viewBox="0 0 120 120" className="h-full w-full" fill="none" aria-hidden="true">
            <circle cx="60" cy="60" r="52" stroke={palette.accent} strokeWidth="0.9" opacity="0.65" />
            <circle cx="60" cy="60" r="42" stroke={palette.accent} strokeWidth="0.8" strokeDasharray="3 5" opacity="0.7" />
            {/* 8-point non-figurative geometric star */}
            <polygon points="60,12 68,52 108,60 68,68 60,108 52,68 12,60 52,52" stroke={palette.accent} strokeWidth="0.85" opacity="0.72" />
            {/* Moving alignment notch (starts at 9 o'clock, locks at 12 o'clock) */}
            <circle cx="10" cy="60" r="4" fill="#F2D88F" />
          </svg>
          {!revealed && (
            <RotateCw
              className="absolute h-5 w-5"
              style={{ color: palette.accent }}
              aria-hidden="true"
            />
          )}
        </motion.button>
      </div>

      {revealed ? (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col items-center gap-1"
        >
          <p className="font-serif text-2xl font-medium" style={{ color: palette.ink }}>
            {formattedDate}
          </p>
          {hijriLabel && (
            <p className="font-sans text-[10px] uppercase tracking-[0.18em]" style={{ color: palette.accent }}>
              {hijriLabel}
            </p>
          )}
          <p className="font-sans text-[11px]" style={{ color: palette.inkMuted }}>
            {startTime}
          </p>
        </motion.div>
      ) : (
        <p className="font-sans text-[10px] font-medium uppercase tracking-[0.18em]" style={{ color: palette.accent }}>
          {dict.rotateToAlign}
        </p>
      )}
    </div>
  );
}
