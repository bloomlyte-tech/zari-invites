'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { Volume2, VolumeX } from 'lucide-react';
import type { OpeningStyle, SacredHeader } from '@/types/invitation';
import type { ThemeConfig } from '@/lib/themes/registry';
import type { Dictionary } from '@/lib/i18n';
import { MonogramCrest } from './MonogramCrest';
import { SacredHeaderMark } from './SacredHeaderMark';

interface OpeningStageProps {
  openingStyle: OpeningStyle;
  theme: ThemeConfig;
  hostNames: string;
  greetingLine: string;
  sacredHeader: SacredHeader;
  isRtl: boolean;
  dict: Dictionary;
  isOpen: boolean;
  onOpen: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

const AMBIENT_MOTES = [
  { x: '14%', y: '18%', size: 3, dur: 5.8, delay: 0.2 },
  { x: '82%', y: '24%', size: 2.5, dur: 6.4, delay: 1.1 },
  { x: '26%', y: '72%', size: 3, dur: 7.0, delay: 0.6 },
  { x: '76%', y: '66%', size: 2.5, dur: 5.4, delay: 1.7 },
  { x: '52%', y: '14%', size: 2, dur: 6.2, delay: 0.9 },
  { x: '18%', y: '48%', size: 2.5, dur: 6.8, delay: 2.0 },
  { x: '88%', y: '52%', size: 2, dur: 5.9, delay: 0.4 },
];

function playGentleChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.14;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.055, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.55);
    });
  } catch {
    // Ignore autoplay or restricted audio contexts.
  }
}

/** Swaying top marigold toran garland fallback for Rajputana Jharokha SVG doors */
function MarigoldToran() {
  const beads = [24, 62, 100, 138, 176, 214, 252, 290, 328, 366, 404];
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 430 96"
      className="pointer-events-none absolute inset-x-0 top-0 z-30 h-24 w-full"
      style={{ transformOrigin: '50% 0%' }}
      animate={{ rotate: [-1.1, 1.1, -1.1] }}
      transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
    >
      <path d="M0 10 Q107 52 215 16 Q322 52 430 10" fill="none" stroke="#2E5A27" strokeWidth="6" strokeLinecap="round" />
      <path d="M0 12 Q107 58 215 20 Q322 58 430 12" fill="none" stroke="#E67E22" strokeWidth="3.5" strokeDasharray="6 8" />
      {beads.map((cx, i) => {
        const isCenter = i === 5;
        const drop = isCenter ? 60 : i % 2 === 0 ? 44 : 52;
        return (
          <g key={cx}>
            <line x1={cx} y1={i % 2 === 0 ? 22 : 28} x2={cx} y2={drop - 8} stroke="#C8A24A" strokeWidth="1.2" />
            <circle cx={cx} cy={drop} r={isCenter ? 10 : 7.5} fill={i % 2 === 0 ? '#E67E22' : '#F4B41A'} />
            <circle cx={cx} cy={drop} r={isCenter ? 5 : 3.5} fill="#C0392B" opacity="0.55" />
          </g>
        );
      })}
    </motion.svg>
  );
}

/** Graceful SVG fallback for double doors when raster plate fails */
function DoorLeafSvgFallback({
  ornamentStyle,
  side,
  palette,
}: {
  ornamentStyle: ThemeConfig['ornamentStyle'];
  side: 'left' | 'right';
  palette: ThemeConfig['palette'];
}) {
  return (
    <svg
      viewBox="0 0 215 800"
      preserveAspectRatio="none"
      className="h-full w-full"
      style={{ transform: side === 'right' ? 'scaleX(-1)' : undefined }}
      aria-hidden="true"
    >
      <rect x="0" y="0" width="215" height="800" fill={palette.doorPrimary} />
      <rect x="12" y="18" width="194" height="764" fill="none" stroke={palette.accent} strokeWidth="2" opacity="0.72" />
      <path
        d={
          ornamentStyle === 'jaali'
            ? 'M28 690 L28 210 C28 150 95 120 202 84 L202 690 Z'
            : 'M32 680 L32 230 C32 180 84 140 202 84 L202 680 Z'
        }
        fill={palette.doorSecondary}
        stroke={palette.accent}
        strokeWidth="1.6"
      />
      <rect x="206" y="0" width="9" height="800" fill={palette.accent} opacity="0.9" />
      <circle cx="182" cy="400" r="14" fill="none" stroke={palette.accent} strokeWidth="3" />
    </svg>
  );
}

