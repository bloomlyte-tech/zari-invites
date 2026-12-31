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

/** Swaying top marigold toran garland for Rajputana Jharokha doors */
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
      {/* Draped mango-leaf & marigold swag */}
      <path
        d="M0 10 Q107 52 215 16 Q322 52 430 10"
        fill="none"
        stroke="#2E5A27"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M0 12 Q107 58 215 20 Q322 58 430 12"
        fill="none"
        stroke="#E67E22"
        strokeWidth="3.5"
        strokeDasharray="6 8"
      />
      {beads.map((cx, i) => {
        const isCenter = i === 5;
        const drop = isCenter ? 60 : i % 2 === 0 ? 44 : 52;
        return (
          <g key={cx}>
            <line x1={cx} y1={i % 2 === 0 ? 22 : 28} x2={cx} y2={drop - 8} stroke="#C8A24A" strokeWidth="1.2" />
            <circle cx={cx} cy={drop} r={isCenter ? 10 : 7.5} fill={i % 2 === 0 ? '#E67E22' : '#F4B41A'} />
            <circle cx={cx} cy={drop} r={isCenter ? 5 : 3.5} fill="#C0392B" opacity="0.55" />
            {i % 2 === 1 && (
              <polygon points={`${cx - 3},${drop + 9} ${cx + 3},${drop + 9} ${cx},${drop + 21}`} fill="#C8A24A" />
            )}
          </g>
        );
      })}
    </motion.svg>
  );
}

/** Gently swaying hanging brass fanoos lanterns for Mughal Jaali doors */
function HangingFanoosLanterns() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-30 flex justify-between px-10">
      {[0, 1].map((idx) => (
        <motion.svg
          key={idx}
          width="42"
          height="112"
          viewBox="0 0 42 112"
          style={{ transformOrigin: '21px 0px' }}
          animate={{ rotate: idx === 0 ? [-2.2, 2.2, -2.2] : [2.2, -2.2, 2.2] }}
          transition={{ duration: 4.4 + idx * 0.7, repeat: Infinity, ease: 'easeInOut' }}
        >
          <line x1="21" y1="0" x2="21" y2="44" stroke="#DFB962" strokeWidth="1.4" />
          <path d="M13 54 L21 44 L29 54 Z" fill="#C8A24A" />
          <rect x="11" y="54" width="20" height="30" rx="6" fill="#0B3B2E" stroke="#F2D88F" strokeWidth="1.6" />
          <motion.ellipse
            cx="21"
            cy="69"
            rx="6"
            ry="10"
            fill="#FFE082"
            animate={{ opacity: [0.65, 1, 0.72] }}
            transition={{ duration: 2.2 + idx * 0.5, repeat: Infinity, ease: 'easeInOut' }}
          />
          <path d="M15 84 L21 96 L27 84 Z" fill="#C8A24A" />
          <circle cx="21" cy="100" r="2.2" fill="#F2D88F" />
        </motion.svg>
      ))}
    </div>
  );
}

