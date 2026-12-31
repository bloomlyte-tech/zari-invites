'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { motion } from 'motion/react';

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
 * Branded Matte Obsidian & Gold App Launch Splash Animation (CR-18).
 * - Plays once per browser session (~1.2s) and releases pointer-events on fade start.
 * - Never blocks guest invitation routes (/i/, /invite/, /demo/).
 * - Skips immediately when prefers-reduced-motion: reduce is active.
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
      className={`fixed inset-0 z-[9999] flex h-[100dvh] flex-col items-center justify-center gap-5 bg-[#0B0B0C] px-6 ${
        phase === 'fading' ? 'pointer-events-none' : 'cursor-pointer'
      }`}
    >
      <div className="relative h-28 w-28 overflow-hidden rounded-full border border-[#C8A24A]/55 bg-[#0B0B0C] shadow-[0_0_48px_rgba(200,162,74,0.22)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/zari-logo-black.svg"
          alt="Zari"
          className="h-full w-full object-contain p-1.5"
        />
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -start-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#FFF6D6]/45 to-transparent"
          initial={{ x: '0%' }}
          animate={{ x: '460%' }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>

      <span className="font-serif text-2xl font-medium tracking-[0.38em] text-[#F2D88F]">
        ZARI
      </span>

      <div className="h-[1.5px] w-32 overflow-hidden rounded-full bg-[#C8A24A]/20">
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
