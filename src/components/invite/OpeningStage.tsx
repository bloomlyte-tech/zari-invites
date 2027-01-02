'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, AnimatePresence } from 'motion/react';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import confetti from 'canvas-confetti';
import { ArrowDown, MoveHorizontal, RotateCw, Volume2, VolumeX, Wind } from 'lucide-react';
import type { OpeningDurationMs, OpeningStyle, SacredHeader } from '@/types/invitation';
import { DEFAULT_OPENING_DURATION_MS, OPENING_DURATION_PRESETS } from '@/types/invitation';
import type { ThemeConfig } from '@/lib/themes/registry';
import type { Dictionary } from '@/lib/i18n';
import { getOpeningHintLabel } from '@/lib/themes/openingInteraction';
import { MonogramCrest } from './MonogramCrest';
import { DiyaIgnition } from './rituals/DiyaIgnition';
import { JaaliShadowSweep } from './rituals/JaaliShadowSweep';
import { SarovarRipple } from './rituals/SarovarRipple';
import { ToranPull } from './rituals/ToranPull';
import { LatkanRibbonUntie } from './rituals/LatkanRibbonUntie';
import { BlowToReveal } from '@/components/openings/BlowToReveal';
import { OgeeFolioOpening } from '@/components/openings/OgeeFolioOpening';
import { SeamGlowEnvelopeOpening } from '@/components/openings/SeamGlowEnvelopeOpening';
import { FoilEnvelopeOpening } from '@/components/openings/FoilEnvelopeOpening';
import { GoldenCordPullOpening } from '@/components/openings/GoldenCordPullOpening';
import { PaperGrainOverlay } from '@/components/openings/PaperGrainOverlay';
import { BeveledWaxSeal } from '@/components/openings/BeveledWaxSeal';
import { getEnvelopeThemeTokens } from '@/components/openings/envelopeTheme';
import { resolveWaxSealOverride } from '@/components/openings/stationerySwatches';
import { SkipOpeningPill } from './experience/GuestPocketDock';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(CustomEase);
  CustomEase.create('zariPaper', '0.22, 1, 0.36, 1');
  CustomEase.create('zariCeremony', '0.36, 0.06, 0.28, 1');
}

interface OpeningStageProps {
  openingStyle: OpeningStyle;
  openingDurationMs?: OpeningDurationMs | number;
  waxSealColor?: string;
  envelopeColor?: string;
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
  customMonogram?: string;
  customMonogramUrl?: string;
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

const FALLING_PETALS = [
  { x: '12%', delay: 0.1, rot: 45 },
  { x: '28%', delay: 0.3, rot: -30 },
  { x: '46%', delay: 0.2, rot: 70 },
  { x: '64%', delay: 0.45, rot: -55 },
  { x: '80%', delay: 0.15, rot: 20 },
  { x: '90%', delay: 0.38, rot: -80 },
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

/** Graceful SVG fallback for carved double doors */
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
      <rect x="20" y="26" width="178" height="748" fill="none" stroke={palette.accent} strokeWidth="0.8" opacity="0.45" />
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
      {[180, 290, 400, 510, 620].map((cy) => (
        <circle
          key={cy}
          cx="116"
          cy={cy}
          r="26"
          fill="none"
          stroke={palette.accent}
          strokeWidth="0.9"
          opacity="0.32"
        />
      ))}
      <rect x="206" y="0" width="9" height="800" fill={palette.accent} opacity="0.9" />
      <circle cx="182" cy="400" r="14" fill="none" stroke={palette.accent} strokeWidth="3" />
    </svg>
  );
}

/** Graceful SVG fallback for silk/velvet curtains (soft radial light & filigree — zero CSS stripes) */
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
        <radialGradient id={`vrad-${side}`} cx="35%" cy="38%" r="75%">
          <stop offset="0%" stopColor={palette.doorPrimary} />
          <stop offset="100%" stopColor={palette.doorSecondary} />
        </radialGradient>
        <linearGradient id={`vgold-${side}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F2D88F" />
          <stop offset="50%" stopColor="#C8A24A" />
          <stop offset="100%" stopColor="#8F6B24" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="228" height="800" fill={`url(#vrad-${side})`} />
      <path d="M0 0 Q120 260 60 540 T10 800" fill="none" stroke="#F2D88F" strokeWidth="1" opacity="0.16" />
      <path d="M55 0 Q160 280 95 560 T40 800" fill="none" stroke="#000" strokeWidth="16" opacity="0.18" />
      <rect x="210" y="0" width="18" height="800" fill={`url(#vgold-${side})`} />
      <rect x="198" y="0" width="2" height="800" fill="#F2D88F" opacity="0.6" />
    </svg>
  );
}

