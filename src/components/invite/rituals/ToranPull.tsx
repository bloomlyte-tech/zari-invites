'use client';

import { motion } from 'motion/react';
import type { ThemeConfig } from '@/lib/themes/registry';

interface ToranPullProps {
  theme: ThemeConfig;
  animating: boolean;
  prefersReduced: boolean;
  onPullOpen: () => void;
}

const TORAN_BEADS = [26, 68, 110, 152, 194, 215, 236, 278, 320, 362, 404];

/**
 * Hindu Free — Marigold Toran Pull.
 * Overhead SVG marigold & mango-leaf toran with a hanging brass bell-tassel.
 * Guests can drag downward (`drag="y"`, elastic spring) OR tap to reveal the card.
 */
export function ToranPull({ theme, animating, prefersReduced, onPullOpen }: ToranPullProps) {
  const { palette } = theme;

  return (
    <motion.div
      className="absolute inset-0 z-20 flex flex-col items-center overflow-hidden"
      style={{
        background: `radial-gradient(circle at 50% 30%, #FFFBF0 0%, ${palette.doorPrimary} 68%, ${palette.doorSecondary} 100%)`,
      }}
      animate={animating ? { y: '-102%', opacity: 0 } : { y: '0%', opacity: 1 }}
      transition={{ duration: 2.15, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
    >
      {/* Overhead mango-leaf & marigold garland bouncing on pull */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 430 156"
        className="w-full shrink-0"
        style={{ transformOrigin: '50% 0%' }}
        animate={
          animating
            ? { y: [0, 18, -12, 0] }
            : prefersReduced
              ? { y: 0 }
              : { rotate: [-0.8, 0.8, -0.8] }
        }
        transition={
          animating
            ? { duration: 0.65, ease: [0.16, 1, 0.3, 1] }
            : { duration: 5.2, repeat: Infinity, ease: 'easeInOut' }
        }
      >
        <path d="M0 16 Q108 66 215 24 Q322 66 430 16" fill="none" stroke="#2F5A27" strokeWidth="10" strokeLinecap="round" />
        {/* Mango leaves */}
        {[40, 82, 124, 166, 264, 306, 348, 390].map((lx) => (
          <path
            key={lx}
            d={`M${lx} 30 C${lx - 9} 56 ${lx - 6} 76 ${lx} 90 C${lx + 6} 76 ${lx + 9} 56 ${lx} 30 Z`}
            fill="#3B6E30"
            stroke="#24481D"
            strokeWidth="1"
          />
        ))}
        {/* Marigold garlands */}
        {TORAN_BEADS.map((cx, i) => {
          if (cx === 215) return null;
          const drop = i % 2 === 0 ? 58 : 74;
          return (
            <g key={cx}>
              <line x1={cx} y1="30" x2={cx} y2={drop - 8} stroke="#C8A24A" strokeWidth="1.2" />
              <circle cx={cx} cy={drop} r="9" fill={i % 2 === 0 ? '#E67E22' : '#F4B41A'} />
              <circle cx={cx} cy={drop} r="4" fill="#B84414" opacity="0.5" />
            </g>
          );
        })}
      </motion.svg>

      {/* Center cord & draggable brass bell-tassel cue */}
      <motion.div
        aria-hidden="true"
        className="h-36 w-[2px] origin-top"
        style={{
          background: 'linear-gradient(180deg, #C8A24A 0%, #8F6B24 100%)',
        }}
        animate={animating ? { scaleY: 1.25 } : { scaleY: 1 }}
        transition={{ duration: 0.35 }}
      />

      {!animating && (
        <motion.div
          drag={prefersReduced ? false : 'y'}
          dragConstraints={{ top: 0, bottom: 72 }}
          dragElastic={0.45}
          dragSnapToOrigin
          onDragEnd={(_, info) => {
            if (info.offset.y > 28) onPullOpen();
          }}
          className="relative z-40 mt-28 flex cursor-grab flex-col items-center gap-1 active:cursor-grabbing"
          style={{ touchAction: 'none' }}
        >
          <span
            className="h-5 w-5 rounded-full border-2 border-[#F2D88F] bg-[#C8A24A] shadow-md"
          />
          <span className="mt-2 rounded-full border border-[#F2D88F]/50 bg-[#0B0B0C]/75 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FAF6F0] backdrop-blur-md">
            Pull Down
          </span>
        </motion.div>
      )}
    </motion.div>
  );
}