/** Layered architectural door leaf SVG matching Rajputana, Mughal, or Cathedral themes */
function DoorLeafSvg({
  ornamentStyle,
  side,
  palette,
}: {
  ornamentStyle: ThemeConfig['ornamentStyle'];
  side: 'left' | 'right';
  palette: ThemeConfig['palette'];
}) {
  const mirror = side === 'right';
  return (
    <svg
      viewBox="0 0 215 800"
      preserveAspectRatio="none"
      className="h-full w-full"
      style={{ transform: mirror ? 'scaleX(-1)' : undefined }}
      aria-hidden="true"
    >
      <defs>
        <pattern id={`jaali-${side}`} width="44" height="44" patternUnits="userSpaceOnUse">
          <path
            d="M22 2 L28 16 L42 22 L28 28 L22 42 L16 28 L2 22 L16 16 Z"
            fill="none"
            stroke="#DFB962"
            strokeWidth="1.2"
          />
          <circle cx="22" cy="22" r="5" fill="#F6C867" fillOpacity="0.24" />
          <path d="M0 0 L11 11 M44 0 L33 11 M0 44 L11 33 M44 44 L33 33" stroke="#DFB962" strokeWidth="0.9" opacity="0.65" />
        </pattern>
        <linearGradient id={`beam-${side}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF5CC" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#FFF5CC" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`brass-${side}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F7E3A8" />
          <stop offset="50%" stopColor="#C8A24A" />
          <stop offset="100%" stopColor="#7A5612" />
        </linearGradient>
      </defs>

      {/* Solid carved base wood/stone */}
      <rect x="0" y="0" width="215" height="800" fill={palette.doorPrimary} />
      {/* Subtle bevel frame */}
      <rect x="10" y="16" width="197" height="768" fill="none" stroke={palette.accent} strokeWidth="1.8" opacity="0.7" />
      <rect x="18" y="24" width="181" height="752" fill={palette.doorSecondary} fillOpacity="0.45" stroke={palette.accent} strokeWidth="0.8" opacity="0.5" />

      {/* Rajputana Jharokha carved sandstone archway */}
      {ornamentStyle === 'jharokha' && (
        <g>
          <path
            d="M32 680 L32 230 C32 190 54 166 78 156 C90 132 114 118 142 118 C166 118 190 100 206 78 L206 680 Z"
            fill="#481120"
            stroke="#DFB962"
            strokeWidth="2.4"
          />
          <path
            d="M46 660 L46 244 C46 212 64 188 86 178 C98 156 122 142 148 142 C170 142 188 128 198 112 L198 660 Z"
            fill="none"
            stroke="#C8A24A"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            opacity="0.78"
          />
          {/* Carved lotus rosette panels */}
          <rect x="58" y="540" width="126" height="96" rx="4" fill="#3B0C18" stroke="#C8A24A" strokeWidth="1.3" />
          <circle cx="121" cy="588" r="24" fill="none" stroke="#F2D88F" strokeWidth="1.2" opacity="0.72" />
          <circle cx="121" cy="588" r="10" fill="#C8A24A" opacity="0.42" />
          <rect x="58" y="290" width="126" height="220" rx="6" fill="#3B0C18" stroke="#C8A24A" strokeWidth="1.3" />
          {/* Decorative brass studs */}
          {[320, 380, 440, 490].map((sy) => (
            <circle key={sy} cx="190" cy={sy} r="3.2" fill={`url(#brass-${side})`} />
          ))}
        </g>
      )}

      {/* Mughal Jaali 8-point geometric lattice with warm amber glow */}
      {ornamentStyle === 'jaali' && (
        <g>
          {/* Warm lantern backlight behind lattice cutouts */}
          <path
            d="M28 690 L28 210 C28 150 95 120 202 84 L202 690 Z"
            fill="#E09F3E"
            fillOpacity="0.16"
          />
          <path
            d="M32 686 L32 214 C32 156 96 128 200 94 L200 686 Z"
            fill={`url(#jaali-${side})`}
            stroke="#F2D88F"
            strokeWidth="2.2"
          />
          <path
            d="M44 674 L44 224 C44 172 104 146 196 116 L196 674 Z"
            fill="none"
            stroke="#C8A24A"
            strokeWidth="1.1"
          />
          {/* Carved ogee crest band */}
          <circle cx="118" cy="280" r="32" fill="#0B3B2E" fillOpacity="0.7" stroke="#F2D88F" strokeWidth="1.5" />
          <path d="M118 256 L124 274 L142 280 L124 286 L118 304 L112 286 L94 280 L112 274 Z" fill="#DFB962" opacity="0.85" />
        </g>
      )}

      {/* Cathedral Gothic Stained-Glass lancet arch + volumetric sunbeams */}
      {ornamentStyle === 'cathedral' && (
        <g>
          <path
            d="M34 690 L34 250 C34 150 112 96 202 64 L202 690 Z"
            fill="#143233"
            stroke="#D6B978"
            strokeWidth="2.4"
          />
          {/* Jewel-toned leaded stained glass segments */}
          <path d="M46 250 C46 168 112 118 192 90 L192 270 L46 270 Z" fill="#A8C1B5" fillOpacity="0.28" stroke="#D6B978" strokeWidth="1.2" />
          <path d="M46 278 L119 278 L119 420 L46 420 Z" fill="#D6A8A8" fillOpacity="0.26" stroke="#D6B978" strokeWidth="1.1" />
          <path d="M126 278 L192 278 L192 420 L126 420 Z" fill="#E3C77C" fillOpacity="0.22" stroke="#D6B978" strokeWidth="1.1" />
          <path d="M46 428 L192 428 L192 670 L46 670 Z" fill="#184041" stroke="#D6B978" strokeWidth="1.2" />
          <path d="M119 428 L119 670 M46 548 L192 548" stroke="#D6B978" strokeWidth="1" opacity="0.7" />
          {/* Volumetric angled sunbeam */}
          <polygon points="34,120 202,64 202,520 34,360" fill={`url(#beam-${side})`} />
        </g>
      )}

      {/* Default ornate recessed door panel fallback */}
      {ornamentStyle !== 'jharokha' && ornamentStyle !== 'jaali' && ornamentStyle !== 'cathedral' && (
        <g>
          <rect x="34" y="64" width="150" height="672" rx="12" fill="none" stroke={palette.accent} strokeWidth="2" />
          <rect x="52" y="96" width="114" height="270" rx="6" fill="none" stroke={palette.accent} strokeWidth="1.2" opacity="0.75" />
          <rect x="52" y="406" width="114" height="270" rx="6" fill="none" stroke={palette.accent} strokeWidth="1.2" opacity="0.75" />
        </g>
      )}

      {/* Ornate vertical brass center trim & ring knocker */}
      <rect x="206" y="0" width="9" height="800" fill={`url(#brass-${side})`} opacity="0.9" />
      <circle cx="182" cy="400" r="14" fill="none" stroke={`url(#brass-${side})`} strokeWidth="3.2" />
      <circle cx="182" cy="390" r="4.5" fill={`url(#brass-${side})`} />
    </svg>
  );
}

/** Multi-pleat draped velvet/silk curtain SVG with Phulkari gold hem & tassel tie-back */
function VelvetCurtainSvg({
  side,
  palette,
}: {
  side: 'left' | 'right';
  palette: ThemeConfig['palette'];
}) {
  const mirror = side === 'right';
  const pleats = [0, 38, 76, 114, 152, 190];
  return (
    <svg
      viewBox="0 0 228 800"
      preserveAspectRatio="none"
      className="h-full w-full"
      style={{ transform: mirror ? 'scaleX(-1)' : undefined }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`pleat-${side}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#080F22" />
          <stop offset="28%" stopColor={palette.doorPrimary} />
          <stop offset="52%" stopColor="#2A3E6E" />
          <stop offset="76%" stopColor={palette.doorPrimary} />
          <stop offset="100%" stopColor="#070C1C" />
        </linearGradient>
        <pattern id={`phulkari-${side}`} width="24" height="24" patternUnits="userSpaceOnUse">
          <polygon points="12,2 22,12 12,22 2,12" fill="none" stroke="#F2D88F" strokeWidth="1.2" />
          <polygon points="12,7 17,12 12,17 7,12" fill="#E6A02E" opacity="0.8" />
        </pattern>
      </defs>

      {pleats.map((x, idx) => (
        <rect
          key={x}
          x={x}
          y="0"
          width="40"
          height="800"
          fill={`url(#pleat-${side})`}
          opacity={0.94 - (idx % 2) * 0.08}
        />
      ))}

      {/* Vertical silk sheen highlight */}
      <rect x="64" y="0" width="22" height="800" fill="#FFFFFF" opacity="0.045" />
      <rect x="150" y="0" width="14" height="800" fill="#F2D88F" opacity="0.055" />

      {/* Embroidered Phulkari gold hem band along bottom */}
      <rect x="0" y="720" width="228" height="80" fill="#0F1B38" />
      <rect x="0" y="720" width="228" height="4" fill="#F2D88F" />
      <rect x="0" y="730" width="228" height="50" fill={`url(#phulkari-${side})`} />
      <rect x="0" y="786" width="228" height="3" fill="#C8A24A" />

      {/* Vertical gold zari trim along center parting edge */}
      <rect x="214" y="0" width="14" height="800" fill="#C8A24A" opacity="0.92" />
      <rect x="210" y="0" width="3" height="800" fill="#F2D88F" opacity="0.65" />

      {/* Hanging gold tassel tie-back */}
      <path d="M0 398 Q98 418 206 392" fill="none" stroke="#F2D88F" strokeWidth="5" strokeLinecap="round" />
      <g transform="translate(184 398)">
        <circle cx="0" cy="0" r="8" fill="#E6A02E" stroke="#F2D88F" strokeWidth="1.5" />
        <path d="M-8 10 L8 10 L13 54 L-13 54 Z" fill="#C8A24A" />
        <line x1="-6" y1="14" x2="-8" y2="54" stroke="#F2D88F" strokeWidth="1" opacity="0.7" />
        <line x1="0" y1="14" x2="0" y2="54" stroke="#F2D88F" strokeWidth="1" opacity="0.7" />
        <line x1="6" y1="14" x2="8" y2="54" stroke="#F2D88F" strokeWidth="1" opacity="0.7" />
      </g>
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
        particleCount: 60,
        spread: 74,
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
    }, 1180);
  }, [animating, isOpen, soundEnabled, prefersReduced, theme.confettiColors, onOpen]);

  const { palette } = theme;

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key="opening-overlay"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReduced ? 0.01 : 0.42, ease: 'easeOut' }}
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
            {/* Beat 3 underlying hero card preview + warm golden bloom */}
            <motion.div
              className="flex flex-col items-center justify-center gap-4 px-8 text-center"
              animate={animating ? { scale: [0.94, 1.0], opacity: [0.7, 1] } : { scale: 0.94, opacity: 0.85 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.16 }}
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

            {/* Golden light bloom surging during Beat 3 reveal */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10"
              style={{
                background:
                  'radial-gradient(circle at 50% 50%, rgba(255,238,176,0.92) 0%, rgba(200,162,74,0.38) 38%, transparent 72%)',
              }}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={animating ? { opacity: [0, 0.85, 0], scale: [0.6, 1.65, 2.0] } : { opacity: 0 }}
              transition={{ duration: 0.95, ease: 'easeOut', delay: 0.12 }}
            />

            {/* RITUAL 1: 4-Piece Realistic Wax-Seal Stationery Envelope */}
            {openingStyle === 'wax-envelope' && (
              <div
                className="absolute inset-0 z-10 flex items-center justify-center overflow-hidden p-5"
                style={{
                  background: `radial-gradient(circle at 50% 35%, ${palette.surfaceAlt} 0%, ${palette.doorSecondary} 100%)`,
                  perspective: '1400px',
                }}
              >
                <div className="relative h-[430px] w-full max-w-[360px]" style={{ transformStyle: 'preserve-3d' }}>
                  {/* 1. Envelope back shell */}
                  <div
                    className="absolute inset-0 rounded-md shadow-2xl"
                    style={{ backgroundColor: '#EFE6D6', border: `1px solid ${palette.accentSoft}` }}
                  />

                  {/* 2. Patterned botanical inner liner (visible once flap lifts) */}
                  <svg
                    viewBox="0 0 360 220"
                    className="absolute inset-x-0 top-0 h-52 w-full rounded-t-md"
                    aria-hidden="true"
                  >
                    <rect width="360" height="220" fill="#F8F2E4" />
                    <path d="M0 0 L360 0 L180 180 Z" fill="#EDE1C7" stroke="#C8A24A" strokeWidth="1" opacity="0.9" />
                    {[90, 180, 270].map((cx) => (
                      <g key={cx} opacity="0.38">
                        <circle cx={cx} cy={cx === 180 ? 86 : 46} r="18" fill="none" stroke="#855E14" strokeWidth="0.9" />
                        <path d={`M${cx - 8} ${cx === 180 ? 86 : 46} Q${cx} ${cx === 180 ? 68 : 28} ${cx + 8} ${cx === 180 ? 86 : 46}`} fill="none" stroke="#855E14" strokeWidth="0.8" />
                      </g>
                    ))}
                  </svg>

                  {/* 3. Sliding inner invitation card */}
                  <motion.div
                    className="absolute inset-x-4 top-8 z-10 flex h-[320px] flex-col items-center justify-center gap-3 rounded-sm border bg-[#FFFDF8] p-6 text-center shadow-lg"
                    style={{ borderColor: '#C8A24A' }}
                    initial={{ y: 12, opacity: 0.96 }}
                    animate={animating ? { y: -115, scale: 1.04, opacity: 1 } : { y: 12, opacity: 0.96 }}
                    transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
                  >
                    <SacredHeaderMark header={sacredHeader} color="#855E14" />
                    <p className="font-serif text-2xl font-medium text-[#1A1512]">{hostNames}</p>
                    <span className="h-px w-16 bg-[#C8A24A]" />
                    <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#855E14]">
                      {greetingLine || dict.openingNote}
                    </p>
                  </motion.div>

                  {/* 4. Realistic overlapping left/right/bottom envelope pocket */}
                  <svg viewBox="0 0 360 430" className="pointer-events-none absolute inset-0 z-20 h-full w-full" aria-hidden="true">
                    {/* Left wing */}
                    <polygon points="0,0 180,224 0,430" fill="#E9DEC9" stroke="#D1C09E" strokeWidth="0.9" />
                    {/* Right wing */}
                    <polygon points="360,0 180,224 360,430" fill="#E5D9C2" stroke="#D1C09E" strokeWidth="0.9" />
                    {/* Bottom pocket seam */}
                    <polygon points="0,430 180,206 360,430" fill="#F2E9D9" stroke="#C8A24A" strokeWidth="1" />
                  </svg>

                  {/* 5. 3D triangular top flap folding upward */}
                  <motion.div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[238px] origin-top"
                    style={{
                      transformStyle: 'preserve-3d',
                      backfaceVisibility: 'hidden',
                    }}
                    animate={animating ? { rotateX: 180, opacity: 0.25 } : { rotateX: 0, opacity: 1 }}
                    transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <svg viewBox="0 0 360 238" className="h-full w-full drop-shadow-md">
                      <polygon points="0,0 360,0 180,236" fill="#F5EDDF" stroke="#C8A24A" strokeWidth="1.2" />
                      <polygon points="24,8 336,8 180,212" fill="none" stroke="#C8A24A" strokeWidth="0.7" opacity="0.65" />
                    </svg>
                  </motion.div>
                </div>
              </div>
            )}

            {/* RITUAL 2: Theme-Specific Carved Architectural Bi-Fold Doors */}
            {openingStyle === 'bifold-doors' && (
              <>
                {theme.ornamentStyle === 'jharokha' && <MarigoldToran />}
                {theme.ornamentStyle === 'jaali' && <HangingFanoosLanterns />}

                <motion.div
                  aria-hidden="true"
                  className="absolute inset-y-0 start-0 z-20 w-1/2 origin-left shadow-2xl"
                  style={{ transformStyle: 'preserve-3d' }}
                  animate={
                    animating
                      ? { rotateY: -108, opacity: 0.94 }
                      : { rotateY: 0, opacity: 1 }
                  }
                  transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
                >
                  <DoorLeafSvg ornamentStyle={theme.ornamentStyle} side="left" palette={palette} />
                </motion.div>

                <motion.div
                  aria-hidden="true"
                  className="absolute inset-y-0 end-0 z-20 w-1/2 origin-right shadow-2xl"
                  style={{ transformStyle: 'preserve-3d' }}
                  animate={
                    animating
                      ? { rotateY: 108, opacity: 0.94 }
                      : { rotateY: 0, opacity: 1 }
                  }
                  transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
                >
                  <DoorLeafSvg ornamentStyle={theme.ornamentStyle} side="right" palette={palette} />
                </motion.div>
              </>
            )}

            {/* RITUAL 3: Multi-Pleat Velvet Curtains with Phulkari Hem & Valance */}
            {openingStyle === 'velvet-curtains' && (
              <>
                {/* Left draped curtain */}
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-y-0 start-0 z-20 w-[52%] origin-left shadow-2xl"
                  animate={
                    animating
                      ? { x: '-96%', scaleX: 0.42, skewX: 4 }
                      : { x: '0%', scaleX: 1, skewX: 0 }
                  }
                  transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
                >
                  <VelvetCurtainSvg side="left" palette={palette} />
                </motion.div>

                {/* Right draped curtain */}
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-y-0 end-0 z-20 w-[52%] origin-right shadow-2xl"
                  animate={
                    animating
                      ? { x: '96%', scaleX: 0.42, skewX: -4 }
                      : { x: '0%', scaleX: 1, skewX: 0 }
                  }
                  transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
                >
                  <VelvetCurtainSvg side="right" palette={palette} />
                </motion.div>

                {/* Scalloped top velvet valance */}
                <motion.svg
                  aria-hidden="true"
                  viewBox="0 0 430 66"
                  className="pointer-events-none absolute inset-x-0 top-0 z-20 h-16 w-full drop-shadow-lg"
                  animate={animating ? { y: -24, opacity: 0 } : { y: 0, opacity: 1 }}
                  transition={{ duration: 0.85, ease: 'easeOut', delay: 0.15 }}
                >
                  <path
                    d="M0 0 L430 0 L430 28 Q376 62 322 28 Q268 62 215 28 Q162 62 108 28 Q54 62 0 28 Z"
                    fill={palette.doorSecondary}
                    stroke="#F2D88F"
                    strokeWidth="2.2"
                  />
                </motion.svg>
              </>
            )}

            {/* RITUAL 4: 3-Layer Concentric Gold-Veined Lotus Bloom */}
            {openingStyle === 'lotus-bloom' && (
              <div
                aria-hidden="true"
                className="absolute inset-0 z-20 flex items-center justify-center overflow-hidden"
                style={{
                  background: `radial-gradient(circle at 50% 50%, #FBF5E8 0%, ${palette.doorPrimary} 62%, ${palette.doorSecondary} 100%)`,
                }}
              >
                <svg viewBox="0 0 400 400" className="h-[400px] w-[400px]" fill="none">
                  {/* Outer layer (8 wide sculpted petals) */}
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                    <motion.g
                      key={`outer-${deg}`}
                      style={{ transformOrigin: '200px 200px' }}
                      initial={{ rotate: deg, scale: 0.96, opacity: 0.98 }}
                      animate={
                        animating
                          ? { rotate: deg + 22, scale: 1.72, opacity: 0 }
                          : { rotate: [deg - 1.5, deg + 1.5, deg - 1.5], scale: 0.98, opacity: 0.98 }
                      }
                      transition={
                        animating
                          ? { duration: 0.85, ease: [0.22, 1, 0.36, 1], delay: 0.04 }
                          : { duration: 6.5, repeat: Infinity, ease: 'easeInOut' }
                      }
                    >
                      <path
                        d="M200 200 C150 140 142 68 200 20 C258 68 250 140 200 200 Z"
                        fill="#EADAC0"
                        stroke="#B59247"
                        strokeWidth="1.5"
                      />
                      <line x1="200" y1="196" x2="200" y2="32" stroke="#C8A24A" strokeWidth="1" opacity="0.65" />
                    </motion.g>
                  ))}

                  {/* Middle layer (8 offset pearl-ivory petals) */}
                  {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((deg) => (
                    <motion.g
                      key={`mid-${deg}`}
                      style={{ transformOrigin: '200px 200px' }}
                      initial={{ rotate: deg, scale: 0.88, opacity: 0.96 }}
                      animate={
                        animating
                          ? { rotate: deg - 24, scale: 1.58, opacity: 0 }
                          : { rotate: deg, scale: 0.88, opacity: 0.96 }
                      }
                      transition={{ duration: 0.82, ease: [0.22, 1, 0.36, 1], delay: animating ? 0.16 : 0 }}
                    >
                      <path
                        d="M200 200 C158 148 158 84 200 44 C242 84 242 148 200 200 Z"
                        fill="#F6EFE2"
                        stroke="#C8A24A"
                        strokeWidth="1.4"
                      />
                      <line x1="200" y1="192" x2="200" y2="54" stroke="#B59247" strokeWidth="0.9" opacity="0.7" />
                    </motion.g>
                  ))}

                  {/* Inner layer (8 delicate gold-tipped petals) */}
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                    <motion.g
                      key={`inner-${deg}`}
                      style={{ transformOrigin: '200px 200px' }}
                      initial={{ rotate: deg, scale: 0.72, opacity: 0.95 }}
                      animate={
                        animating
                          ? { rotate: deg + 36, scale: 1.48, opacity: 0 }
                          : { rotate: deg, scale: 0.72, opacity: 0.95 }
                      }
                      transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1], delay: animating ? 0.28 : 0 }}
                    >
                      <path
                        d="M200 200 C172 160 172 114 200 84 C228 114 228 160 200 200 Z"
                        fill="#FFFDF8"
                        stroke="#855E14"
                        strokeWidth="1.3"
                      />
                    </motion.g>
                  ))}
                </svg>
              </div>
            )}

            {/* Beat 1: Subtle ambient drifting gold dust motes / petals */}
            {!prefersReduced && !animating && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
                {AMBIENT_MOTES.map((m, idx) => (
                  <motion.span
                    key={idx}
                    className="absolute rounded-full bg-[#F2D88F]"
                    style={{
                      left: m.x,
                      top: m.y,
                      width: m.size,
                      height: m.size,
                    }}
                    animate={{
                      y: [0, -28, 0],
                      opacity: [0.12, 0.65, 0.12],
                    }}
                    transition={{
                      duration: m.dur,
                      delay: m.delay,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                ))}
              </div>
            )}

            {/* Centered 3-Beat Tactile Wax Seal / Medallion Button */}
            <div className="relative z-40 flex flex-col items-center">
              {/* Beat 2: Expanding concentric gold ripple ring on tap */}
              {rippleKey > 0 && animating && (
                <motion.span
                  key={rippleKey}
                  aria-hidden="true"
                  className="pointer-events-none absolute h-[154px] w-[154px] rounded-full border-2 border-[#F2D88F]"
                  initial={{ scale: 1, opacity: 0.9 }}
                  animate={{ scale: 2.5, opacity: 0 }}
                  transition={{ duration: 0.72, ease: 'easeOut' }}
                />
              )}

              <motion.button
                type="button"
                onClick={triggerOpen}
                disabled={animating}
                whileTap={{ scale: 0.91 }}
                animate={
                  animating
                    ? { scale: [1, 1.09, 0.68], opacity: [1, 1, 0] }
                    : { scale: 1, opacity: 1 }
                }
                transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
                className="group relative flex min-h-[44px] touch-manipulation flex-col items-center gap-5 focus:outline-none"
              >
                {/* Beat 1: Breathing golden halo behind seal */}
                <motion.span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2 h-[170px] w-[170px] rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(242,216,143,0.48) 0%, rgba(200,162,74,0.12) 55%, transparent 72%)',
                  }}
                  animate={
                    prefersReduced || animating
                      ? { scale: 1, opacity: 0.3 }
                      : { scale: [0.94, 1.12, 0.94], opacity: [0.42, 0.85, 0.42] }
                  }
                  transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                />

                {/* 3D embossed scalloped metallic wax seal / door medallion */}
                <div
                  className="relative flex h-[154px] w-[154px] items-center justify-center overflow-hidden rounded-full shadow-2xl"
                  style={{
                    background: `radial-gradient(circle at 32% 28%, rgba(255,238,186,0.32) 0%, ${palette.sealBg} 52%, rgba(0,0,0,0.38) 100%)`,
                    border: `2.5px solid #F2D88F`,
                    boxShadow: '0 14px 36px rgba(0,0,0,0.42), inset 0 2px 6px rgba(255,244,200,0.35)',
                  }}
                >
                  <MonogramCrest
                    hostNames={hostNames}
                    accent="#F2D88F"
                    surface={palette.sealBg}
                    size={134}
                    isRtl={isRtl}
                  />

                  {/* Periodic diagonal metallic foil sheen sweep */}
                  {!prefersReduced && !animating && (
                    <motion.span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 -start-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#FFF8DC]/45 to-transparent"
                      animate={{ x: ['0%', '460%'] }}
                      transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 2.6, ease: 'easeInOut' }}
                    />
                  )}
                </div>

                {/* High-contrast Tap-to-Open pill */}
                <div
                  className="flex flex-col items-center gap-1 rounded-full border px-6 py-2.5 backdrop-blur-md"
                  style={{
                    backgroundColor: 'rgba(11,11,12,0.72)',
                    borderColor: 'rgba(242,216,143,0.65)',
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
