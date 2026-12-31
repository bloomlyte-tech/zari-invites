'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { motion } from 'motion/react';
import {
  ZariCrestInnerRingSvg,
  ZariCrestMonogramSvg,
  ZariCrestOuterRingSvg,
} from '@/components/ui/ZariCrestLayers';

const SPLASH_KEY = 'zari_splash_seen';
const GUEST_PREFIXES = ['/i/', '/invite/', '/demo'];

function isGuestRoute(pathname: string): boolean {
  return GUEST_PREFIXES.some((p) => pathname.startsWith(p));
}

function getShouldSkipSplash(): boolean {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    return window.sessionStorage.getItem(SPLASH_KEY) === '1';
  } catch {
    return true;
  }
}

/**
 * Branded Matte Deep Burgundy (#3B0D19) & Antique Gold App Launch Splash (CR-31).
 * Seamless visual continuation from the burgundy OS launch icon into the hero plaque.
 */
export function AppLaunchSplash() {
  const pathname = usePathname() ?? '/';
  const skipInitially = useSyncExternalStore(() => () => {}, getShouldSkipSplash, () => true);
  const [phase, setPhase] = useState<'visible' | 'fading' | 'done'>('visible');

  const blocked = isGuestRoute(pathname) || skipInitially || phase === 'done';

  useEffect(() => {
    if (blocked) return;
    try {
      window.sessionStorage.setItem(SPLASH_KEY, '1');
    } catch {
      // ignore storage errors
    }
    const fadeTimer = window.setTimeout(() => setPhase('fading'), 950);
    const doneTimer = window.setTimeout(() => setPhase('done'), 1450);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [blocked]);

  if (blocked) return null;

  return (
    <motion.div
      role="presentation"
      onClick={() => setPhase('fading')}
      initial={{ opacity: 1 }}
      animate={{ opacity: phase === 'fading' ? 0 : 1 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      style={{
        backgroundColor: '#3B0D19',
        backgroundImage:
          'radial-gradient(circle at 50% 42%, #471120 0%, #3B0D19 54%, #290710 100%)',
      }}
      className={`fixed inset-0 z-[9999] flex h-[100dvh] flex-col items-center justify-center gap-3 px-6 ${
        phase === 'fading' ? 'pointer-events-none' : 'cursor-pointer'
      }`}
    >
      {/* Pure-SVG subtle matte velvet micro-grain */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07] mix-blend-soft-light"
      >
        <filter id="zariSplashGrain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#zariSplashGrain)" />
      </svg>

      {/* Counter-rotating outer lotus & inner filigree crest around stationary Z */}
      <div className="relative z-10 flex h-36 w-36 items-center justify-center sm:h-40 sm:w-40">
        <ZariCrestOuterRingSvg className="absolute inset-0 h-full w-full motion-safe:animate-[spin_28s_linear_infinite]" />
        <ZariCrestInnerRingSvg className="absolute inset-0 h-full w-full motion-safe:animate-[spin_18s_linear_infinite_reverse]" />
        <ZariCrestMonogramSvg className="relative z-10 h-full w-full" />
      </div>

      <span className="zari-wordmark-glow relative z-10 select-none font-serif text-[32px] font-medium leading-none tracking-[0.26em]">
        ZARI
      </span>

      <div className="relative z-10 mt-2 h-[1.5px] w-32 overflow-hidden rounded-full bg-[#C8A24A]/22">
        <motion.div
          className="h-full w-full origin-left bg-gradient-to-r from-[#8F6B24] via-[#F2D88F] to-[#C8A24A]"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </motion.div>
  );
}
