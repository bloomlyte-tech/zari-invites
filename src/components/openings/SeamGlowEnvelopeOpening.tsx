'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { firstGrapheme, takeGraphemes } from '@/lib/text/grapheme';

interface SeamGlowEnvelopeOpeningProps {
  hostNames: string;
  customMonogram?: string;
  customMonogramUrl?: string;
  animating: boolean;
  prefersReduced: boolean;
  onTriggerOpen: () => void;
}

function getSealInitials(hostNames: string, customMonogram?: string): string {
  const override = customMonogram?.trim().slice(0, 6);
  if (override) return override;
  const parts = hostNames
    .split(/\s*(?:&|and|\+|و|और|ಮತ್ತು|மற்றும்|మరియు)\s*/i)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${firstGrapheme(parts[0])}·${firstGrapheme(parts[1])}`;
  }
  return takeGraphemes(hostNames, 2) || 'Z';
}

const HOLD_DURATION_MS = 400;
const RING_RADIUS = 46;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

/**
 * CR-30: Luminous Seam-Glow Emboss Dissolve (Strictly Non-Figurative Islamic).
 * Matte deep burgundy/oxblood pocket envelope with tone-on-tone geometric girih
 * & botanical vine embossing, raised rose-gold/antique-gold monogram wax seal,
 * ~400ms press-and-hold seam-charge ring + instant tap fallback.
 */
export function SeamGlowEnvelopeOpening({
  hostNames,
  customMonogram,
  customMonogramUrl,
  animating,
  prefersReduced,
  onTriggerOpen,
}: SeamGlowEnvelopeOpeningProps) {
  const [holdProgress, setHoldProgress] = useState(0);
  const [crestErr, setCrestErr] = useState(false);
  const [sealDismissed, setSealDismissed] = useState(false);
  const rafRef = useRef<number | null>(null);
  const sealTimerRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);
  const firedByHoldRef = useRef(false);

  useEffect(() => {
    if (!animating) {
      if (sealTimerRef.current) window.clearTimeout(sealTimerRef.current);
      return;
    }
    sealTimerRef.current = window.setTimeout(() => setSealDismissed(true), 470);
    return () => {
      if (sealTimerRef.current) window.clearTimeout(sealTimerRef.current);
    };
  }, [animating]);

  const initials = getSealInitials(hostNames, customMonogram);
  const showCrestImg = Boolean(customMonogramUrl) && !crestErr;

  const cancelHold = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setHoldProgress(0);
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleSealPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (animating) return;
    if (prefersReduced) {
      onTriggerOpen();
      return;
    }
    firedByHoldRef.current = false;
    startRef.current = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - startRef.current) / HOLD_DURATION_MS);
      setHoldProgress(p);
      if (p >= 1) {
        firedByHoldRef.current = true;
        cancelHold();
        onTriggerOpen();
        return;
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);
  };

  const handleSealPointerEnd = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    cancelHold();
  };

  const handleSealClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (firedByHoldRef.current) {
      firedByHoldRef.current = false;
      return;
    }
    if (!animating) onTriggerOpen();
  };

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-auto absolute inset-0 z-20 flex items-center justify-center overflow-hidden"
      style={{
        backgroundColor: '#24060E',
        backgroundImage:
          'radial-gradient(circle at 50% 42%, #471220 0%, #3A0C18 48%, #24060E 100%)',
        perspective: '1400px',
      }}
      animate={
        animating
          ? { opacity: [1, 1, 0], scale: [1, 1.015, 1.035] }
          : { opacity: 1, scale: 1 }
      }
      transition={
        animating
          ? { duration: prefersReduced ? 0.15 : 0.92, times: [0, 0.25, 1], ease: [0.22, 1, 0.36, 1] }
          : { duration: 0.2 }
      }
    >
      {/* Pure-SVG Matte Velvet Micro-Grain */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.06] mix-blend-soft-light">
        <filter id="gulbaharGrain">
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#gulbaharGrain)" />
      </svg>

      {/* Non-Figurative Tone-on-Tone Islamic Girih & Botanical Vine Embossing */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        animate={
          animating && !prefersReduced
            ? {
                opacity: [0.22, 0.92, 0.65],
                filter: [
                  'drop-shadow(0 0 0px rgba(242,201,125,0))',
                  'drop-shadow(0 0 10px rgba(242,201,125,0.88))',
                  'drop-shadow(0 0 4px rgba(242,201,125,0.35))',
                ],
              }
            : { opacity: 0.24, filter: 'drop-shadow(0 0 0px rgba(242,201,125,0))' }
        }
        transition={{ duration: 0.72, ease: 'easeOut' }}
      >
        <svg viewBox="0 0 430 800" className="h-full w-full" fill="none" preserveAspectRatio="xMidYMid slice">
          <defs>
            <pattern id="girihEmboss" width="84" height="84" patternUnits="userSpaceOnUse">
              <g stroke="#D9A7A0" strokeWidth="0.7" fill="none" opacity="0.7">
                {/* 8-point geometric Islamic star lattice */}
                <polygon points="42,6 52,32 78,42 52,52 42,78 32,52 6,42 32,32" />
                <rect x="24" y="24" width="36" height="36" transform="rotate(45 42 42)" />
                <circle cx="42" cy="42" r="9" />
              </g>
            </pattern>
            <linearGradient id="moltenGoldSeam" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F2C97D" />
              <stop offset="50%" stopColor="#C8A24A" />
              <stop offset="100%" stopColor="#D9A7A0" />
            </linearGradient>
          </defs>
          <rect width="430" height="800" fill="url(#girihEmboss)" />
          {/* Corner botanical vine scrollwork (strictly non-figurative) */}
          <path d="M 18 18 C 72 22, 112 62, 116 124 M 412 18 C 358 22, 318 62, 314 124" stroke="url(#moltenGoldSeam)" strokeWidth="1.1" opacity="0.7" />
          <path d="M 18 782 C 72 778, 112 738, 116 676 M 412 782 C 358 778, 318 738, 314 676" stroke="url(#moltenGoldSeam)" strokeWidth="1.1" opacity="0.7" />
        </svg>
      </motion.div>

      {/* Blazing Warm Amber Seam Light Beam (#F2C97D) pouring outward on trigger */}
      <motion.div
        className="pointer-events-none absolute inset-x-0 top-1/2 z-10 h-[360px] -translate-y-1/2"
        style={{
          background:
            'radial-gradient(ellipse 92% 46% at 50% 48%, rgba(242,201,125,0.95) 0%, rgba(232,166,86,0.48) 38%, transparent 74%)',
        }}
        initial={{ opacity: 0, scaleY: 0.2 }}
        animate={
          animating && !prefersReduced
            ? { opacity: [0, 0.96, 0.2], scaleY: [0.25, 1.35, 1.65] }
            : { opacity: 0, scaleY: 0.2 }
        }
        transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
      />

      {/* Pocket Envelope Diagonal Gold Seam Lines */}
      <svg
        viewBox="0 0 430 800"
        className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        fill="none"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="seamLineGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E8C97A" stopOpacity="0.82" />
            <stop offset="50%" stopColor="#C8A24A" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#D9A7A0" stopOpacity="0.72" />
          </linearGradient>
        </defs>
        {/* Lower diagonal fold lines */}
        <path d="M 0 800 L 215 410 L 430 800" stroke="url(#seamLineGold)" strokeWidth="1.25" />
        {/* Delicate inner frame border */}
        <rect x="16" y="16" width="398" height="768" rx="10" stroke="#C8A24A" strokeWidth="0.8" opacity="0.34" />
      </svg>

      {/* Top Triangular Pocket Flap (lifts on trigger revealing seam glow) */}
      <motion.div
        className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[54%] origin-top overflow-hidden"
        style={{
          clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
          background: 'linear-gradient(180deg, #430F1D 0%, #340A15 72%, #290710 100%)',
          boxShadow: '0 14px 36px rgba(0,0,0,0.48)',
          transformStyle: 'preserve-3d',
        }}
        animate={
          animating && !prefersReduced
            ? { rotateX: -145, y: -18, opacity: 0.25 }
            : { rotateX: 0, y: 0, opacity: 1 }
        }
        transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Embossed gold rim along flap diagonal edge */}
        <svg viewBox="0 0 430 432" className="h-full w-full" fill="none" preserveAspectRatio="none">
          <path d="M 0 0 L 215 426 L 430 0" stroke="#E8C97A" strokeWidth="1.8" opacity="0.72" />
          <path d="M 24 0 L 215 392 L 406 0" stroke="#D9A7A0" strokeWidth="0.7" opacity="0.4" />
        </svg>
      </motion.div>

      {/* Raised Rose-Gold / Antique-Gold Circular Wax Seal Trigger (BUG-36: unmounted post-release) */}
      {!sealDismissed && (
      <div className="absolute left-1/2 top-[52%] z-40 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center">
        {/* Soft 1px pulsing gold halo ripple (CR-24 subtle affordance) */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute h-[108px] w-[108px] rounded-full border border-[#F2C97D]"
          initial={{ scale: 1, opacity: 0.48 }}
          animate={
            animating
              ? { scale: 2.3, opacity: 0 }
              : prefersReduced
                ? { scale: 1.08, opacity: 0.38 }
                : { scale: [1, 1.38], opacity: [0.52, 0] }
          }
          transition={
            animating
              ? { duration: 0.65, ease: 'easeOut' }
              : { duration: 2.8, repeat: Infinity, ease: [0.22, 1, 0.36, 1] }
          }
        />

        {/* 400ms Press-and-Hold Gold Seam-Charge Ring */}
        {holdProgress > 0 && !animating && (
          <svg
            viewBox="0 0 112 112"
            className="pointer-events-none absolute h-[112px] w-[112px] -rotate-90"
            fill="none"
          >
            <circle cx="56" cy="56" r={RING_RADIUS} stroke="rgba(242,201,125,0.22)" strokeWidth="2.5" />
            <circle
              cx="56"
              cy="56"
              r={RING_RADIUS}
              stroke="#F2C97D"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={RING_CIRCUMFERENCE * (1 - holdProgress)}
            />
          </svg>
        )}

        <motion.button
          type="button"
          aria-label="Hold or tap seal to open invitation"
          onPointerDown={handleSealPointerDown}
          onPointerUp={handleSealPointerEnd}
          onPointerCancel={handleSealPointerEnd}
          onClick={handleSealClick}
          whileTap={{ scale: 0.94 }}
          animate={animating ? { scale: [1, 1.08, 0.8], opacity: [1, 1, 0] } : { scale: 1, opacity: 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="relative flex h-[86px] w-[86px] touch-manipulation items-center justify-center rounded-full border-2 border-[#F2C97D]/85 shadow-[0_14px_30px_rgba(0,0,0,0.58),inset_0_2px_6px_rgba(255,246,214,0.5),inset_0_-4px_10px_rgba(74,22,28,0.45)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2C97D]"
          style={{
            background:
              'radial-gradient(circle at 34% 28%, #F2C97D 0%, #C8A24A 42%, #B47E78 82%, #7D4F49 100%)',
          }}
        >
          {/* Inner engraved ring */}
          <span className="pointer-events-none absolute inset-[6px] rounded-full border border-[#FAF3E9]/50" />
          {showCrestImg ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={customMonogramUrl}
              alt=""
              onError={() => setCrestErr(true)}
              className="h-11 w-11 object-contain drop-shadow-sm"
            />
          ) : (
            <span className="font-serif text-xl font-semibold tracking-[0.06em] text-[#2A0710] drop-shadow-[0_1px_0_rgba(255,246,214,0.45)]">
              {initials}
            </span>
          )}
        </motion.button>
      </div>
      )}
    </motion.div>
  );
}
