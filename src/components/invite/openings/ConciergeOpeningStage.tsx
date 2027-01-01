'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import type { ThemeConfig } from '@/lib/themes/registry';
import type { Dictionary } from '@/lib/i18n';

export const CONCIERGE_OPENING_IDS = new Set([
  'courtyard-lantern-atelier',
  'grand-premiere-gala',
  'story-reel-premiere',
  'monograph-spread-folio',
  'destination-passport-pass',
  'vinyl-voice-postcard',
]);

interface ConciergeOpeningStageProps {
  theme: ThemeConfig;
  hostNames: string;
  eventYear?: string;
  storyChapterCount?: number;
  dict: Dictionary;
  isOpen: boolean;
  onOpen: () => void;
}

/**
 * CR-49: Bespoke one-time tactile opening reveals for all 6 Concierge Studio Editions.
 * - Strictly `openingInteraction: 'tap'`, single clean hint pill, zero SFX, zero `STAMPED ✓` body toggles
 * - Inline SVG + GPU-only CSS/Motion transforms (zero heavy 3D libraries)
 * - Under `prefers-reduced-motion: reduce`, parent sets `isOpen = true` immediately so cover shows at opacity 1
 */
export function ConciergeOpeningStage({
  theme,
  hostNames,
  eventYear,
  storyChapterCount = 5,
  dict,
  isOpen,
  onOpen,
}: ConciergeOpeningStageProps) {
  const [phase, setPhase] = useState<'idle' | 'active' | 'exit'>('idle');
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  // Reset phase when user hits Replay
  useEffect(() => {
    if (!isOpen) {
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
      const raf = window.requestAnimationFrame(() => setPhase('idle'));
      return () => window.cancelAnimationFrame(raf);
    }
  }, [isOpen]);

  if (isOpen && phase === 'idle') return null;
  if (isOpen) return null;

  const yearLabel = (eventYear || String(new Date().getFullYear())).slice(0, 4);
  const { palette } = theme;

  const triggerOpen = () => {
    if (phase !== 'idle') return;
    setPhase('active');

    let exitDelay = 520;
    let completeDelay = 900;

    if (theme.id === 'monograph-spread-folio' || theme.id === 'courtyard-lantern-atelier') {
      exitDelay = 850;
      completeDelay = 1200;
    } else if (theme.id === 'vinyl-voice-postcard') {
      exitDelay = 420;
      completeDelay = 720;
    } else {
      // grand-premiere-gala, story-reel-premiere, destination-passport-pass = 900ms total
      exitDelay = 520;
      completeDelay = 900;
    }

    timersRef.current.push(
      window.setTimeout(() => setPhase('exit'), exitDelay),
      window.setTimeout(() => onOpen(), completeDelay)
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerOpen();
    }
  };

  const isClapper =
    theme.id === 'grand-premiere-gala' || theme.id === 'story-reel-premiere';
  const isMonograph = theme.id === 'monograph-spread-folio';
  const isPassport = theme.id === 'destination-passport-pass';
  const isVinyl = theme.id === 'vinyl-voice-postcard';
  const isLantern = theme.id === 'courtyard-lantern-atelier';

  const paddedChapters = String(Math.max(2, storyChapterCount)).padStart(2, '0');
  const slateLabel =
    theme.id === 'story-reel-premiere'
      ? `CHAPTER 01 · OF ${paddedChapters}`
      : 'SCENE 01 · TAKE 1';

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`${dict.tapToOpen} — ${theme.name}`}
      onClick={triggerOpen}
      onKeyDown={handleKeyDown}
      dir="ltr"
      className={`fixed inset-0 z-50 flex cursor-pointer select-none flex-col items-center justify-center overflow-hidden transition-opacity duration-400 ${
        phase === 'exit' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        backgroundColor: palette.backdrop,
        color: palette.ink,
      }}
    >
      {/* ── 1 & 2: Director's Clapperboard Slate (grand-premiere-gala & story-reel-premiere) ── */}
      {isClapper && (
        <div className="relative flex h-full w-full flex-col items-center justify-center px-6">
          {/* Spotlight beams parting outward */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div
              className="absolute left-1/2 top-0 h-[140%] w-40 -translate-x-full origin-top transition-transform duration-300 ease-out"
              style={{
                background: `linear-gradient(180deg, ${palette.accent}33 0%, transparent 72%)`,
                transform:
                  phase === 'idle'
                    ? 'translateX(-85%) rotate(-8deg)'
                    : 'translateX(-170%) rotate(-24deg)',
              }}
            />
            <div
              className="absolute left-1/2 top-0 h-[140%] w-40 origin-top transition-transform duration-300 ease-out"
              style={{
                background: `linear-gradient(180deg, ${palette.accent}33 0%, transparent 72%)`,
                transform:
                  phase === 'idle'
                    ? 'translateX(-15%) rotate(8deg)'
                    : 'translateX(70%) rotate(24deg)',
              }}
            />
          </div>

          <div className="relative z-10 w-full max-w-[320px]">
            {/* Hinged Clapper Arm */}
            <motion.div
              animate={{ rotate: phase === 'idle' ? -18 : 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: '12px 100%', borderColor: palette.accent }}
              className="mb-0.5 h-10 w-full overflow-hidden rounded-t-md border-2 bg-[#121114] shadow-xl"
            >
              <svg viewBox="0 0 320 40" className="h-full w-full" aria-hidden="true">
                {[-20, 40, 100, 160, 220, 280].map((x) => (
                  <polygon
                    key={x}
                    points={`${x},0 ${x + 30},0 ${x + 10},40 ${x - 20},40`}
                    fill={palette.accent}
                  />
                ))}
              </svg>
            </motion.div>

            {/* Clapperboard Base Slate */}
            <div
              className="rounded-b-xl border-2 px-6 py-7 text-center shadow-2xl"
              style={{
                backgroundColor: palette.surfaceAlt,
                borderColor: palette.accent,
              }}
            >
              <p
                className="font-mono text-[10px] font-semibold uppercase tracking-[0.26em]"
                style={{ color: palette.accent }}
              >
                {slateLabel}
              </p>
              <div
                className="mx-auto my-3 h-px w-full"
                style={{ backgroundColor: palette.accentSoft }}
              />
              <h2
                className="font-serif text-2xl font-medium leading-snug"
                style={{ color: palette.ink }}
              >
                {hostNames}
              </h2>
              <p
                className="mt-2 font-sans text-[10px] uppercase tracking-[0.2em]"
                style={{ color: palette.inkMuted }}
              >
                {theme.motifLabel} · {yearLabel}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── 3: Silk Ribbon Untie & Left-Spine Book Open (monograph-spread-folio) ── */}
      {isMonograph && (
        <div
          className="relative flex h-full w-full items-center justify-center px-6"
          style={{ perspective: '1400px' }}
        >
          <div className="relative h-[390px] w-full max-w-[290px]">
            {/* Underlying Page 01 peeking as cover swings */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-center rounded-r-xl rounded-l-sm border px-6 text-center shadow-inner transition-opacity duration-300"
              style={{
                backgroundColor: '#FFFDF9',
                borderColor: '#C8A24A',
                color: '#1A2332',
                opacity: phase === 'idle' ? 0.35 : 1,
              }}
            >
              <p className="font-sans text-[9px] font-semibold uppercase tracking-[0.28em] text-[#9A7622]">
                PAGE 01
              </p>
              <div className="my-3 h-px w-12 bg-[#9A7622]/50" />
              <p className="font-serif text-2xl italic">{hostNames}</p>
            </div>

            {/* Embossed Linen Hardcover hinged at left spine */}
            <motion.div
              animate={{ rotateY: phase === 'idle' ? 0 : -115 }}
              transition={{ duration: 0.7, delay: phase === 'idle' ? 0 : 0.2, ease: [0.33, 1, 0.68, 1] }}
              style={{
                transformOrigin: 'left center',
                transformStyle: 'preserve-3d',
                backfaceVisibility: 'hidden',
                backgroundColor: '#EFE9DE',
                borderColor: '#9A7622',
                color: '#1A2332',
              }}
              className="absolute inset-0 flex flex-col items-center justify-center rounded-r-xl rounded-l-sm border-2 px-6 text-center shadow-2xl"
            >
              <div className="pointer-events-none absolute inset-3 rounded-sm border border-[#9A7622]/45" />
              <p className="font-sans text-[9px] font-semibold uppercase tracking-[0.28em] text-[#9A7622]">
                MONOGRAPH · VOL. I
              </p>
              <h2 className="mt-3 font-serif text-2xl font-medium leading-snug text-[#1A2332]">
                {hostNames}
              </h2>
              <p className="mt-2 font-serif text-xs italic text-[#4A5568]">{yearLabel}</p>
            </motion.div>

            {/* Horizontal silk ribbon sliding free on tap */}
            <motion.div
              aria-hidden="true"
              animate={{
                x: phase === 'idle' ? 0 : '125%',
                opacity: phase === 'idle' ? 1 : 0,
              }}
              transition={{ duration: 0.22, ease: [0.32, 0, 0.67, 0] }}
              className="pointer-events-none absolute left-0 right-0 top-1/2 z-20 flex h-6 -translate-y-1/2 items-center justify-center shadow-md"
              style={{ background: 'linear-gradient(90deg, #9A7622 0%, #D8B25E 50%, #9A7622 100%)' }}
            >
              <span className="h-3.5 w-3.5 rotate-45 border border-[#FFFDF9]/80 bg-[#1A2332]" />
            </motion.div>
          </div>
        </div>
      )}

      {/* ── 4: Passport Flip & Circular Terracotta Visa Stamp Thump (destination-passport-pass) ── */}
      {isPassport && (
        <div
          className="relative flex h-full w-full items-center justify-center px-6"
          style={{ perspective: '1200px' }}
        >
          <motion.div
            animate={{ rotateY: phase === 'idle' ? 0 : -14, scale: phase === 'idle' ? 1 : 0.98 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-[390px] w-full max-w-[285px] flex-col items-center justify-center rounded-2xl border-2 px-6 text-center shadow-2xl"
            style={{
              background: 'linear-gradient(160deg, #1B2D47 0%, #142136 58%, #0C1524 100%)',
              borderColor: '#C8A24A',
              color: '#F6F0E4',
            }}
          >
            <div className="pointer-events-none absolute inset-2.5 rounded-xl border border-dashed border-[#C8A24A]/45" />
            <p className="font-sans text-[10px] font-bold uppercase tracking-[0.34em] text-[#C8A24A]">
              PASSPORT
            </p>
            {/* Geometric compass emblem (strictly non-figurative) */}
            <svg viewBox="0 0 120 120" className="my-4 h-24 w-24" aria-hidden="true">
              <circle cx="60" cy="60" r="46" fill="none" stroke="#C8A24A" strokeWidth="1.4" />
              <circle cx="60" cy="60" r="36" fill="none" stroke="#C8A24A" strokeWidth="0.7" strokeDasharray="3 3" opacity="0.65" />
              <path
                d="M60 22 L66 54 L98 60 L66 66 L60 98 L54 66 L22 60 L54 54 Z"
                fill="rgba(200,162,74,0.18)"
                stroke="#C8A24A"
                strokeWidth="1.2"
              />
              <circle cx="60" cy="60" r="4" fill="#C8A24A" />
            </svg>
            <h2 className="font-serif text-xl font-medium tracking-wide">{hostNames}</h2>

            {/* Circular Terracotta Ink Stamp thumping onto page on tap */}
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={
                phase === 'idle'
                  ? { scale: 2.1, opacity: 0, rotate: -22 }
                  : { scale: 1, opacity: 0.96, rotate: -12 }
              }
              transition={{ type: 'spring', stiffness: 420, damping: 20, delay: phase === 'idle' ? 0 : 0.2 }}
              className="pointer-events-none absolute bottom-10 right-5 flex h-24 w-24 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#9E4A36] bg-[#F6F0E4]/95 text-[#9E4A36] shadow-lg"
            >
              <span className="font-sans text-[9px] font-extrabold uppercase tracking-[0.18em]">
                INVITED
              </span>
              <span className="mt-0.5 font-mono text-[11px] font-bold">· {yearLabel} ·</span>
            </motion.div>
          </motion.div>
        </div>
      )}

      {/* ── 5: Swinging Brass Tonearm onto Outer Groove (vinyl-voice-postcard) ── */}
      {isVinyl && (
        <div className="relative flex h-full w-full items-center justify-center px-6">
          <div className="relative flex h-64 w-64 items-center justify-center rounded-2xl border-2 border-[#C8A24A]/55 bg-[#3B0D19] p-5 shadow-2xl">
            {/* Vinyl Brass Disc */}
            <div
              className={`relative flex h-48 w-48 items-center justify-center rounded-full border-2 border-[#C8A24A] shadow-xl ${
                phase !== 'idle' ? 'animate-[spin_6s_linear_infinite]' : ''
              }`}
              style={{
                background:
                  'radial-gradient(circle at center, #3B0D19 0%, #3B0D19 18%, #C8A24A 19%, #8F6B24 34%, #1B1614 35%, #2B2320 52%, #161210 68%, #362C27 84%, #1B1614 100%)',
              }}
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#F2D88F]/70 bg-[#3B0D19] font-serif text-[10px] tracking-widest text-[#F2D88F]">
                45
              </span>
            </div>

            {/* Antique-Gold Brass Tonearm pivoting from top-right onto outer groove */}
            <motion.div
              aria-hidden="true"
              animate={{ rotate: phase === 'idle' ? -24 : 18 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: '100% 10%' }}
              className="pointer-events-none absolute right-5 top-5 h-32 w-2.5"
            >
              <div className="mx-auto h-4 w-4 -translate-x-[3px] rounded-full border border-[#F2D88F] bg-[#C8A24A] shadow" />
              <div className="mx-auto h-24 w-1 rounded-full bg-gradient-to-b from-[#F2D88F] to-[#8F6B24]" />
              <div className="mx-auto h-4 w-3 rounded-sm border border-[#F2D88F]/80 bg-[#1B1614]" />
            </motion.div>
          </div>
        </div>
      )}

      {/* ── 6: Brass Fanous Ignition & 8-Point Rub el Hizb Jaali Glow (courtyard-lantern-atelier) ── */}
      {isLantern && (
        <div
          className="relative flex h-full w-full items-center justify-center overflow-hidden px-6"
          style={{
            background: 'radial-gradient(circle at 50% 42%, #163C33 0%, #0E2620 52%, #081713 100%)',
          }}
        >
          {/* Expanding 8-Point Rub el Hizb Geometric Star-Polygon Halo */}
          <motion.svg
            viewBox="0 0 240 240"
            aria-hidden="true"
            animate={{
              scale: phase === 'idle' ? 0.55 : 2.15,
              opacity: phase === 'idle' ? 0.22 : 0.72,
              rotate: phase === 'idle' ? 0 : 22.5,
            }}
            transition={{ duration: 0.55, delay: phase === 'idle' ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute h-64 w-64"
          >
            <g transform="translate(120 120)" fill="rgba(242,216,143,0.08)" stroke="#C8A24A" strokeWidth="1.2">
              <rect x="-56" y="-56" width="112" height="112" />
              <rect x="-56" y="-56" width="112" height="112" transform="rotate(45)" />
            </g>
            <circle cx="120" cy="120" r="88" fill="none" stroke="#F2D88F" strokeWidth="0.6" opacity="0.45" />
          </motion.svg>

          {/* Geometric Brass Courtyard Fanous Lantern */}
          <div className="relative z-10 flex flex-col items-center">
            <svg viewBox="0 0 120 180" className="h-44 w-28" aria-hidden="true">
              <defs>
                <radialGradient id="fanous-ignite" cx="50%" cy="54%" r="50%">
                  <stop offset="0%" stopColor="#FFF5C8" stopOpacity={phase === 'idle' ? 0.28 : 0.95} />
                  <stop offset="55%" stopColor="#C8A24A" stopOpacity={phase === 'idle' ? 0.08 : 0.42} />
                  <stop offset="100%" stopColor="#081713" stopOpacity="0" />
                </radialGradient>
              </defs>
              <line x1="60" y1="0" x2="60" y2="38" stroke="#C8A24A" strokeWidth="1.6" />
              <circle cx="60" cy="40" r="4" fill="none" stroke="#C8A24A" strokeWidth="1.2" />
              <path d="M40 62 L60 44 L80 62 Z" fill="#C8A24A" />
              <path
                d="M36 64 L84 64 L74 134 L46 134 Z"
                fill="url(#fanous-ignite)"
                stroke="#F2D88F"
                strokeWidth="1.8"
              />
              {/* Non-figurative lattice inner ribs */}
              <line x1="60" y1="64" x2="60" y2="134" stroke="#C8A24A" strokeWidth="0.9" opacity="0.7" />
              <line x1="41" y1="98" x2="79" y2="98" stroke="#C8A24A" strokeWidth="0.8" opacity="0.6" />
              <circle
                cx="60"
                cy="98"
                r={phase === 'idle' ? 5 : 10}
                fill="#FFF4C2"
                opacity={phase === 'idle' ? 0.45 : 0.96}
                className="transition-all duration-300"
              />
              <path d="M42 134 L78 134 L60 156 Z" fill="#C8A24A" />
              <circle cx="60" cy="162" r="3" fill="#F2D88F" />
            </svg>
            <p className="mt-2 font-serif text-xl font-medium tracking-wide text-[#F5EFE4]">
              {hostNames}
            </p>
          </div>
        </div>
      )}

      {/* Single Clean Whisper Hint Pill */}
      <div
        className={`pointer-events-none fixed inset-x-0 bottom-9 z-20 flex justify-center transition-opacity duration-200 ${
          phase === 'idle' ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <span
          className="inline-flex items-center rounded-full border px-4 py-2 font-sans text-[10px] font-semibold uppercase tracking-[0.2em] backdrop-blur-md"
          style={{
            borderColor: 'rgba(200, 162, 74, 0.55)',
            backgroundColor: 'rgba(11, 11, 12, 0.72)',
            color: '#F2D88F',
          }}
        >
          {dict.tapToOpen}
        </span>
      </div>
    </div>
  );
}