export function OpeningStage({
  openingStyle,
  openingDurationMs,
  waxSealColor,
  envelopeColor,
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
  customMonogram,
  customMonogramUrl,
}: OpeningStageProps) {
  const prefersReduced = useReducedMotion();
  const [animating, setAnimating] = useState(false);
  const [skipping, setSkipping] = useState(false);
  const [openingCleared, setOpeningCleared] = useState(false);
  const [sealDismissed, setSealDismissed] = useState(false);
  const [rippleKey, setRippleKey] = useState(0);
  const [doorsErr, setDoorsErr] = useState(false);
  const [curtainsErr, setCurtainsErr] = useState(false);
  const [backdropErr, setBackdropErr] = useState(false);
  const [foilErr, setFoilErr] = useState(false);
  const timerRef = useRef<number | null>(null);
  const clearedTimerRef = useRef<number | null>(null);
  const sealTimerRef = useRef<number | null>(null);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const holdRafRef = useRef<number | null>(null);
  const holdStartRef = useRef<number>(0);

  // GSAP 3.15 timeline refs (CR-54b / BUG-31)
  const gsapTlRef = useRef<gsap.core.Timeline | null>(null);
  const gsapCtxRef = useRef<gsap.Context | null>(null);
  const envRootRef = useRef<HTMLDivElement | null>(null);
  const envSealRef = useRef<HTMLDivElement | null>(null);
  const envFlapRef = useRef<HTMLDivElement | null>(null);
  const envCardWrapRef = useRef<HTMLDivElement | null>(null);
  const envCardRef = useRef<HTMLDivElement | null>(null);
  const envPocketRef = useRef<HTMLDivElement | null>(null);
  const envBackRef = useRef<HTMLDivElement | null>(null);
  const doorLeftRef = useRef<HTMLDivElement | null>(null);
  const doorRightRef = useRef<HTMLDivElement | null>(null);
  const doorSealRef = useRef<HTMLDivElement | null>(null);
  const doorDragStartRef = useRef<number>(0);

  // Live finger-tracking gesture state (CR-26)
  const [doorDrag, setDoorDrag] = useState(0); // 0..1 -> 0deg..75deg
  const [dialAngle, setDialAngle] = useState(0); // 0..90deg
  const [pullPx, setPullPx] = useState(0); // 0..90px
  const [holdProgress, setHoldProgress] = useState(0); // 0..1 (450ms press-and-hold)
  const didDragRef = useRef(false);

  const interaction = theme.openingInteraction;
  const gestureHint = {
    kind: interaction,
    label: getOpeningHintLabel(interaction, dict),
  };

  const cancelHold = useCallback(() => {
    if (holdRafRef.current) {
      window.cancelAnimationFrame(holdRafRef.current);
      holdRafRef.current = null;
    }
    setHoldProgress(0);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (clearedTimerRef.current) window.clearTimeout(clearedTimerRef.current);
      if (sealTimerRef.current) window.clearTimeout(sealTimerRef.current);
      if (holdRafRef.current) window.cancelAnimationFrame(holdRafRef.current);
      gsapTlRef.current?.kill();
      gsapCtxRef.current?.kill();
      gsapCtxRef.current = null;
    };
  }, []);

  const effectiveDurationMs =
    typeof openingDurationMs === 'number' &&
    (OPENING_DURATION_PRESETS as readonly number[]).includes(openingDurationMs)
      ? openingDurationMs
      : DEFAULT_OPENING_DURATION_MS;
  const totalSec = effectiveDurationMs / 1000;
  const CEREMONY_EASE: [number, number, number, number] = [0.35, 0.08, 0.25, 1];
  const CURTAIN_EASE: [number, number, number, number] = [0.45, 0.05, 0.55, 0.95];

  // GSAP 3.15 physical pocket-envelope & bi-fold door choreography (BUG-27 / BUG-30 / BUG-31 / CR-56)
  useEffect(() => {
    if (!animating || prefersReduced) return;
    if (openingStyle !== 'wax-envelope' && openingStyle !== 'bifold-doors') return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      gsapTlRef.current = tl;

      if (openingStyle === 'wax-envelope') {
        // Proportionally scaled beats across totalSec (default 3.0s ceremonial pace)
        const s1 = totalSec * 0.06;   // seal lift up
        const s2 = totalSec * 0.06;   // seal release/fade
        const flapStart = totalSec * 0.10;
        const flapDur = totalSec * 0.34;
        const flapZAt = flapStart + flapDur * 0.48;
        const cardStart = totalSec * 0.48;
        const cardDur = totalSec * 0.30;
        const fadeStart = totalSec * 0.76;
        const fadeDur = totalSec * 0.24;

        if (envSealRef.current) {
          tl.to(
            envSealRef.current,
            { scale: 1.08, y: -6, duration: s1, ease: 'power2.out' },
            0
          ).to(
            envSealRef.current,
            { scale: 0.84, y: -12, opacity: 0, duration: s2, ease: 'power2.in' },
            s1
          );
        }

        // Flap hinges strictly upward around top-0 crease (BUG-30 geometry preserved)
        if (envFlapRef.current) {
          tl.to(
            envFlapRef.current,
            { rotateX: -165, duration: flapDur, ease: 'zariCeremony' },
            flapStart
          );
          tl.set(envFlapRef.current, { zIndex: 15 }, flapZAt);
        }

        // Pure foil-framed vellum insert draws smoothly inside pocket (zero double-vision)
        if (envCardRef.current) {
          tl.to(
            envCardRef.current,
            { y: -28, scale: 1, duration: cardDur, ease: 'zariCeremony' },
            cardStart
          );
        }

        // Dissolve entire envelope stage together as one crisp plane into the live hero
        if (envRootRef.current) {
          tl.to(
            envRootRef.current,
            { opacity: 0, duration: fadeDur, ease: 'power2.out' },
            fadeStart
          );
        }
      } else if (openingStyle === 'bifold-doors') {
        const startDeg = doorDragStartRef.current * 75;
        const sealDur = totalSec * 0.16;
        const doorStart = totalSec * 0.10;
        const doorDur = totalSec * 0.76;
        const fadeStart = totalSec * 0.86;
        const fadeDur = totalSec * 0.14;

        if (doorSealRef.current) {
          tl.to(
            doorSealRef.current,
            { scale: 1.08, y: -8, opacity: 0, duration: sealDur, ease: 'power2.inOut' },
            0
          );
        }

        // Weighted wooden swing to ±88deg with balanced ceremonial deceleration across full duration
        if (doorLeftRef.current) {
          tl.fromTo(
            doorLeftRef.current,
            { rotateY: -startDeg, opacity: 1 },
            { rotateY: -88, duration: doorDur, ease: 'zariCeremony' },
            doorStart
          ).to(
            doorLeftRef.current,
            { opacity: 0, duration: fadeDur, ease: 'power2.out' },
            fadeStart
          );
        }
        if (doorRightRef.current) {
          tl.fromTo(
            doorRightRef.current,
            { rotateY: startDeg, opacity: 1 },
            { rotateY: 88, duration: doorDur, ease: 'zariCeremony' },
            doorStart
          ).to(
            doorRightRef.current,
            { opacity: 0, duration: fadeDur, ease: 'power2.out' },
            fadeStart
          );
        }
      }
    });

    gsapCtxRef.current = ctx;

    // BUG-31: Never call ctx.revert() here while the overlay is still mounted or fading out —
    // reverting inline transforms/opacity snaps doors, flap & seal back to closed for 1-2 frames.
    // Cleanup reverts only inside AnimatePresence onExitComplete after DOM unmount.
    return () => {
      gsapTlRef.current?.kill();
      gsapTlRef.current = null;
    };
  }, [animating, openingStyle, prefersReduced, totalSec]);

  const triggerOpen = useCallback(() => {
    if (animating || isOpen) return;
    cancelHold();
    doorDragStartRef.current = doorDrag;
    setDoorDrag(0);
    setDialAngle(0);
    setPullPx(0);
    if (soundEnabled) playGentleChime();

    if (prefersReduced) {
      onOpen();
      return;
    }

    setRippleKey((k) => k + 1);
    setAnimating(true);

    try {
      confetti({
        particleCount: 28,
        spread: 56,
        origin: { y: 0.52 },
        colors: theme.confettiColors,
        disableForReducedMotion: true,
        scalar: 0.85,
      });
    } catch {
      // Ignore canvas-confetti errors in restricted webviews.
    }

    // CR-56: Honor designer-chosen openingDurationMs (default 3000ms) across all styles
    const openDelayMs = effectiveDurationMs;
    // BUG-35b / BUG-38c: Dismiss Skip Opening promptly after opening begins so it never
    // lingers over hero countdown SECS or bottom SCRATCH FOR THE DATE cards.
    clearedTimerRef.current = window.setTimeout(() => {
      setOpeningCleared(true);
    }, Math.min(350, Math.round(effectiveDurationMs * 0.2)));

    // BUG-36: Permanently unmount wax seal / center medallion once its exit finishes
    // so no re-render, Motion/GSAP flush, or phase shift can ever respawn it over the open hero.
    const sealExitMs =
      openingStyle === 'wax-envelope'
        ? Math.ceil(effectiveDurationMs * 0.13)
        : openingStyle === 'bifold-doors'
          ? Math.ceil(effectiveDurationMs * 0.17)
          : 360;
    if (sealTimerRef.current) window.clearTimeout(sealTimerRef.current);
    sealTimerRef.current = window.setTimeout(() => {
      setSealDismissed(true);
    }, sealExitMs);

    // BUG-31: Only trigger parent unmount (keep animating=true until onExitComplete
    // so neither GSAP nor Motion rituals revert to closed state during exit).
    timerRef.current = window.setTimeout(() => {
      onOpen();
    }, openDelayMs);
  }, [animating, isOpen, cancelHold, doorDrag, effectiveDurationMs, openingStyle, soundEnabled, prefersReduced, theme.confettiColors, onOpen]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (animating || isOpen) return;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    didDragRef.current = false;

    // Wax-Seal press-and-hold (~450ms) with live circular gold fill ring
    if (gestureHint.kind === 'hold' && !prefersReduced) {
      holdStartRef.current = performance.now();
      const stepHold = (now: number) => {
        const p = Math.min(1, (now - holdStartRef.current) / 450);
        setHoldProgress(p);
        if (p >= 1) {
          didDragRef.current = true;
          triggerOpen();
          return;
        }
        holdRafRef.current = window.requestAnimationFrame(stepHold);
      };
      holdRafRef.current = window.requestAnimationFrame(stepHold);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current || animating || isOpen) return;
    const dx = Math.abs(e.clientX - dragStartRef.current.x);
    const dy = e.clientY - dragStartRef.current.y;
    const dist = Math.hypot(dx, dy);

    if (gestureHint.kind === 'slide') {
      const progress = Math.min(1, dx / 140);
      if (progress > 0.04) didDragRef.current = true;
      setDoorDrag(progress);
      if (progress >= 0.35) {
        dragStartRef.current = null;
        triggerOpen();
      }
      return;
    }

    if (openingStyle === 'jaali-shadow-sweep') {
      const deg = Math.min(90, dist * 1.15);
      if (deg > 6) didDragRef.current = true;
      setDialAngle(deg);
      if (deg >= 65) {
        dragStartRef.current = null;
        triggerOpen();
      }
      return;
    }

    if (gestureHint.kind === 'pull') {
      const px = Math.max(0, Math.min(90, dy));
      if (px > 6) didDragRef.current = true;
      setPullPx(px);
      if (px >= 50) {
        dragStartRef.current = null;
        triggerOpen();
      }
    }
  };

  const handlePointerEnd = () => {
    dragStartRef.current = null;
    cancelHold();
    // Spring smoothly back if released before threshold
    if (!animating) {
      setDoorDrag(0);
      setDialAngle(0);
      setPullPx(0);
    }
  };

  const { palette, artAssets } = theme;
  const envTokens = getEnvelopeThemeTokens(theme, { waxSealColor, envelopeColor });
  const sealOverride = resolveWaxSealOverride(waxSealColor);
  const resolvedSealColor = sealOverride?.color ?? palette.sealBg;
  const resolvedSealAccent = sealOverride?.accent ?? '#F2D88F';
  const hasDoorsImg = Boolean(artAssets.doorsImage) && !doorsErr;
  const hasCurtainsImg = Boolean(artAssets.curtainsImage) && !curtainsErr;
  const hasBackdropImg = Boolean(artAssets.backdropImage) && !backdropErr;


  // Under prefers-reduced-motion: reduce, render post-opening cover/hero immediately at opacity: 1 (CR-44a)
  if (prefersReduced) return null;

  // CR-63: Isolated dual-layer gilded foil envelope opening (only for opted-in templates; falls back on asset error)
  if (!isOpen && openingStyle === 'wax-envelope' && theme.envelopeArtwork && !foilErr) {
    return (
      <FoilEnvelopeOpening
        key={theme.id}
        artwork={theme.envelopeArtwork}
        theme={theme}
        openingDurationMs={openingDurationMs}
        waxSealColor={waxSealColor}
        hostNames={hostNames}
        isRtl={isRtl}
        dict={dict}
        isOpen={isOpen}
        onOpen={onOpen}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        prefersReduced={Boolean(prefersReduced)}
        customMonogram={customMonogram}
        onAssetError={() => setFoilErr(true)}
      />
    );
  }

  // CR-67: Opt-in Golden Cord-Pull interactive opening ritual
  if (!isOpen && openingStyle === 'golden-cord-pull') {
    return (
      <GoldenCordPullOpening
        theme={theme}
        openingDurationMs={openingDurationMs}
        waxSealColor={waxSealColor}
        hostNames={hostNames}
        isRtl={isRtl}
        dict={dict}
        isOpen={isOpen}
        onOpen={onOpen}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        prefersReduced={Boolean(prefersReduced)}
        customMonogram={customMonogram}
      />
    );
  }

  return (
    <AnimatePresence
      onExitComplete={() => {
        // BUG-31: Overlay DOM is fully unmounted here — safe to revert GSAP & reset state for Replay Opening.
        if (clearedTimerRef.current) window.clearTimeout(clearedTimerRef.current);
        if (sealTimerRef.current) window.clearTimeout(sealTimerRef.current);
        gsapTlRef.current?.kill();
        gsapTlRef.current = null;
        gsapCtxRef.current?.revert();
        gsapCtxRef.current = null;
        setAnimating(false);
        setSkipping(false);
        setOpeningCleared(false);
        setSealDismissed(false);
        setDoorDrag(0);
        setDialAngle(0);
        setPullPx(0);
      }}
    >
      {!isOpen && (
        <motion.div
          key="opening-overlay"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReduced ? 0.01 : skipping ? 0.12 : 0.01, ease: 'easeOut' }}
          dir="ltr"
          className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden transition-opacity ${
            skipping ? 'duration-150 opacity-0 pointer-events-none' : 'opacity-100'
          }`}
          style={{ backgroundColor: animating ? 'transparent' : palette.backdrop }}
        >
          {/* Ambient chime toggle — strictly hidden once opening starts so only 1 mute toggle exists (BUG-14B) */}
          {!animating && !isOpen && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleSound();
              }}
              aria-label={soundEnabled ? dict.soundOn : dict.soundOff}
              className="absolute right-4 top-4 z-50 inline-flex h-10 w-10 touch-manipulation items-center justify-center rounded-full border border-amber-300/25 bg-black/50 text-amber-100 backdrop-blur-md transition-colors hover:bg-black/70"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          )}

          {/* Centered mobile-first 3D perspective stage — tactile gesture + tap fallback (CR-25) */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Open invitation"
            onClick={() => {
              if (!didDragRef.current) triggerOpen();
              didDragRef.current = false;
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerOpen();
              }
            }}
            className="relative flex h-[100dvh] w-full max-w-[430px] cursor-pointer items-center justify-center overflow-hidden shadow-2xl focus:outline-none"
            style={{
              backgroundColor: animating ? 'transparent' : palette.surface,
              perspective: '1400px',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Real ScrollStory sits live underneath at opacity 1 for zero-delay reveal (BUG-09) */}

            {/* Warm golden light bloom (skipped on wax-envelope & bifold-doors to prevent muddy yellow washout — BUG-30 #7) */}
            {openingStyle !== 'wax-envelope' && openingStyle !== 'bifold-doors' && (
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
            )}

            {/* ── RITUAL 1: Physical 3D Wax-Seal Envelope Pocket (BUG-28, GSAP 1400ms) ── */}
            {openingStyle === 'wax-envelope' && (
              <div
                ref={envRootRef}
                className="absolute inset-0 z-10 flex items-center justify-center overflow-hidden p-5"
                style={{
                  background: envTokens.isDarkPaper
                    ? `radial-gradient(circle at 50% 34%, ${palette.doorPrimary} 0%, ${palette.backdrop} 100%)`
                    : `radial-gradient(circle at 50% 34%, ${palette.surfaceAlt} 0%, ${palette.doorSecondary} 100%)`,
                  perspective: '1200px',
                }}
              >
                <div className="relative h-[428px] w-full max-w-[356px]" style={{ transformStyle: 'preserve-3d' }}>
                  {/* z-10: Back interior pocket wall & bespoke dyed silk liner (zero beige photo override) */}
                  <div
                    ref={envBackRef}
                    className="absolute inset-0 z-10 overflow-hidden rounded-md shadow-[0_26px_60px_rgba(0,0,0,0.45)]"
                    style={{
                      backgroundColor: envTokens.paperBg,
                      border: `1px solid ${envTokens.foilColor}55`,
                    }}
                  >
                    <PaperGrainOverlay
                      surface={envTokens.isDarkPaper ? 'dark' : 'light'}
                      opacity={envTokens.isDarkPaper ? 0.055 : 0.05}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-56"
                      style={{ background: envTokens.linerBg }}
                    >
                      {hasBackdropImg && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={artAssets.backdropImage}
                          alt=""
                          aria-hidden="true"
                          onError={() => setBackdropErr(true)}
                          className="h-full w-full object-cover object-top opacity-25 mix-blend-soft-light"
                        />
                      )}
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(12,8,6,0.2) 0%, rgba(12,8,6,0) 45%, rgba(12,8,6,0.3) 100%)',
                        }}
                      />
                    </div>
                  </div>

                  {/* z-20: Pure tactile vellum insert (NO duplicate hero copy -> zero double-vision across all wax-envelope themes — BUG-30 #2/#3) */}
                  <div
                    ref={envCardWrapRef}
                    className="pointer-events-none absolute inset-0"
                    style={{ zIndex: 20, clipPath: 'inset(-120% 0% 0% 0%)' }}
                  >
                    <div
                      ref={envCardRef}
                      className="pointer-events-none absolute inset-x-4 top-8 flex h-[340px] flex-col items-center justify-center overflow-hidden rounded-[4px] border p-6 text-center shadow-[0_14px_30px_rgba(12,8,6,0.2)]"
                      style={{
                        backgroundColor: envTokens.cardBg,
                        borderColor: envTokens.cardAccent,
                        transform: 'translateY(68px) scale(0.96)',
                      }}
                    >
                      <PaperGrainOverlay
                        surface={envTokens.isDarkPaper && palette.isDarkCard ? 'dark' : 'light'}
                        opacity={0.05}
                        bordered
                        borderColor={palette.accentSoft}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-3 rounded-[2px] border"
                        style={{ borderColor: `${envTokens.cardAccent}55` }}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none relative z-10 flex flex-col items-center gap-3 opacity-80"
                      >
                        <span
                          className="h-2.5 w-2.5 rotate-45 border"
                          style={{ borderColor: envTokens.cardAccent }}
                        />
                        <span className="h-px w-14" style={{ backgroundColor: `${envTokens.cardAccent}90` }} />
                      </div>
                    </div>
                  </div>

                  {/* z-30: 100% opaque dyed front pocket sleeve (drops away cleanly before card finishes) */}
                  <div
                    ref={envPocketRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-b-md"
                  >
                    <div
                      className="relative h-full w-full overflow-hidden rounded-b-md"
                      style={{
                        clipPath: 'polygon(0 0, 50% 52%, 100% 0, 100% 100%, 0 100%)',
                        backgroundColor: envTokens.pocketBg,
                        boxShadow: 'inset 0 16px 28px rgba(12,8,6,0.18)',
                      }}
                    >
                      <PaperGrainOverlay
                        surface={envTokens.isDarkPaper ? 'dark' : 'light'}
                        opacity={envTokens.isDarkPaper ? 0.06 : 0.055}
                        bordered
                        borderColor={`${envTokens.foilColor}66`}
                      />
                      <svg viewBox="0 0 356 428" className="absolute inset-0 h-full w-full" aria-hidden="true">
                        {/* 100% solid opaque folded side & bottom triangles (zero card bleed-through) */}
                        <polygon points="0,0 178,223 0,428" fill={envTokens.pocketBg} />
                        <polygon points="356,0 178,223 356,428" fill={envTokens.pocketBg} />
                        <polygon
                          points="0,428 178,214 356,428"
                          fill={envTokens.pocketFoldBg}
                          stroke={envTokens.foilColor}
                          strokeOpacity="0.6"
                          strokeWidth="1.1"
                        />
                        <line x1="0" y1="0" x2="178" y2="223" stroke={envTokens.foilColor} strokeOpacity="0.24" strokeWidth="1.1" />
                        <line x1="356" y1="0" x2="178" y2="223" stroke={envTokens.foilColor} strokeOpacity="0.24" strokeWidth="1.1" />
                      </svg>
                    </div>
                  </div>

                  {/* z-40 (closed) -> z-15 (past -90deg): Dual-sided 3D hinged top flap */}
                  <div
                    ref={envFlapRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[236px]"
                    style={{ zIndex: 40, transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
                  >
                    {/* Dyed Cardstock Front Face */}
                    <div
                      className="absolute inset-0 overflow-hidden drop-shadow-[0_12px_20px_rgba(12,8,6,0.28)]"
                      style={{
                        clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                        backgroundColor: envTokens.paperBg,
                        backfaceVisibility: 'hidden',
                      }}
                    >
                      <PaperGrainOverlay
                        surface={envTokens.isDarkPaper ? 'dark' : 'light'}
                        opacity={envTokens.isDarkPaper ? 0.055 : 0.05}
                      />
                      <svg viewBox="0 0 356 236" className="absolute inset-0 h-full w-full" aria-hidden="true">
                        <polygon
                          points="18,6 338,6 178,218"
                          fill="none"
                          stroke={envTokens.foilColor}
                          strokeWidth="1.25"
                          opacity="0.72"
                        />
                      </svg>
                    </div>

                    {/* Contrasting Silk Liner Face: inverted polygon compensates rotateX(180deg) so base stays welded to y=0 & tip points UP when open (BUG-30 #1) */}
                    <div
                      className="absolute inset-0 overflow-hidden"
                      style={{
                        clipPath: 'polygon(0 100%, 100% 100%, 50% 0)',
                        background: envTokens.linerBg,
                        transform: 'rotateX(180deg)',
                        transformOrigin: 'center center',
                        backfaceVisibility: 'hidden',
                      }}
                    >
                      <PaperGrainOverlay surface={envTokens.isDarkPaper ? 'light' : 'dark'} opacity={0.045} />
                      <svg viewBox="0 0 356 236" className="absolute inset-0 h-full w-full" aria-hidden="true">
                        <polygon
                          points="22,228 334,228 178,24"
                          fill="none"
                          stroke={envTokens.foilColor}
                          strokeWidth="0.95"
                          opacity="0.58"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* z-50: Organic Hand-Poured 3D Beveled Wax Seal at Flap Apex (BUG-36: unmounted post-release) */}
                  {!sealDismissed && !skipping && (
                  <div
                    ref={envSealRef}
                    className="pointer-events-none absolute left-1/2 top-[224px] z-50 -translate-x-1/2 -translate-y-1/2"
                  >
                    {!prefersReduced && !animating && (
                      <motion.span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-[-10px] rounded-full border border-[#F2D88F]"
                        animate={{ scale: [1, 1.38], opacity: [0.5, 0] }}
                        transition={{ duration: 2.6, repeat: Infinity, ease: [0.22, 1, 0.36, 1] }}
                      />
                    )}
                    <BeveledWaxSeal
                      hostNames={hostNames}
                      color={envTokens.sealColor}
                      accent={envTokens.sealAccent}
                      customMonogram={customMonogram}
                      isRtl={isRtl}
                      size={106}
                    />
                  </div>
                  )}
                </div>
              </div>
            )}

            {/* ── RITUAL 2: GSAP 3D Hinged Bi-Fold Doors (BUG-30 #5/#6/#7) ─────────── */}
            {openingStyle === 'bifold-doors' && (
              <>
                {!hasDoorsImg && theme.ornamentStyle === 'jharokha' && <MarigoldToran />}

                <div
                  ref={doorLeftRef}
                  aria-hidden="true"
                  className="absolute inset-y-0 start-0 z-20 w-1/2 origin-left overflow-hidden shadow-[14px_0_32px_rgba(0,0,0,0.48)]"
                  style={{
                    transformStyle: 'preserve-3d',
                    backfaceVisibility: 'hidden',
                    transform: !animating ? `rotateY(${-(doorDrag * 75)}deg)` : undefined,
                    transition: !animating && doorDrag === 0 ? 'transform 0.35s cubic-bezier(0.22,1,0.36,1)' : undefined,
                  }}
                >
                  {hasDoorsImg ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={artAssets.doorsImage} alt="" onError={() => setDoorsErr(true)} className="absolute left-0 top-0 h-full w-[200%] max-w-none object-cover object-center" />
                  ) : (
                    <DoorLeafSvgFallback ornamentStyle={theme.ornamentStyle} side="left" palette={palette} />
                  )}
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/65 via-black/18 to-transparent transition-opacity duration-700"
                    style={{ opacity: animating ? 0.78 : 0.2 }}
                  />
                  {/* Subtle hairline seam highlight (BUG-30 #5) */}
                  <div className="pointer-events-none absolute inset-y-0 right-0 w-px bg-gradient-to-b from-[#F2D88F]/35 via-[#C8A24A]/30 to-[#8F6B24]/35 opacity-60" />
                </div>

                <div
                  ref={doorRightRef}
                  aria-hidden="true"
                  className="absolute inset-y-0 end-0 z-20 w-1/2 origin-right overflow-hidden shadow-[-14px_0_32px_rgba(0,0,0,0.48)]"
                  style={{
                    transformStyle: 'preserve-3d',
                    backfaceVisibility: 'hidden',
                    transform: !animating ? `rotateY(${doorDrag * 75}deg)` : undefined,
                    transition: !animating && doorDrag === 0 ? 'transform 0.35s cubic-bezier(0.22,1,0.36,1)' : undefined,
                  }}
                >
                  {hasDoorsImg ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={artAssets.doorsImage} alt="" onError={() => setDoorsErr(true)} className="absolute right-0 top-0 h-full w-[200%] max-w-none object-cover object-center" />
                  ) : (
                    <DoorLeafSvgFallback ornamentStyle={theme.ornamentStyle} side="right" palette={palette} />
                  )}
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/65 via-black/18 to-transparent transition-opacity duration-700"
                    style={{ opacity: animating ? 0.78 : 0.2 }}
                  />
                  {/* Subtle hairline seam highlight (BUG-30 #5) */}
                  <div className="pointer-events-none absolute inset-y-0 left-0 w-px bg-gradient-to-b from-[#F2D88F]/35 via-[#C8A24A]/30 to-[#8F6B24]/35 opacity-60" />
                </div>
              </>
            )}

            {/* ── RITUAL 3: Velvet Curtains (BUG-35a full openingDurationMs glide, zero early finish) ── */}
            {openingStyle === 'velvet-curtains' && (
              <>
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-y-0 start-0 z-20 w-1/2 origin-left overflow-hidden shadow-[14px_0_32px_rgba(0,0,0,0.48)]"
                  animate={
                    animating
                      ? { x: '-100%', scaleX: 0.88, opacity: [1, 1, 0] }
                      : { x: `-${doorDrag * 42}%`, scaleX: 1, opacity: 1 }
                  }
                  transition={
                    animating
                      ? { duration: totalSec, ease: CURTAIN_EASE, times: [0, 0.9, 1] }
                      : { type: 'spring', stiffness: 260, damping: 28 }
                  }
                >
                  {hasCurtainsImg ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={artAssets.curtainsImage} alt="" onError={() => setCurtainsErr(true)} className="absolute left-0 top-0 h-full w-[200%] max-w-none object-cover object-center" />
                  ) : (
                    <VelvetCurtainSvgFallback side="left" palette={palette} />
                  )}
                  <div className="pointer-events-none absolute inset-y-0 right-0 w-[3px] bg-gradient-to-b from-[#F2D88F]/75 via-[#C8A24A]/55 to-[#8F6B24]/75" />
                </motion.div>

                <motion.div
                  aria-hidden="true"
                  className="absolute inset-y-0 end-0 z-20 w-1/2 origin-right overflow-hidden shadow-[-14px_0_32px_rgba(0,0,0,0.48)]"
                  animate={
                    animating
                      ? { x: '100%', scaleX: 0.88, opacity: [1, 1, 0] }
                      : { x: `${doorDrag * 42}%`, scaleX: 1, opacity: 1 }
                  }
                  transition={
                    animating
                      ? { duration: totalSec, ease: CURTAIN_EASE, times: [0, 0.9, 1] }
                      : { type: 'spring', stiffness: 260, damping: 28 }
                  }
                >
                  {hasCurtainsImg ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={artAssets.curtainsImage} alt="" onError={() => setCurtainsErr(true)} className="absolute right-0 top-0 h-full w-[200%] max-w-none object-cover object-center" />
                  ) : (
                    <VelvetCurtainSvgFallback side="right" palette={palette} />
                  )}
                  <div className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-gradient-to-b from-[#F2D88F]/75 via-[#C8A24A]/55 to-[#8F6B24]/75" />
                </motion.div>
              </>
            )}

            {/* ── RITUAL 4: Lotus Bloom ────────────────────────────────────── */}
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
                    transition={{ duration: totalSec * 0.82, ease: CEREMONY_EASE, delay: animating ? totalSec * 0.14 : 0 }}
                  />
                )}
                <svg viewBox="0 0 400 400" className="relative z-10 h-[380px] w-[380px]" fill="none">
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                    <motion.g
                      key={`outer-${deg}`}
                      style={{ transformOrigin: '200px 200px' }}
                      initial={{ rotate: deg, scale: 0.96, opacity: 0.96 }}
                      animate={animating ? { rotate: deg + 24, scale: 1.72, opacity: 0 } : { rotate: [deg - 1.5, deg + 1.5, deg - 1.5], scale: 0.96, opacity: 0.94 }}
                      transition={animating ? { duration: totalSec * 0.68, ease: CEREMONY_EASE, delay: totalSec * 0.08 } : { duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <path d="M200 200 C150 140 142 68 200 20 C258 68 250 140 200 200 Z" fill="#EADAC0" stroke={palette.accent} strokeWidth="1.5" />
                      <line x1="200" y1="196" x2="200" y2="32" stroke="#C8A24A" strokeWidth="1" opacity="0.65" />
                    </motion.g>
                  ))}
                  {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((deg) => (
                    <motion.g
                      key={`mid-${deg}`}
                      style={{ transformOrigin: '200px 200px' }}
                      initial={{ rotate: deg, scale: 0.86, opacity: 0.95 }}
                      animate={animating ? { rotate: deg - 24, scale: 1.58, opacity: 0 } : { rotate: deg, scale: 0.86, opacity: 0.95 }}
                      transition={{ duration: totalSec * 0.65, ease: CEREMONY_EASE, delay: animating ? totalSec * 0.2 : 0 }}
                    >
                      <path d="M200 200 C158 148 158 84 200 44 C242 84 242 148 200 200 Z" fill="#F6EFE2" stroke="#C8A24A" strokeWidth="1.4" />
                    </motion.g>
                  ))}
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                    <motion.g
                      key={`inner-${deg}`}
                      style={{ transformOrigin: '200px 200px' }}
                      initial={{ rotate: deg, scale: 0.72, opacity: 0.94 }}
                      animate={animating ? { rotate: deg + 36, scale: 1.48, opacity: 0 } : { rotate: deg, scale: 0.72, opacity: 0.94 }}
                      transition={{ duration: totalSec * 0.62, ease: CEREMONY_EASE, delay: animating ? totalSec * 0.32 : 0 }}
                    >
                      <path d="M200 200 C172 160 172 114 200 84 C228 114 228 160 200 200 Z" fill="#FFFDF8" stroke="#855E14" strokeWidth="1.3" />
                    </motion.g>
                  ))}
                </svg>
              </div>
            )}

            {/* ── RITUAL 5: Royal Scroll — Rollers part directly over live hero (BUG-28, zero double-vision) ── */}
            {openingStyle === 'royal-scroll' && (
              <div aria-hidden="true" className="absolute inset-0 z-20 overflow-hidden">
                {/* Top silk cover panel parting upward */}
                <motion.div
                  className="absolute inset-x-0 top-0 h-1/2 overflow-hidden shadow-[0_14px_30px_rgba(0,0,0,0.45)]"
                  style={{
                    background: `linear-gradient(180deg, ${palette.backdrop} 0%, ${palette.doorPrimary} 100%)`,
                    borderBottom: `2px solid ${palette.accent}`,
                  }}
                  animate={animating ? { y: '-104%' } : { y: '0%' }}
                  transition={{ duration: totalSec * 0.88, ease: CEREMONY_EASE, delay: animating ? totalSec * 0.06 : 0 }}
                >
                  <PaperGrainOverlay surface="dark" opacity={0.055} />
                  <div
                    className="pointer-events-none absolute inset-x-5 top-5 bottom-4 border border-b-0"
                    style={{ borderColor: `${palette.accent}55` }}
                  />
                </motion.div>

                {/* Bottom silk cover panel parting downward */}
                <motion.div
                  className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden shadow-[0_-14px_30px_rgba(0,0,0,0.45)]"
                  style={{
                    background: `linear-gradient(0deg, ${palette.backdrop} 0%, ${palette.doorPrimary} 100%)`,
                    borderTop: `2px solid ${palette.accent}`,
                  }}
                  animate={animating ? { y: '104%' } : { y: '0%' }}
                  transition={{ duration: totalSec * 0.88, ease: CEREMONY_EASE, delay: animating ? totalSec * 0.06 : 0 }}
                >
                  <PaperGrainOverlay surface="dark" opacity={0.055} />
                  <div
                    className="pointer-events-none absolute inset-x-5 top-4 bottom-5 border border-t-0"
                    style={{ borderColor: `${palette.accent}55` }}
                  />
                </motion.div>

                {/* Top sculpted wooden & gold roller */}
                <motion.div
                  className="absolute inset-x-2 top-1/2 z-30 h-7 -translate-y-7 rounded-full border border-[#F2D88F]/70 shadow-2xl"
                  style={{
                    background: 'linear-gradient(180deg, #5C3A21 0%, #2D1A0E 55%, #C8A24A 100%)',
                  }}
                  animate={animating ? { y: '-52vh' } : { y: 0 }}
                  transition={{ duration: totalSec * 0.88, ease: CEREMONY_EASE, delay: animating ? totalSec * 0.06 : 0 }}
                >
                  <span className="absolute -start-1 top-1/2 h-9 w-4 -translate-y-1/2 rounded-full bg-gradient-to-b from-[#F2D88F] via-[#C8A24A] to-[#8F6B24] shadow" />
                  <span className="absolute -end-1 top-1/2 h-9 w-4 -translate-y-1/2 rounded-full bg-gradient-to-b from-[#F2D88F] via-[#C8A24A] to-[#8F6B24] shadow" />
                </motion.div>

                {/* Bottom sculpted wooden & gold roller */}
                <motion.div
                  className="absolute inset-x-2 top-1/2 z-30 h-7 rounded-full border border-[#F2D88F]/70 shadow-2xl"
                  style={{
                    background: 'linear-gradient(0deg, #5C3A21 0%, #2D1A0E 55%, #C8A24A 100%)',
                  }}
                  animate={animating ? { y: '52vh' } : { y: 0 }}
                  transition={{ duration: totalSec * 0.88, ease: CEREMONY_EASE, delay: animating ? totalSec * 0.06 : 0 }}
                >
                  <span className="absolute -start-1 top-1/2 h-9 w-4 -translate-y-1/2 rounded-full bg-gradient-to-b from-[#F2D88F] via-[#C8A24A] to-[#8F6B24] shadow" />
                  <span className="absolute -end-1 top-1/2 h-9 w-4 -translate-y-1/2 rounded-full bg-gradient-to-b from-[#F2D88F] via-[#C8A24A] to-[#8F6B24] shadow" />
                </motion.div>
              </div>
            )}

            {/* ── RITUAL 6 (NEW): Kolam Trace (Self-Drawing SVG Mandala) ───── */}
            {openingStyle === 'kolam-trace' && (
              <motion.div
                aria-hidden="true"
                className="absolute inset-0 z-20 flex items-center justify-center overflow-hidden"
                style={{
                  background: `radial-gradient(circle at 50% 50%, ${palette.surfaceAlt} 0%, ${palette.doorPrimary} 72%, ${palette.doorSecondary} 100%)`,
                }}
                animate={animating ? { opacity: 0, scale: 1.08 } : { opacity: 1, scale: 1 }}
                transition={{ duration: totalSec * 0.35, ease: CEREMONY_EASE, delay: animating ? totalSec * 0.6 : 0 }}
              >
                <svg viewBox="0 0 400 400" className="h-[360px] w-[360px]" fill="none">
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => (
                    <motion.path
                      key={deg}
                      d="M200 200 C150 130 140 50 200 20 C260 50 250 130 200 200 Z"
                      stroke={idx % 2 === 0 ? '#FFFFFF' : palette.accent}
                      strokeWidth={idx % 2 === 0 ? 1.8 : 2.1}
                      style={{ transformOrigin: '200px 200px', transform: `rotate(${deg}deg)` }}
                      initial={{ pathLength: 0.15, opacity: 0.85 }}
                      animate={
                        animating
                          ? { pathLength: 1, opacity: 1 }
                          : { pathLength: [0.2, 0.92, 0.2], opacity: [0.55, 1, 0.55] }
                      }
                      transition={
                        animating
                          ? { duration: 1.6, ease: [0.16, 1, 0.3, 1], delay: idx * 0.06 }
                          : { duration: 6.5, repeat: Infinity, ease: 'easeInOut', delay: idx * 0.2 }
                      }
                    />
                  ))}
                  <motion.circle
                    cx="200"
                    cy="200"
                    r="168"
                    stroke={palette.accent}
                    strokeWidth="1.5"
                    strokeDasharray="6 8"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
                    style={{ transformOrigin: '200px 200px' }}
                  />
                  <motion.circle
                    cx="200"
                    cy="200"
                    r="112"
                    stroke="#FFFFFF"
                    strokeWidth="1.2"
                    initial={{ pathLength: 0 }}
                    animate={animating ? { pathLength: 1 } : { pathLength: [0, 1, 0] }}
                    transition={animating ? { duration: 1.4, delay: 0.2 } : { duration: 7, repeat: Infinity }}
                  />
                </svg>
              </motion.div>
            )}

            {/* ── RITUAL 7 (NEW): Veil Lift (Translucent Silk Veil) ────────── */}
            {openingStyle === 'veil-lift' && (
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
                style={{
                  backdropFilter: 'blur(9px)',
                  WebkitBackdropFilter: 'blur(9px)',
                  background:
                    'radial-gradient(circle at 50% 42%, rgba(255,253,248,0.82) 0%, rgba(244,236,238,0.72) 55%, rgba(220,205,210,0.68) 100%)',
                }}
                animate={animating ? { y: '-108%', opacity: 0 } : { y: '0%', opacity: 1 }}
                transition={{ duration: totalSec * 0.88, ease: CEREMONY_EASE, delay: animating ? totalSec * 0.08 : 0 }}
              >
                <svg viewBox="0 0 430 800" className="h-full w-full opacity-55" fill="none">
                  <rect x="18" y="18" width="394" height="764" rx="18" stroke={palette.accent} strokeWidth="1" strokeDasharray="3 5" />
                  <path d="M18 720 Q115 660 215 715 T412 720" stroke="#FFFFFF" strokeWidth="3" opacity="0.9" />
                  <path d="M18 738 Q115 680 215 734 T412 738" stroke={palette.accent} strokeWidth="1.2" opacity="0.7" />
                </svg>
                {animating &&
                  FALLING_PETALS.map((p, i) => (
                    <motion.span
                      key={i}
                      className="absolute top-1/3 h-3 w-2 rounded-full bg-[#E8C8CE]"
                      style={{ left: p.x }}
                      initial={{ y: -20, rotate: p.rot, opacity: 0 }}
                      animate={{ y: 420, rotate: p.rot + 180, opacity: [0, 0.9, 0] }}
                      transition={{ duration: 2.0, delay: p.delay, ease: 'easeIn' }}
                    />
                  ))}
              </motion.div>
            )}

            {/* ── RITUAL 8: Celestial Eclipse — Luxury Twilight Halo (CR-56 scaled) ── */}
            {openingStyle === 'celestial-eclipse' && (
              <motion.div
                aria-hidden="true"
                className="absolute inset-0 z-20 flex items-center justify-center overflow-hidden"
                style={{
                  background: `radial-gradient(circle at 50% 48%, ${palette.doorPrimary} 0%, ${palette.backdrop} 86%)`,
                }}
                animate={animating ? { opacity: 0 } : { opacity: 1 }}
                transition={{ duration: totalSec * 0.92, ease: [0.22, 1, 0.36, 1] }}
              >
                <PaperGrainOverlay surface="dark" opacity={0.05} />
                <svg viewBox="0 0 430 800" className="h-full w-full" fill="none">
                  <defs>
                    <radialGradient id="eclipse-corona" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#F8E2A6" stopOpacity="0.45" />
                      <stop offset="48%" stopColor="#C8A24A" stopOpacity="0.18" />
                      <stop offset="100%" stopColor="#C8A24A" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  {/* Soft atmospheric starlight */}
                  {[
                    [58, 118, 1.5], [148, 84, 1.1], [292, 96, 1.6], [362, 168, 1.2],
                    [74, 290, 1.3], [352, 274, 1.5], [64, 540, 1.4], [368, 520, 1.2],
                    [118, 668, 1.6], [215, 706, 1.2], [312, 662, 1.5], [190, 140, 1.1],
                  ].map(([cx, cy, r], i) => (
                    <motion.circle
                      key={i}
                      cx={cx}
                      cy={cy}
                      r={r}
                      fill="#F7E6B4"
                      animate={{ opacity: [0.22, 0.85, 0.22] }}
                      transition={{ duration: 3 + (i % 3), repeat: Infinity, delay: i * 0.2 }}
                    />
                  ))}
                  {/* Luminous eclipse corona bloom */}
                  <motion.circle
                    cx="215"
                    cy="400"
                    r="165"
                    fill="url(#eclipse-corona)"
                    animate={animating ? { scale: 1.9, opacity: 0 } : { scale: [0.95, 1.06, 0.95], opacity: 0.9 }}
                    transition={animating ? { duration: totalSec * 0.9, ease: CEREMONY_EASE } : { duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ transformOrigin: '215px 400px' }}
                  />
                  {/* Fine concentric brass orbital rings */}
                  <motion.circle
                    cx="215"
                    cy="400"
                    r="128"
                    stroke="#E7C97B"
                    strokeWidth="0.8"
                    strokeDasharray="2 7"
                    opacity="0.45"
                    animate={animating ? { scale: 1.5, opacity: 0 } : { rotate: 360 }}
                    transition={animating ? { duration: totalSec * 0.88, ease: CEREMONY_EASE } : { duration: 42, repeat: Infinity, ease: 'linear' }}
                    style={{ transformOrigin: '215px 400px' }}
                  />
                  <motion.circle
                    cx="215"
                    cy="400"
                    r="102"
                    stroke="#F2D88F"
                    strokeWidth="1.2"
                    opacity="0.72"
                    animate={animating ? { scale: 1.8, opacity: 0 } : { scale: [0.97, 1.03, 0.97], opacity: [0.5, 0.82, 0.5] }}
                    transition={animating ? { duration: totalSec * 0.9, ease: CEREMONY_EASE } : { duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ transformOrigin: '215px 400px' }}
                  />
                </svg>
              </motion.div>
            )}

            {/* ── RITUAL 9: Palm Fan — Ornate cards part cleanly over live hero (BUG-28, zero double-vision) ── */}
            {openingStyle === 'palm-fan' && (
              <div
                aria-hidden="true"
                className="absolute inset-0 z-20 flex items-center justify-center overflow-hidden p-6"
                style={{
                  background: animating
                    ? 'transparent'
                    : `radial-gradient(circle at 50% 45%, ${palette.surfaceAlt} 0%, ${palette.doorSecondary} 100%)`,
                }}
              >
                {[-32, 0, 32].map((deg, idx) => (
                  <motion.div
                    key={deg}
                    className="absolute flex h-[360px] w-[240px] flex-col items-center justify-center rounded-xl border p-6 shadow-2xl"
                    style={{
                      backgroundColor: idx === 1 ? palette.surface : palette.doorPrimary,
                      borderColor: palette.accent,
                      transformOrigin: '50% 88%',
                      zIndex: idx === 1 ? 23 : 21 + idx,
                    }}
                    initial={{ rotateZ: (idx - 1) * 4, opacity: 1 }}
                    animate={
                      animating
                        ? { rotateZ: deg, x: (idx - 1) * 110, y: idx === 1 ? -40 : 18, opacity: 0, scale: 1.02 }
                        : { rotateZ: (idx - 1) * 4, y: 0, opacity: 1 }
                    }
                    transition={{ duration: totalSec * 0.82, ease: CEREMONY_EASE, delay: animating ? idx * totalSec * 0.05 : 0 }}
                  >
                    <PaperGrainOverlay surface={idx === 1 && !palette.isDarkCard ? 'light' : 'dark'} opacity={0.05} />
                    <div className="absolute inset-3 rounded-lg border" style={{ borderColor: palette.accentSoft }} />
                    <div className="absolute inset-5 rounded-md border" style={{ borderColor: `${palette.accent}35` }} />
                  </motion.div>
                ))}
              </div>
            )}

            {/* ── RITUAL 10 (US-09): Diya Wick Ignition (Hindu Classic) ────── */}
            {openingStyle === 'diya-ignition' && (
              <DiyaIgnition theme={theme} animating={animating} prefersReduced={Boolean(prefersReduced)} />
            )}

            {/* ── RITUAL 11 (US-09): Backlit Jaali Shadow Sweep (Islamic) ──── */}
            {openingStyle === 'jaali-shadow-sweep' && (
              <JaaliShadowSweep theme={theme} animating={animating} prefersReduced={Boolean(prefersReduced)} />
            )}

            {/* ── RITUAL 12 (US-09): Sarovar Dawn Ripple (CR-56 scaled) ── */}
            {openingStyle === 'sarovar-ripple' && (
              <motion.div
                aria-hidden="true"
                className="absolute inset-0 z-20"
                animate={animating ? { opacity: 0, scale: 1.03 } : { opacity: 1, scale: 1 }}
                transition={{ duration: totalSec * 0.92, ease: [0.22, 1, 0.36, 1] }}
              >
                <SarovarRipple theme={theme} animating={animating} prefersReduced={Boolean(prefersReduced)} />
              </motion.div>
            )}

            {/* ── RITUAL 13 (US-09): Marigold Toran Pull (Hindu Free) ──────── */}
            {openingStyle === 'toran-pull' && (
              <ToranPull
                theme={theme}
                animating={animating}
                prefersReduced={Boolean(prefersReduced)}
                onPullOpen={triggerOpen}
              />
            )}

            {/* ── RITUAL 14 (CR-12): Silk Ribbon & Latkan Untie ────────────── */}
            {openingStyle === 'latkan-ribbon-untie' && (
              <LatkanRibbonUntie
                theme={theme}
                animating={animating}
                prefersReduced={Boolean(prefersReduced)}
                onUntieOpen={triggerOpen}
              />
            )}

            {/* ── RITUAL 15 (CR-27): Scalloped Ogee-Arch Pocket Folio ──────── */}
            {openingStyle === 'ogee-folio' && (
              <OgeeFolioOpening
                theme={theme}
                hostNames={hostNames}
                greetingLine={greetingLine}
                sacredHeader={sacredHeader}
                animating={animating}
                prefersReduced={Boolean(prefersReduced)}
                onLiftOpen={triggerOpen}
              />
            )}

            {/* ── RITUAL 16 (CR-27): Privacy-Safe Blow-to-Reveal Curtains ──── */}
            {openingStyle === 'blow-reveal' && (
              <BlowToReveal
                theme={theme}
                animating={animating}
                prefersReduced={Boolean(prefersReduced)}
                onRevealOpen={triggerOpen}
                enableBreathLabel={dict.enableBreath}
              />
            )}

            {/* ── RITUAL 17 (CR-30): Luminous Seam-Glow Pocket Envelope ────── */}
            {openingStyle === 'seam-glow-envelope' && (
              <SeamGlowEnvelopeOpening
                hostNames={hostNames}
                customMonogram={customMonogram}
                customMonogramUrl={customMonogramUrl}
                animating={animating}
                prefersReduced={Boolean(prefersReduced)}
                onTriggerOpen={triggerOpen}
              />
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

            {/* Dead-Center 3-Beat Tactile Wax Seal / Medallion with subtle 1px heirloom ripple (CR-24 / BUG-36) */}
            {!sealDismissed &&
              !skipping &&
              openingStyle !== 'wax-envelope' &&
              openingStyle !== 'diya-ignition' &&
              openingStyle !== 'toran-pull' &&
              openingStyle !== 'latkan-ribbon-untie' &&
              openingStyle !== 'ogee-folio' &&
              openingStyle !== 'blow-reveal' &&
              openingStyle !== 'seam-glow-envelope' && (
                <div className="pointer-events-none absolute left-1/2 top-1/2 z-40 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
                  {rippleKey > 0 && animating && (
                    <motion.span
                      key={rippleKey}
                      aria-hidden="true"
                      className="pointer-events-none absolute left-1/2 top-1/2 h-[148px] w-[148px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#F2D88F]"
                      initial={{ scale: 1, opacity: 0.9 }}
                      animate={{ scale: 2.6, opacity: 0 }}
                      transition={{ duration: 0.85, ease: 'easeOut' }}
                    />
                  )}

                  {/* Soft Expanding 1px Gold Halo Ripple */}
                  <motion.span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-1/2 h-[148px] w-[148px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#F2D88F]"
                    initial={{ scale: 1, opacity: prefersReduced ? 0.42 : 0.55 }}
                    animate={
                      animating
                        ? { opacity: 0 }
                        : prefersReduced
                          ? { scale: 1.08, opacity: 0.42 }
                          : { scale: [1, 1.42], opacity: [0.55, 0] }
                    }
                    transition={
                      animating
                        ? { duration: 0.2, ease: 'easeOut' }
                        : { duration: 2.8, repeat: Infinity, ease: [0.22, 1, 0.36, 1] }
                    }
                  />

                  <div
                    ref={openingStyle === 'bifold-doors' ? doorSealRef : undefined}
                    className="relative flex min-h-[64px] min-w-[64px] flex-col items-center"
                    style={{ touchAction: 'none' }}
                  >
                  <motion.div
                    whileTap={{ scale: 0.92 }}
                    animate={
                      openingStyle === 'bifold-doors' && animating
                        ? undefined
                        : animating
                          ? { scale: [1, 1.08, 0.82], opacity: [1, 1, 0] }
                          : {
                              scale: 1,
                              opacity: 1,
                              rotate: openingStyle === 'jaali-shadow-sweep' ? dialAngle : 0,
                              y: gestureHint.kind === 'pull' ? pullPx : 0,
                            }
                    }
                    transition={
                      animating
                        ? { duration: 0.32, ease: [0.22, 1, 0.36, 1] }
                        : { type: 'spring', stiffness: 280, damping: 26 }
                    }
                    className="relative flex min-h-[64px] min-w-[64px] flex-col items-center"
                  >
                    {/* Live circular gold progress arc for Brass Ring rotate OR Wax-Seal 450ms hold */}
                    {(dialAngle > 0 || holdProgress > 0) && !animating && (
                      <svg
                        viewBox="0 0 180 180"
                        className="pointer-events-none absolute -inset-3 h-[180px] w-[180px] -rotate-90"
                        fill="none"
                        aria-hidden="true"
                      >
                        <circle
                          cx="90"
                          cy="90"
                          r="84"
                          stroke="rgba(242,216,143,0.22)"
                          strokeWidth="2.5"
                        />
                        <circle
                          cx="90"
                          cy="90"
                          r="84"
                          stroke="#F2D88F"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeDasharray={527.8}
                          strokeDashoffset={
                            527.8 *
                            (1 - Math.max(holdProgress, Math.min(1, dialAngle / 65)))
                          }
                        />
                      </svg>
                    )}
                    {customMonogramUrl ? (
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
                          customMonogram={customMonogram}
                          customMonogramUrl={customMonogramUrl}
                        />
                      </div>
                    ) : (
                      <div className="relative flex items-center justify-center">
                        <BeveledWaxSeal
                          hostNames={hostNames}
                          color={resolvedSealColor}
                          accent={resolvedSealAccent}
                          customMonogram={customMonogram}
                          isRtl={isRtl}
                          size={openingStyle === 'bifold-doors' ? 120 : 126}
                        />
                      </div>
                    )}
                  </motion.div>
                  </div>
                </div>
              )}

            {/* Live tactile pull handle indicator for cord/latkan/scroll rituals (CR-26) */}
            {(openingStyle === 'toran-pull' ||
              openingStyle === 'latkan-ribbon-untie' ||
              openingStyle === 'royal-scroll') &&
              !animating && (
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-24 left-1/2 z-40 flex -translate-x-1/2 flex-col items-center gap-1"
                  animate={{ y: pullPx }}
                  transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                >
                  <span className="h-8 w-px bg-gradient-to-b from-transparent to-[#F2D88F]" />
                  <span className="h-3.5 w-3.5 rounded-full border border-[#F2D88F] bg-[#C8A24A]/65 shadow-[0_0_12px_rgba(242,216,143,0.45)]" />
                </motion.div>
              )}

            {/* Single High-Contrast Frosted Pill Gesture Hint (BUG-21 #10 — strictly synced to openingInteraction) */}
            <motion.span
              aria-hidden="true"
              animate={animating ? { opacity: 0 } : undefined}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className={`pointer-events-none fixed bottom-12 left-1/2 z-40 inline-flex -translate-x-1/2 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#F2D88F]/65 bg-[#0B0B0C]/88 px-4 py-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FAF6F0] shadow-xl backdrop-blur-md ${
                !animating ? 'zari-whisper-hint' : ''
              }`}
            >
              {gestureHint.kind === 'slide' && <MoveHorizontal className="h-3.5 w-3.5 shrink-0" />}
              {gestureHint.kind === 'pull' && <ArrowDown className="h-3.5 w-3.5 shrink-0" />}
              {openingStyle === 'blow-reveal' && <Wind className="h-3.5 w-3.5 shrink-0" />}
              {openingStyle === 'jaali-shadow-sweep' && <RotateCw className="h-3.5 w-3.5 shrink-0" />}
              <span>{gestureHint.label}</span>
            </motion.span>
            {/* Opt-in Skip Opening Pill — unmounts immediately as hero clears (~65%) so it never sits over SECS (BUG-34) */}
            {theme.experience.showSkipOpening && !openingCleared && !skipping && !isOpen && (
              <SkipOpeningPill
                onSkip={() => {
                  if (timerRef.current) window.clearTimeout(timerRef.current);
                  if (clearedTimerRef.current) window.clearTimeout(clearedTimerRef.current);
                  if (sealTimerRef.current) window.clearTimeout(sealTimerRef.current);
                  gsapTlRef.current?.kill();
                  gsapTlRef.current = null;
                  setSealDismissed(true);
                  if (prefersReduced) {
                    setAnimating(false);
                    setOpeningCleared(true);
                    onOpen();
                    return;
                  }
                  setOpeningCleared(true);
                  setSkipping(true);
                  timerRef.current = window.setTimeout(() => {
                    onOpen();
                  }, 150);
                }}
              />
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
