'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import type { ThemeConfig } from '@/lib/themes/registry';

interface JaaliShadowSweepProps {
  theme: ThemeConfig;
  animating: boolean;
  prefersReduced: boolean;
}

/**
 * Islamic Classic (RTL-ready) — Backlit Jaali Shadow Sweeper.
 * Reuses `public/themes/mughal-jaali/doors.webp` with a translating 8-point geometric
 * shadow layer and diagonal warm amber lantern glow (zero CSS filter: blur animation).
 */
export function JaaliShadowSweep({ theme, animating, prefersReduced }: JaaliShadowSweepProps) {
  const { palette, artAssets } = theme;
  const [imgErr, setImgErr] = useState(false);
  const src = artAssets.doorsImage ?? '/themes/mughal-jaali/doors.webp';
  const showImg = !imgErr;

  return (
    <>
      {/* Left 50% hinged jaali door */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-y-0 start-0 z-20 w-1/2 origin-left overflow-hidden shadow-2xl"
        style={{ transformStyle: 'preserve-3d', backfaceVisibility: 'hidden' }}
        animate={animating ? { rotateY: -108, opacity: 0.96 } : { rotateY: 0, opacity: 1 }}
        transition={{ duration: 2.35, ease: [0.16, 1, 0.3, 1], delay: 0.42 }}
      >
        {showImg ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt=""
            onError={() => setImgErr(true)}
            className="absolute left-0 top-0 h-full w-[200%] max-w-none object-cover object-center"
          />
        ) : (
          <div className="h-full w-full" style={{ backgroundColor: palette.doorPrimary }} />
        )}
        <motion.div
          className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/65 via-black/20 to-transparent"
          animate={animating ? { opacity: 0.78 } : { opacity: 0.14 }}
          transition={{ duration: 2.1, ease: [0.16, 1, 0.3, 1], delay: 0.35 }}
        />
      </motion.div>

      {/* Right 50% hinged jaali door */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-y-0 end-0 z-20 w-1/2 origin-right overflow-hidden shadow-2xl"
        style={{ transformStyle: 'preserve-3d', backfaceVisibility: 'hidden' }}
        animate={animating ? { rotateY: 108, opacity: 0.96 } : { rotateY: 0, opacity: 1 }}
        transition={{ duration: 2.35, ease: [0.16, 1, 0.3, 1], delay: 0.42 }}
      >
        {showImg ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt=""
            className="absolute right-0 top-0 h-full w-[200%] max-w-none object-cover object-center"
          />
        ) : (
          <div className="h-full w-full" style={{ backgroundColor: palette.doorPrimary }} />
        )}
        <motion.div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/65 via-black/20 to-transparent"
          animate={animating ? { opacity: 0.78 } : { opacity: 0.14 }}
          transition={{ duration: 2.1, ease: [0.16, 1, 0.3, 1], delay: 0.35 }}
        />
      </motion.div>

      {/* Translating 8-point geometric shadow overlay + diagonal amber lantern sweep */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
        animate={animating ? { opacity: [0.45, 0.9, 0] } : { opacity: 0.35 }}
        transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Crisp SVG 8-point geometric lattice shadow translating via GPU transform */}
        <motion.svg
          viewBox="0 0 430 800"
          className="absolute inset-0 h-full w-full opacity-25 mix-blend-multiply"
          animate={
            prefersReduced
              ? { x: 0 }
              : animating
                ? { x: 38, y: -18 }
                : { x: [-16, 16, -16] }
          }
          transition={
            animating
              ? { duration: 2.0, ease: [0.16, 1, 0.3, 1] }
              : { duration: 11, repeat: Infinity, ease: 'easeInOut' }
          }
        >
          {[140, 320, 500, 680].map((cy) =>
            [110, 215, 320].map((cx) => (
              <g key={`${cx}-${cy}`} transform={`translate(${cx},${cy})`}>
                <rect x="-26" y="-26" width="52" height="52" fill="none" stroke="#051611" strokeWidth="2.5" />
                <rect
                  x="-26"
                  y="-26"
                  width="52"
                  height="52"
                  transform="rotate(45)"
                  fill="none"
                  stroke="#051611"
                  strokeWidth="2.5"
                />
              </g>
            ))
          )}
        </motion.svg>

        {/* Diagonal warm amber lantern glow beam sweeping across lattice */}
        <motion.div
          className="absolute -inset-y-20 -start-1/2 w-[110%] -rotate-12"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,216,130,0.08) 35%, rgba(255,220,128,0.48) 50%, rgba(223,185,98,0.12) 65%, transparent 100%)',
          }}
          animate={
            animating
              ? { x: ['0%', '195%'] }
              : prefersReduced
                ? { x: '60%', opacity: 0.2 }
                : { x: ['10%', '120%', '10%'] }
          }
          transition={
            animating
              ? { duration: 1.8, ease: [0.16, 1, 0.3, 1] }
              : { duration: 9, repeat: Infinity, ease: 'easeInOut' }
          }
        />
      </motion.div>
    </>
  );
}
