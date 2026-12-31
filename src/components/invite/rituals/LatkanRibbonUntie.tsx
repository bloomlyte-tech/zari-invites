'use client';

import { motion } from 'motion/react';
import type { ThemeConfig } from '@/lib/themes/registry';

interface LatkanRibbonUntieProps {
  theme: ThemeConfig;
  animating: boolean;
  prefersReduced: boolean;
  onUntieOpen: () => void;
}

/**
 * Tactile Silk Ribbon & Gold Beaded Latkan Tassel Ritual.
 * Draped ribbons meet at dead-center beneath an ornate hanging gold latkan.
 * Guests can drag the tassel downward (`drag="y"`, elastic spring resistance)
 * OR tap the knot to unknot and glide both ribbons gracefully aside (2.4s).
 */
export function LatkanRibbonUntie({
  theme,
  animating,
  prefersReduced,
  onUntieOpen,
}: LatkanRibbonUntieProps) {
  const { palette } = theme;

  return (
    <div
      className="absolute inset-0 z-20 flex items-center justify-center overflow-hidden"
      style={{
        background: `radial-gradient(circle at 50% 42%, ${palette.surfaceAlt} 0%, ${palette.doorSecondary} 100%)`,
      }}
    >
      {/* Left silk panel gliding gracefully aside */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-y-0 start-0 w-1/2 shadow-2xl"
        style={{
          background: `linear-gradient(125deg, ${palette.doorPrimary} 0%, ${palette.doorSecondary} 100%)`,
        }}
        animate={animating ? { x: '-104%', opacity: 0.9 } : { x: '0%', opacity: 1 }}
        transition={{ duration: 2.4, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
      >
        {/* Vertical silk ribbon edge & zari piping */}
        <span
          className="absolute inset-y-0 end-0 w-5"
          style={{
            background: `linear-gradient(90deg, ${palette.accentSoft} 0%, ${palette.accent} 55%, #F2D88F 100%)`,
          }}
        />
      </motion.div>

      {/* Right silk panel gliding gracefully aside */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-y-0 end-0 w-1/2 shadow-2xl"
        style={{
          background: `linear-gradient(-125deg, ${palette.doorPrimary} 0%, ${palette.doorSecondary} 100%)`,
        }}
        animate={animating ? { x: '104%', opacity: 0.9 } : { x: '0%', opacity: 1 }}
        transition={{ duration: 2.4, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
      >
        <span
          className="absolute inset-y-0 start-0 w-5"
          style={{
            background: `linear-gradient(-90deg, ${palette.accentSoft} 0%, ${palette.accent} 55%, #F2D88F 100%)`,
          }}
        />
      </motion.div>

      {/* Horizontal draped silk sash crossing dead center */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 h-14 -translate-y-1/2 shadow-lg"
        style={{
          background: `linear-gradient(180deg, ${palette.accent} 0%, #F2D88F 46%, #8F6B24 100%)`,
          opacity: 0.92,
        }}
        animate={animating ? { scaleY: 0, opacity: 0 } : { scaleY: 1, opacity: 0.92 }}
        transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
      />

      {/* Interactive gold beaded latkan tassel hanging below the center knot */}
      {!animating && (
        <motion.div
          drag={prefersReduced ? false : 'y'}
          dragConstraints={{ top: 0, bottom: 90 }}
          dragElastic={0.42}
          dragSnapToOrigin
          onDragEnd={(_, info) => {
            if (info.offset.y > 28) onUntieOpen();
          }}
          onClick={onUntieOpen}
          className="relative z-40 mt-52 flex cursor-grab flex-col items-center gap-1.5 active:cursor-grabbing"
          style={{ touchAction: 'none' }}
          animate={prefersReduced ? undefined : { rotate: [-1.4, 1.4, -1.4] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 64 118"
            className="h-28 w-16 drop-shadow-[0_8px_16px_rgba(0,0,0,0.45)]"
            fill="none"
          >
            {/* Hanging gold zari cord */}
            <line x1="32" y1="0" x2="32" y2="28" stroke="#F2D88F" strokeWidth="2.5" />
            {/* Stacked pearl/gold beads */}
            <circle cx="32" cy="30" r="6" fill="#F2D88F" stroke="#8F6B24" strokeWidth="1" />
            <circle cx="32" cy="40" r="4.5" fill="#C8A24A" />
            {/* Ornate bell cap */}
            <path d="M18 68 Q32 42 46 68 Z" fill="#C8A24A" stroke="#F2D88F" strokeWidth="1.2" />
            {/* Hanging silk fringe & bead drops */}
            {[20, 26, 32, 38, 44].map((x, idx) => (
              <g key={x}>
                <line
                  x1={x}
                  y1="68"
                  x2={x}
                  y2={idx === 2 ? 104 : idx % 2 === 1 ? 96 : 90}
                  stroke="#F2D88F"
                  strokeWidth="1.8"
                />
                <circle
                  cx={x}
                  cy={idx === 2 ? 106 : idx % 2 === 1 ? 98 : 92}
                  r="3.2"
                  fill={idx === 2 ? '#FFF8DC' : '#C8A24A'}
                />
              </g>
            ))}
          </svg>
          <span
            className="rounded-full border border-[#F2D88F]/50 bg-[#0B0B0C]/65 px-3 py-1 font-sans text-[9px] font-medium uppercase tracking-[0.2em] text-[#F2D88F] backdrop-blur-sm"
          >
            Tug ↓ or Tap Knot
          </span>
        </motion.div>
      )}
    </div>
  );
}
