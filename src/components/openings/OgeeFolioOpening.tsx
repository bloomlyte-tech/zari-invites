'use client';

import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import type { SacredHeader } from '@/types/invitation';
import type { ThemeConfig } from '@/lib/themes/registry';
import { SacredHeaderMark } from '@/components/invite/SacredHeaderMark';

interface OgeeFolioOpeningProps {
  theme: ThemeConfig;
  hostNames: string;
  greetingLine: string;
  sacredHeader: SacredHeader;
  animating: boolean;
  prefersReduced: boolean;
  onLiftOpen: () => void;
}

/**
 * Original Scalloped Ogee-Arch Pocket Folio Opening (CR-27).
 * Distinct pointed scalloped ogee-arch flap with double hairline antique-gold
 * borders and symmetrical non-figurative corner filigree.
 * Drag upward or tap to lift the arch flap and cross-dissolve into the courtyard.
 */
export function OgeeFolioOpening({
  theme,
  hostNames,
  greetingLine,
  sacredHeader,
  animating,
  prefersReduced,
  onLiftOpen,
}: OgeeFolioOpeningProps) {
  const { palette } = theme;
  const dragStartYRef = useRef<number | null>(null);
  const [liftProgress, setLiftProgress] = useState(0); // 0..1

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (animating) return;
    dragStartYRef.current = e.clientY;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartYRef.current === null || animating) return;
    const dy = dragStartYRef.current - e.clientY; // positive when dragging upward
    if (dy > 0) {
      const p = Math.min(1, dy / 140);
      setLiftProgress(p);
      if (p >= 0.42) {
        dragStartYRef.current = null;
        onLiftOpen();
      }
    }
  };

  const handlePointerUp = () => {
    dragStartYRef.current = null;
    if (!animating) setLiftProgress(0);
  };

  return (
    <motion.div
      aria-hidden="true"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="absolute inset-0 z-20 flex items-center justify-center overflow-hidden p-5"
      style={{
        touchAction: 'none',
        background: `radial-gradient(circle at 50% 25%, #16363F 0%, ${palette.backdrop} 72%, #061114 100%)`,
        perspective: '1400px',
      }}
      animate={
        animating
          ? { opacity: 0, filter: prefersReduced ? 'none' : 'blur(10px)' }
          : { opacity: 1, filter: 'blur(0px)' }
      }
      transition={{ duration: prefersReduced ? 0.01 : 0.9, ease: [0.16, 1, 0.3, 1], delay: animating ? 1.15 : 0 }}
    >
      {/* Subtle geometric dusk-horizon amber glow */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-48 opacity-45"
        style={{
          background:
            'radial-gradient(circle at 50% 0%, rgba(223,185,98,0.28) 0%, transparent 72%)',
        }}
      />

      {/* Scalloped Ogee-Arch Pocket Folio Container */}
      <div className="relative h-[470px] w-full max-w-[356px]" style={{ transformStyle: 'preserve-3d' }}>
        {/* Back pocket shell */}
        <div
          className="absolute inset-0 overflow-hidden rounded-b-2xl rounded-t-[180px] border shadow-2xl"
          style={{
            backgroundColor: '#0E2228',
            borderColor: '#C8A24A',
            boxShadow: '0 28px 65px rgba(0, 0, 0, 0.58)',
          }}
        >
          {/* Symmetrical non-figurative corner filigree */}
          <svg
            viewBox="0 0 356 470"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
            fill="none"
          >
            <path
              d="M178 16 C125 60 72 88 22 146 L22 448 L334 448 L334 146 C284 88 231 60 178 16 Z"
              stroke="#C8A24A"
              strokeWidth="0.9"
            />
            <polygon points="178,28 184,36 178,44 172,36" fill="#F2D88F" opacity="0.7" />
          </svg>
        </div>

        {/* Understated Dusk-Ivory Inner Stationery Card (rises as arch flap lifts) */}
        <motion.div
          className="absolute inset-x-5 bottom-8 top-14 z-10 flex flex-col items-center justify-center gap-3 rounded-t-[140px] rounded-b-md border bg-[#F6EFE4] p-6 text-center shadow-lg"
          style={{ borderColor: '#C8A24A' }}
          animate={
            animating
              ? { y: -96, opacity: 0.98 }
              : { y: -liftProgress * 46, opacity: 0.96 }
          }
          transition={
            animating
              ? { duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.2 }
              : { type: 'spring', stiffness: 250, damping: 28 }
          }
        >
          <SacredHeaderMark header={sacredHeader} color="#8F6B24" />
          <p className="font-serif text-2xl font-medium text-[#0E2228]">{hostNames}</p>
          <span className="h-px w-16 bg-[#C8A24A]" />
          {greetingLine && (
            <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#6B572E]">
              {greetingLine}
            </p>
          )}
        </motion.div>

        {/* Pointed Scalloped Ogee-Arch Flap (drags upward or flips open) */}
        <motion.div
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[270px] origin-top"
          style={{ transformStyle: 'preserve-3d', backfaceVisibility: 'hidden' }}
          animate={
            animating
              ? { rotateX: 168, y: -12, opacity: 0.14 }
              : { rotateX: liftProgress * 68, y: -liftProgress * 8, opacity: 1 }
          }
          transition={
            animating
              ? { duration: 1.25, ease: [0.16, 1, 0.3, 1] }
              : { type: 'spring', stiffness: 260, damping: 26 }
          }
        >
          <svg viewBox="0 0 356 270" className="h-full w-full drop-shadow-2xl" fill="none">
            <defs>
              <linearGradient id="ogeeFlapGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#14323A" />
                <stop offset="55%" stopColor="#0E2228" />
                <stop offset="100%" stopColor="#081519" />
              </linearGradient>
            </defs>
            {/* Outer scalloped ogee arch flap */}
            <path
              d="M0 156 C0 96 58 64 114 38 C144 24 164 10 178 2 C192 10 212 24 242 38 C298 64 356 96 356 156 C332 184 300 184 272 204 C242 224 218 242 178 266 C138 242 114 224 84 204 C56 184 24 184 0 156 Z"
              fill="url(#ogeeFlapGrad)"
              stroke="#C8A24A"
              strokeWidth="1.6"
            />
            {/* Inner hairline scalloped antique-gold border */}
            <path
              d="M12 152 C14 100 66 72 118 48 C146 35 165 22 178 14 C191 22 210 35 238 48 C290 72 342 100 344 152 C320 175 292 176 266 194 C238 214 216 230 178 252 C140 230 118 214 90 194 C64 176 36 175 12 152 Z"
              stroke="#F2D88F"
              strokeWidth="0.9"
              opacity="0.72"
            />
            {/* Subtle non-figurative geometric star-diamond clasp */}
            <polygon points="178,196 192,216 178,236 164,216" stroke="#F2D88F" strokeWidth="1.1" fill="#0E2228" />
            <circle cx="178" cy="216" r="4" fill="#C8A24A" />
          </svg>
        </motion.div>
      </div>
    </motion.div>
  );
}
