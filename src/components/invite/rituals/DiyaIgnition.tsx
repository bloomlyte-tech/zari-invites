'use client';

import { motion } from 'motion/react';
import type { ThemeConfig } from '@/lib/themes/registry';

interface DiyaIgnitionProps {
  theme: ThemeConfig;
  animating: boolean;
  prefersReduced: boolean;
}

/**
 * Hindu Classic — Diya Wick Ignition.
 * Dark warm mandap silhouette with a finely detailed antique-brass SVG diya;
 * tapping sparks a multi-layered warm flame and expanding golden radial light bloom.
 */
export function DiyaIgnition({ theme, animating, prefersReduced }: DiyaIgnitionProps) {
  const { palette } = theme;

  return (
    <motion.div
      aria-hidden="true"
      className="absolute inset-0 z-20 flex items-center justify-center overflow-hidden"
      style={{
        background: `radial-gradient(circle at 50% 56%, #2F160C 0%, #170907 58%, #090404 100%)`,
      }}
      animate={animating ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1], delay: 1.85 }}
    >
      {/* Subtle carved mandap arch silhouette illuminated outward on ignition */}
      <motion.svg
        viewBox="0 0 430 800"
        className="absolute inset-0 h-full w-full"
        fill="none"
        animate={animating ? { opacity: [0.22, 0.85, 0.25], scale: [1, 1.04, 1.08] } : { opacity: 0.22, scale: 1 }}
        transition={{ duration: 2.3, ease: [0.16, 1, 0.3, 1] }}
      >
        <path
          d="M42 800 L42 290 C42 210 112 180 158 138 C186 112 200 84 215 62 C230 84 244 112 272 138 C318 180 388 210 388 290 L388 800"
          stroke={palette.accent}
          strokeWidth="2.2"
        />
        <path
          d="M66 800 L66 306 C66 232 126 202 168 164 C192 142 204 120 215 104 C226 120 238 142 262 164 C304 202 364 232 364 306 L364 800"
          stroke="#F2D88F"
          strokeWidth="1"
          opacity="0.65"
        />
        {/* Hanging bell silhouettes at upper corners */}
        <path d="M98 190 L98 242 M88 258 C88 244 108 244 108 258 Z" stroke={palette.accent} strokeWidth="1.4" opacity="0.7" />
        <path d="M332 190 L332 242 M322 258 C322 244 342 244 342 258 Z" stroke={palette.accent} strokeWidth="1.4" opacity="0.7" />
      </motion.svg>

      {/* Expanding golden radial ignition light bloom */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 60%, rgba(255,232,148,0.96) 0%, rgba(242,169,59,0.55) 26%, rgba(184,115,34,0.18) 52%, transparent 74%)',
        }}
        initial={{ opacity: 0.08, scale: 0.28 }}
        animate={
          animating
            ? { opacity: [0.25, 1, 0.9, 0], scale: [0.35, 1.35, 2.2, 2.6] }
            : prefersReduced
              ? { opacity: 0.14, scale: 0.45 }
              : { opacity: [0.08, 0.18, 0.08], scale: [0.28, 0.34, 0.28] }
        }
        transition={
          animating
            ? { duration: 2.4, ease: [0.16, 1, 0.3, 1] }
            : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
        }
      />

      {/* Finely detailed antique-brass SVG diya positioned beneath center trigger */}
      <div className="relative mt-44 flex flex-col items-center">
        {/* Multi-layer organic flame (sparks brightly on tap) */}
        <motion.svg
          viewBox="0 0 80 110"
          className="-mb-5 h-24 w-16"
          style={{ transformOrigin: '50% 92%' }}
          initial={{ scale: 0.32, opacity: 0.38 }}
          animate={
            animating
              ? {
                  scale: [0.45, 1.32, 1.16, 1.24, 1.05],
                  opacity: [0.7, 1, 1, 0.95, 0],
                  scaleX: [0.9, 1.08, 0.94, 1.02, 0.95],
                }
              : prefersReduced
                ? { scale: 0.45, opacity: 0.55 }
                : {
                    scale: [0.34, 0.42, 0.34],
                    opacity: [0.42, 0.68, 0.42],
                  }
          }
          transition={
            animating
              ? { duration: 2.1, ease: [0.16, 1, 0.3, 1] }
              : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }
          }
        >
          <path d="M40 8 C18 46 14 76 40 98 C66 76 62 46 40 8 Z" fill="#E67E22" opacity="0.88" />
          <path d="M40 24 C24 52 24 76 40 94 C56 76 56 52 40 24 Z" fill="#F4B41A" />
          <path d="M40 44 C31 62 31 78 40 90 C49 78 49 62 40 44 Z" fill="#FFF8DC" />
        </motion.svg>

        {/* Sculpted brass diya bowl */}
        <svg viewBox="0 0 220 96" className="h-20 w-44 drop-shadow-[0_12px_24px_rgba(0,0,0,0.65)]">
          <defs>
            <linearGradient id="brassDiya" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F2D88F" />
              <stop offset="48%" stopColor="#C8A24A" />
              <stop offset="100%" stopColor="#7A5219" />
            </linearGradient>
          </defs>
          <ellipse cx="110" cy="30" rx="84" ry="16" fill="#4A270E" stroke="url(#brassDiya)" strokeWidth="4" />
          <path d="M26 30 C32 76 68 82 110 82 C152 82 188 76 194 30 C168 42 52 42 26 30 Z" fill="url(#brassDiya)" />
          <path d="M52 54 Q110 72 168 54" fill="none" stroke="#FFF4C2" strokeWidth="1.2" opacity="0.55" />
          <rect x="82" y="80" width="56" height="8" rx="4" fill="#8F6B24" />
          <circle cx="110" cy="24" r="7" fill="#D9A648" />
        </svg>
      </div>
    </motion.div>
  );
}