/** Graceful SVG fallback for curtains when raster plate fails */
function VelvetCurtainSvgFallback({
  side,
  palette,
}: {
  side: 'left' | 'right';
  palette: ThemeConfig['palette'];
}) {
  return (
    <svg
      viewBox="0 0 228 800"
      preserveAspectRatio="none"
      className="h-full w-full"
      style={{ transform: side === 'right' ? 'scaleX(-1)' : undefined }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`pfb-${side}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#080F22" />
          <stop offset="45%" stopColor={palette.doorPrimary} />
          <stop offset="100%" stopColor="#070C1C" />
        </linearGradient>
      </defs>
      {[0, 38, 76, 114, 152, 190].map((x) => (
        <rect key={x} x={x} y="0" width="40" height="800" fill={`url(#pfb-${side})`} />
      ))}
      <rect x="214" y="0" width="14" height="800" fill="#C8A24A" />
    </svg>
  );
}

export function OpeningStage({
  openingStyle,
  theme,
  hostNames,
  greetingLine,
  sacredHeader,
  isRtl,
  dict,
  isOpen,
  onOpen,
  soundEnabled,
  onToggleSound,
}: OpeningStageProps) {
  const prefersReduced = useReducedMotion();
  const [animating, setAnimating] = useState(false);
  const [rippleKey, setRippleKey] = useState(0);
  const [doorsErr, setDoorsErr] = useState(false);
  const [curtainsErr, setCurtainsErr] = useState(false);
  const [backdropErr, setBackdropErr] = useState(false);
  const [paperErr, setPaperErr] = useState(false);
  const [sealErr, setSealErr] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const triggerOpen = useCallback(() => {
    if (animating || isOpen) return;
    if (soundEnabled) playGentleChime();

    if (prefersReduced) {
      onOpen();
      return;
    }

    setRippleKey((k) => k + 1);
    setAnimating(true);

    try {
      confetti({
        particleCount: 62,
        spread: 76,
        origin: { y: 0.52 },
        colors: theme.confettiColors,
        disableForReducedMotion: true,
        scalar: 0.92,
      });
    } catch {
      // Ignore canvas-confetti errors in restricted webviews.
    }

    timerRef.current = window.setTimeout(() => {
      onOpen();
      setAnimating(false);
    }, 2950);
  }, [animating, isOpen, soundEnabled, prefersReduced, theme.confettiColors, onOpen]);

  const { palette, artAssets } = theme;
  const hasDoorsImg = Boolean(artAssets.doorsImage) && !doorsErr;
  const hasCurtainsImg = Boolean(artAssets.curtainsImage) && !curtainsErr;
  const hasBackdropImg = Boolean(artAssets.backdropImage) && !backdropErr;
  const hasPaperImg = Boolean(artAssets.paperTexture) && !paperErr;
  const hasSealImg = Boolean(artAssets.waxSealImage) && !sealErr;

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key="opening-overlay"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReduced ? 0.01 : 0.72, ease: 'easeOut' }}
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
          style={{ backgroundColor: palette.backdrop }}
        >
          {/* Ambient chime toggle */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSound();
            }}
            aria-label={soundEnabled ? dict.soundOn : dict.soundOff}
            className="absolute end-4 top-4 z-50 inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center gap-1.5 rounded-full border px-3 text-[10px] uppercase tracking-[0.16em] backdrop-blur-sm transition-colors"
            style={{
              borderColor: palette.accentSoft,
              backgroundColor: 'rgba(11,11,12,0.62)',
              color: '#F2D88F',
            }}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            <span className="hidden sm:inline">{soundEnabled ? dict.soundOn : dict.soundOff}</span>
          </button>

          {/* Centered mobile-first 3D perspective stage */}
          <div
            className="relative flex h-[100dvh] w-full max-w-[430px] items-center justify-center overflow-hidden shadow-2xl"
            style={{
              backgroundColor: palette.surface,
              perspective: '1400px',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Beat 3 underlying hero card preview (staggered 1.0s smooth reveal) */}
            <motion.div
              className="flex flex-col items-center justify-center gap-4 px-8 text-center"
              animate={animating ? { scale: [0.95, 1.0], opacity: [0.68, 1] } : { scale: 0.95, opacity: 0.85 }}
              transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1], delay: 1.5 }}
            >
              <SacredHeaderMark header={sacredHeader} color={palette.accent} />
              <p className="font-serif text-3xl font-medium" style={{ color: palette.ink }}>
                {hostNames}
              </p>
              {greetingLine && (
                <p className="text-[11px] uppercase tracking-[0.2em]" style={{ color: palette.inkMuted }}>
                  {greetingLine}
                </p>
              )}
            </motion.div>

            {/* Warm golden light bloom surging from behind parted panels */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10"
              style={{
                background:
                  'radial-gradient(circle at 50% 50%, rgba(255,238,176,0.92) 0%, rgba(200,162,74,0.36) 40%, transparent 74%)',
              }}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={animating ? { opacity: [0, 0.86, 0], scale: [0.6, 1.75, 2.1] } : { opacity: 0 }}
              transition={{ duration: 2.1, ease: [0.16, 1, 0.3, 1], delay: 0.28 }}
            />

            {/* RITUAL 1: 4-Piece Textured Cotton-Paper Wax-Seal Envelope */}
            {openingStyle === 'wax-envelope' && (
              <div
                className="absolute inset-0 z-10 flex items-center justify-center overflow-hidden p-5"
                style={{
                  background: `radial-gradient(circle at 50% 35%, ${palette.surfaceAlt} 0%, ${palette.doorSecondary} 100%)`,
                  perspective: '1400px',
                }}
              >
                <div className="relative h-[438px] w-full max-w-[360px]" style={{ transformStyle: 'preserve-3d' }}>
                  {/* Back shell textured with cotton-paper.webp */}
                  <div
                    className="absolute inset-0 overflow-hidden rounded-md shadow-2xl"
                    style={{ backgroundColor: '#EFE6D6', border: `1px solid ${palette.accentSoft}` }}
                  >
                    {hasPaperImg && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={artAssets.paperTexture}
                        alt=""
                        aria-hidden="true"
                        onError={() => setPaperErr(true)}
                        className="h-full w-full object-cover opacity-70"
                      />
                    )}
                  </div>

                  {/* Botanical silk inner liner (liner.webp) peeking inside open pocket */}
                  <div className="absolute inset-x-0 top-0 h-56 overflow-hidden rounded-t-md bg-[#F8F2E4]">
                    {hasBackdropImg ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={artAssets.backdropImage}
                        alt=""
                        aria-hidden="true"
                        onError={() => setBackdropErr(true)}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <svg viewBox="0 0 360 220" className="h-full w-full" aria-hidden="true">
                        <rect width="360" height="220" fill="#F8F2E4" />
                        <path d="M0 0 L360 0 L180 180 Z" fill="#EDE1C7" stroke="#C8A24A" strokeWidth="1" />
                      </svg>
                    )}
                  </div>

                  {/* Sliding embossed invitation card */}
                  <motion.div
                    className="absolute inset-x-4 top-8 z-10 flex h-[320px] flex-col items-center justify-center gap-3 rounded-sm border bg-[#FFFDF8] p-6 text-center shadow-lg"
                    style={{ borderColor: '#C8A24A' }}
                    initial={{ y: 14, opacity: 0.96 }}
                    animate={animating ? { y: -130, scale: 1.05, opacity: 1 } : { y: 14, opacity: 0.96 }}
                    transition={{ duration: 1.65, ease: [0.16, 1, 0.3, 1], delay: 0.82 }}
                  >
                    <SacredHeaderMark header={sacredHeader} color="#855E14" />
                    <p className="font-serif text-2xl font-medium text-[#1A1512]">{hostNames}</p>
                    <span className="h-px w-16 bg-[#C8A24A]" />
                    <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#855E14]">
                      {greetingLine || dict.openingNote}
                    </p>
                  </motion.div>

                  {/* Pocket front wings textured with cotton-paper.webp via clip-path */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-b-md"
                    style={{
                      clipPath: 'polygon(0 0, 50% 52%, 100% 0, 100% 100%, 0 100%)',
                      backgroundColor: '#EDE3D0',
                      boxShadow: 'inset 0 12px 24px rgba(26,21,18,0.12)',
                    }}
                  >
                    {hasPaperImg && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={artAssets.paperTexture}
                        alt=""
                        aria-hidden="true"
                        className="h-full w-full object-cover opacity-80 mix-blend-multiply"
                      />
                    )}
                    <svg viewBox="0 0 360 438" className="absolute inset-0 h-full w-full" aria-hidden="true">
                      <polygon points="0,438 180,210 360,438" fill="#F6EFE2" fillOpacity="0.45" stroke="#C8A24A" strokeWidth="1.2" />
                    </svg>
                  </div>

                  {/* 3D folding triangular top flap */}
                  <motion.div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[242px] origin-top"
                    style={{
                      transformStyle: 'preserve-3d',
                      backfaceVisibility: 'hidden',
                    }}
                    animate={animating ? { rotateX: 180, opacity: 0.18 } : { rotateX: 0, opacity: 1 }}
                    transition={{ duration: 1.35, ease: [0.16, 1, 0.3, 1], delay: 0.28 }}
                  >
                    <div
                      className="relative h-full w-full overflow-hidden drop-shadow-xl"
                      style={{
                        clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                        backgroundColor: '#F3EADB',
                      }}
                    >
                      {hasPaperImg && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={artAssets.paperTexture}
                          alt=""
                          aria-hidden="true"
                          className="h-full w-full object-cover opacity-85"
                        />
                      )}
                      <svg viewBox="0 0 360 242" className="absolute inset-0 h-full w-full" aria-hidden="true">
                        <polygon points="18,6 342,6 180,224" fill="none" stroke="#C8A24A" strokeWidth="1.1" opacity="0.72" />
                      </svg>
                    </div>
                  </motion.div>
                </div>
              </div>
            )}

            {/* RITUAL 2: 50/50 3D Hinged Illustrated Double Doors */}
            {openingStyle === 'bifold-doors' && (
              <>
                {!hasDoorsImg && theme.ornamentStyle === 'jharokha' && <MarigoldToran />}

                {/* Left hinged door panel */}
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-y-0 start-0 z-20 w-1/2 origin-left overflow-hidden shadow-2xl"
                  style={{
                    transformStyle: 'preserve-3d',
                    backfaceVisibility: 'hidden',
                  }}
                  animate={
                    animating
                      ? { rotateY: -108, opacity: 0.96 }
                      : { rotateY: 0, opacity: 1 }
                  }
                  transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1], delay: 0.32 }}
                >
                  {hasDoorsImg ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={artAssets.doorsImage}
                      alt=""
                      onError={() => setDoorsErr(true)}
                      className="absolute left-0 top-0 h-full w-[200%] max-w-none object-cover object-center"
                    />
                  ) : (
                    <DoorLeafSvgFallback ornamentStyle={theme.ornamentStyle} side="left" palette={palette} />
                  )}
                  {/* Dynamic inner darkening depth shadow as door swings open */}
                  <motion.div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/60 via-black/20 to-transparent"
                    animate={animating ? { opacity: 0.76 } : { opacity: 0.12 }}
                    transition={{ duration: 2.0, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
                  />
                </motion.div>

                {/* Right hinged door panel */}
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-y-0 end-0 z-20 w-1/2 origin-right overflow-hidden shadow-2xl"
                  style={{
                    transformStyle: 'preserve-3d',
                    backfaceVisibility: 'hidden',
                  }}
                  animate={
                    animating
                      ? { rotateY: 108, opacity: 0.96 }
                      : { rotateY: 0, opacity: 1 }
                  }
                  transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1], delay: 0.32 }}
                >
                  {hasDoorsImg ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={artAssets.doorsImage}
                      alt=""
                      className="absolute right-0 top-0 h-full w-[200%] max-w-none object-cover object-center"
                    />
                  ) : (
                    <DoorLeafSvgFallback ornamentStyle={theme.ornamentStyle} side="right" palette={palette} />
                  )}
                  <motion.div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/60 via-black/20 to-transparent"
                    animate={animating ? { opacity: 0.76 } : { opacity: 0.12 }}
                    transition={{ duration: 2.0, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
                  />
                </motion.div>
              </>
            )}

            {/* RITUAL 3: 50/50 Gathering Embroidered Velvet Curtains */}
            {openingStyle === 'velvet-curtains' && (
              <>
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-y-0 start-0 z-20 w-1/2 origin-left overflow-hidden shadow-2xl"
                  animate={
                    animating
                      ? { x: '-92%', scaleX: 0.45, skewY: -1.5 }
                      : { x: '0%', scaleX: 1, skewY: 0 }
                  }
                  transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1], delay: 0.32 }}
                >
                  {hasCurtainsImg ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={artAssets.curtainsImage}
                      alt=""
                      onError={() => setCurtainsErr(true)}
                      className="absolute left-0 top-0 h-full w-[200%] max-w-none object-cover object-center"
                    />
                  ) : (
                    <VelvetCurtainSvgFallback side="left" palette={palette} />
                  )}
                </motion.div>

                <motion.div
                  aria-hidden="true"
                  className="absolute inset-y-0 end-0 z-20 w-1/2 origin-right overflow-hidden shadow-2xl"
                  animate={
                    animating
                      ? { x: '92%', scaleX: 0.45, skewY: 1.5 }
                      : { x: '0%', scaleX: 1, skewY: 0 }
                  }
                  transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1], delay: 0.32 }}
                >
                  {hasCurtainsImg ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={artAssets.curtainsImage}
                      alt=""
                      className="absolute right-0 top-0 h-full w-[200%] max-w-none object-cover object-center"
                    />
                  ) : (
                    <VelvetCurtainSvgFallback side="right" palette={palette} />
                  )}
                </motion.div>
              </>
            )}

            {/* RITUAL 4: Painted Marble Sanctuary Backdrop + 3-Layer Staggered Lotus Bloom */}
            {openingStyle === 'lotus-bloom' && (
              <div
                aria-hidden="true"
                className="absolute inset-0 z-20 flex items-center justify-center overflow-hidden"
                style={{
                  background: `radial-gradient(circle at 50% 50%, #FBF5E8 0%, ${palette.doorPrimary} 68%, ${palette.doorSecondary} 100%)`,
                }}
              >
                {hasBackdropImg && (
                  <motion.img
                    src={artAssets.backdropImage}
                    alt=""
                    onError={() => setBackdropErr(true)}
                    className="absolute inset-0 h-full w-full object-cover"
                    animate={animating ? { scale: 1.14, opacity: 0 } : { scale: 1, opacity: 0.94 }}
                    transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
                  />
                )}

                <svg viewBox="0 0 400 400" className="relative z-10 h-[380px] w-[380px]" fill="none">
                  {/* Outer layer */}
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                    <motion.g
                      key={`outer-${deg}`}
                      style={{ transformOrigin: '200px 200px' }}
                      initial={{ rotate: deg, scale: 0.96, opacity: 0.96 }}
                      animate={
                        animating
                          ? { rotate: deg + 24, scale: 1.72, opacity: 0 }
                          : { rotate: [deg - 1.5, deg + 1.5, deg - 1.5], scale: 0.96, opacity: 0.94 }
                      }
                      transition={
                        animating
                          ? { duration: 1.55, ease: [0.16, 1, 0.3, 1], delay: 0.28 }
                          : { duration: 6.5, repeat: Infinity, ease: 'easeInOut' }
                      }
                    >
                      <path d="M200 200 C150 140 142 68 200 20 C258 68 250 140 200 200 Z" fill="#EADAC0" stroke="#B59247" strokeWidth="1.5" />
                      <line x1="200" y1="196" x2="200" y2="32" stroke="#C8A24A" strokeWidth="1" opacity="0.65" />
                    </motion.g>
                  ))}
                  {/* Middle layer */}
                  {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((deg) => (
                    <motion.g
                      key={`mid-${deg}`}
                      style={{ transformOrigin: '200px 200px' }}
                      initial={{ rotate: deg, scale: 0.86, opacity: 0.95 }}
                      animate={
                        animating
                          ? { rotate: deg - 24, scale: 1.58, opacity: 0 }
                          : { rotate: deg, scale: 0.86, opacity: 0.95 }
                      }
                      transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1], delay: animating ? 0.56 : 0 }}
                    >
                      <path d="M200 200 C158 148 158 84 200 44 C242 84 242 148 200 200 Z" fill="#F6EFE2" stroke="#C8A24A" strokeWidth="1.4" />
                      <line x1="200" y1="192" x2="200" y2="54" stroke="#B59247" strokeWidth="0.9" opacity="0.7" />
                    </motion.g>
                  ))}
                  {/* Inner layer */}
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                    <motion.g
                      key={`inner-${deg}`}
                      style={{ transformOrigin: '200px 200px' }}
                      initial={{ rotate: deg, scale: 0.72, opacity: 0.94 }}
                      animate={
                        animating
                          ? { rotate: deg + 36, scale: 1.48, opacity: 0 }
                          : { rotate: deg, scale: 0.72, opacity: 0.94 }
                      }
                      transition={{ duration: 1.45, ease: [0.16, 1, 0.3, 1], delay: animating ? 0.84 : 0 }}
                    >
                      <path d="M200 200 C172 160 172 114 200 84 C228 114 228 160 200 200 Z" fill="#FFFDF8" stroke="#855E14" strokeWidth="1.3" />
                    </motion.g>
                  ))}
                </svg>
              </div>
            )}

            {/* Ambient gold dust motes */}
            {!prefersReduced && !animating && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
                {AMBIENT_MOTES.map((m, idx) => (
                  <motion.span
                    key={idx}
                    className="absolute rounded-full bg-[#F2D88F]"
                    style={{ left: m.x, top: m.y, width: m.size, height: m.size }}
                    animate={{ y: [0, -28, 0], opacity: [0.12, 0.65, 0.12] }}
                    transition={{ duration: m.dur, delay: m.delay, repeat: Infinity, ease: 'easeInOut' }}
                  />
                ))}
              </div>
            )}

            {/* Dead-Center 3-Beat Tactile Wax Seal / Medallion Trigger */}
            <div className="absolute left-1/2 top-1/2 z-40 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
              {rippleKey > 0 && animating && (
                <motion.span
                  key={rippleKey}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 h-[156px] w-[156px] rounded-full border-2 border-[#F2D88F]"
                  initial={{ scale: 1, opacity: 0.92 }}
                  animate={{ scale: 2.6, opacity: 0 }}
                  transition={{ duration: 0.85, ease: 'easeOut' }}
                />
              )}

              <motion.button
                type="button"
                onClick={triggerOpen}
                disabled={animating}
                whileTap={{ scale: 0.9 }}
                animate={
                  animating
                    ? { scale: [1, 1.07, 0.68], opacity: [1, 1, 0] }
                    : { scale: 1, opacity: 1 }
                }
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="group relative flex min-h-[64px] min-w-[64px] touch-manipulation flex-col items-center gap-4 focus:outline-none"
              >
                {/* Breathing golden halo */}
                <motion.span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-3 h-[178px] w-[178px] rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(242,216,143,0.52) 0%, rgba(200,162,74,0.14) 55%, transparent 72%)',
                  }}
                  animate={
                    prefersReduced || animating
                      ? { scale: 1, opacity: 0.3 }
                      : { scale: [0.94, 1.12, 0.94], opacity: [0.42, 0.85, 0.42] }
                  }
                  transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                />

                {hasSealImg ? (
                  <div className="relative flex h-[156px] w-[156px] items-center justify-center overflow-hidden rounded-full drop-shadow-[0_14px_28px_rgba(0,0,0,0.48)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={artAssets.waxSealImage}
                      alt=""
                      onError={() => setSealErr(true)}
                      className="h-full w-full object-contain"
                    />
                    {!prefersReduced && !animating && (
                      <motion.span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 -start-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#FFF8DC]/50 to-transparent"
                        animate={{ x: ['0%', '460%'] }}
                        transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 2.6, ease: 'easeInOut' }}
                      />
                    )}
                  </div>
                ) : (
                  <div
                    className="relative flex h-[154px] w-[154px] items-center justify-center overflow-hidden rounded-full shadow-2xl"
                    style={{
                      background: `radial-gradient(circle at 32% 28%, rgba(255,238,186,0.32) 0%, ${palette.sealBg} 52%, rgba(0,0,0,0.38) 100%)`,
                      border: `2.5px solid #F2D88F`,
                    }}
                  >
                    <MonogramCrest
                      hostNames={hostNames}
                      accent="#F2D88F"
                      surface={palette.sealBg}
                      size={134}
                      isRtl={isRtl}
                    />
                  </div>
                )}

                <div
                  className="flex flex-col items-center gap-1 rounded-full border px-6 py-2.5 backdrop-blur-md"
                  style={{
                    backgroundColor: 'rgba(11,11,12,0.75)',
                    borderColor: 'rgba(242,216,143,0.68)',
                    color: '#FAF6F0',
                  }}
                >
                  <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#F2D88F]">
                    {dict.tapToOpen}
                  </span>
                  <span className="text-[10px] opacity-85">{dict.openingNote}</span>
                </div>
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
