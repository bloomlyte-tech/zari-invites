'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import type { OpeningDurationMs } from '@/types/invitation';
import { DEFAULT_OPENING_DURATION_MS, OPENING_DURATION_PRESETS } from '@/types/invitation';
import type { ThemeConfig } from '@/lib/themes/registry';
import type { Dictionary } from '@/lib/i18n';
import { PaperGrainOverlay } from '@/components/openings/PaperGrainOverlay';
import { BeveledWaxSeal } from '@/components/openings/BeveledWaxSeal';
import { resolveWaxSealOverride } from '@/components/openings/stationerySwatches';
import { SkipOpeningPill } from '@/components/invite/experience/GuestPocketDock';

interface GoldenCordPullOpeningProps {
  theme: ThemeConfig;
  openingDurationMs?: OpeningDurationMs | number;
  waxSealColor?: string;
  hostNames: string;
  isRtl: boolean;
  dict: Dictionary;
  isOpen: boolean;
  onOpen: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  prefersReduced: boolean;
  customMonogram?: string;
}

interface SparkParticle {
  x: number;
  y: number;
  vy: number;
  vx: number;
  len: number;
  alpha: number;
  size: number;
  hue: string;
}

const SPARK_COLORS = ['#FFF5CC', '#F2D88F', '#DFB962', '#C8A24A'];
const PARTICLE_COUNT = 52;
const PULL_THRESHOLD_PX = 52;

/**
 * CR-67: Opt-in Golden Cord-Pull interactive opening ritual.
 * - Full-bleed dark matte velvet stationery backdrop w/ PaperGrainOverlay & hairline gold frame
 * - Static non-animated flexbox centering for BeveledWaxSeal (supports #Hashtag & waxSealColor)
 * - Right-side braided gold silk cord + sculpted tassel (drag downward OR tap cord/seal)
 * - Beat 1 (0%–35%): cord draw + molten gold seal shimmer & permanent unmount (BUG-36 safe)
 * - Beat 2 (25%–85%): lightweight HTML5 Canvas sparkler-rain cascade (52 particles, 60fps)
 * - Beat 3 (40%–100%): smooth upward curtain-card reveal over live full-bleed HTML hero
 */
export function GoldenCordPullOpening({
  theme,
  openingDurationMs,
  waxSealColor,
  hostNames,
  isRtl,
  dict,
  isOpen,
  onOpen,
  soundEnabled,
  onToggleSound,
  prefersReduced,
  customMonogram,
}: GoldenCordPullOpeningProps) {
  const [phase, setPhase] = useState<'idle' | 'pulling' | 'revealing'>('idle');
  const [sealDismissed, setSealDismissed] = useState(false);
  const [skipCleared, setSkipCleared] = useState(false);
  const [skipping, setSkipping] = useState(false);
  const [sparkActive, setSparkActive] = useState(false);
  const [dragPx, setDragPx] = useState(0);
  const [isDraggingCord, setIsDraggingCord] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragStartYRef = useRef<number | null>(null);
  const didDragRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => clearAllTimers, [clearAllTimers]);

  const totalMs =
    typeof openingDurationMs === 'number' &&
    (OPENING_DURATION_PRESETS as readonly number[]).includes(openingDurationMs)
      ? openingDurationMs
      : DEFAULT_OPENING_DURATION_MS;

  const beat1EndMs = Math.round(totalMs * 0.35);    // Cord draw & seal release
  const sparkStartMs = Math.round(totalMs * 0.25);  // Gold sparkler-rain starts
  const sparkEndMs = Math.round(totalMs * 0.85);    // Gold sparkler-rain ends
  const revealStartMs = Math.round(totalMs * 0.4);  // Full-bleed lift begins
  const revealDurMs = totalMs - revealStartMs;      // 40% -> 100%
  const skipClearMs = Math.round(totalMs * 0.78);   // Clear Skip before countdown SECS

  // Lightweight 60fps gold sparkler-rain canvas cascade (52 particles max)
  useEffect(() => {
    if (!sparkActive || prefersReduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = Math.min(window.innerWidth, 430);
    const h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;

    const particles: SparkParticle[] = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: Math.random() * w,
      y: -Math.random() * h * 0.6,
      vy: 3.2 + Math.random() * 4.4,
      vx: (Math.random() - 0.5) * 0.7,
      len: 10 + Math.random() * 18,
      alpha: 0.45 + Math.random() * 0.5,
      size: 1.1 + Math.random() * 1.4,
      hue: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
    }));

    const startTime = performance.now();
    const duration = Math.max(400, sparkEndMs - sparkStartMs);

    const frame = (now: number) => {
      const elapsed = now - startTime;
      const fadeOut = elapsed > duration * 0.65 ? Math.max(0, 1 - (elapsed - duration * 0.65) / (duration * 0.35)) : 1;
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y > h + 20) {
          p.y = -18;
          p.x = Math.random() * w;
        }
        ctx.save();
        ctx.globalAlpha = p.alpha * fadeOut;
        ctx.strokeStyle = p.hue;
        ctx.lineWidth = p.size;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - p.len);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        ctx.fillStyle = '#FFF9E2';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (elapsed < duration) {
        rafRef.current = window.requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, w, h);
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(frame);
    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [prefersReduced, sparkActive, sparkEndMs, sparkStartMs]);

  const triggerOpen = useCallback(() => {
    if (phase !== 'idle' || skipping || isOpen) return;
    if (prefersReduced) {
      onOpen();
      return;
    }

    clearAllTimers();
    setDragPx(0);
    setPhase('pulling');

    // Start warm gold sparkler-rain cascade at 25%
    timersRef.current.push(
      window.setTimeout(() => setSparkActive(true), sparkStartMs)
    );

    // Permanently unmount seal once Beat 1 finishes at 35% (BUG-36 safe)
    timersRef.current.push(
      window.setTimeout(() => setSealDismissed(true), beat1EndMs)
    );

    // Begin Beat 3 smooth upward full-bleed reveal at 40%
    timersRef.current.push(
      window.setTimeout(() => setPhase('revealing'), revealStartMs)
    );

    // Hide SKIP OPENING cleanly at 78% before hero SECS
    timersRef.current.push(
      window.setTimeout(() => setSkipCleared(true), skipClearMs)
    );

    // Stop sparkler loop cleanly at 85%
    timersRef.current.push(
      window.setTimeout(() => setSparkActive(false), sparkEndMs)
    );

    // Unmount overlay completely at completion without reverting transforms (BUG-31 safe)
    timersRef.current.push(
      window.setTimeout(() => onOpen(), totalMs)
    );
  }, [
    phase,
    skipping,
    isOpen,
    prefersReduced,
    onOpen,
    clearAllTimers,
    sparkStartMs,
    beat1EndMs,
    revealStartMs,
    skipClearMs,
    sparkEndMs,
    totalMs,
  ]);

  const handleSkip = useCallback(() => {
    if (skipping || isOpen) return;
    clearAllTimers();
    setSealDismissed(true);
    setSkipCleared(true);
    setSparkActive(false);
    if (prefersReduced) {
      onOpen();
      return;
    }
    setSkipping(true);
    timersRef.current.push(window.setTimeout(() => onOpen(), 150));
  }, [skipping, isOpen, clearAllTimers, prefersReduced, onOpen]);

  const handleCordPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (phase !== 'idle' || skipping || isOpen) return;
    e.stopPropagation();
    dragStartYRef.current = e.clientY;
    didDragRef.current = false;
    setIsDraggingCord(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handleCordPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (dragStartYRef.current === null || phase !== 'idle') return;
    const rawDy = Math.max(0, e.clientY - dragStartYRef.current);
    // Elastic resistance as guest draws the braided cord downward
    const resisted = Math.min(132, rawDy * 0.85);
    if (rawDy > 8) didDragRef.current = true;
    setDragPx(resisted);
  };

  const handleCordPointerEnd = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (dragStartYRef.current === null) return;
    const rawDy = Math.max(0, e.clientY - dragStartYRef.current);
    dragStartYRef.current = null;
    setIsDraggingCord(false);
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (rawDy >= PULL_THRESHOLD_PX || !didDragRef.current) {
      triggerOpen();
    } else {
      setDragPx(0);
    }
  };

  if (prefersReduced || isOpen) return null;

  const { palette } = theme;
  const sealOverride = resolveWaxSealOverride(waxSealColor);
  const sealColor = sealOverride?.color ?? palette.sealBg;
  const sealAccent = sealOverride?.accent ?? '#F2D88F';
  const isPullingOrRevealing = phase === 'pulling' || phase === 'revealing';
  const isRevealing = phase === 'revealing';
  const cordShiftY = isPullingOrRevealing ? 132 : dragPx;

  return (
    <div
      dir="ltr"
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden ${
        skipping ? 'pointer-events-none opacity-0 transition-opacity duration-150' : 'opacity-100'
      }`}
      style={{ backgroundColor: isRevealing ? 'transparent' : palette.backdrop }}
    >
      {/* Sound toggle (hidden once opening starts — BUG-14B) */}
      {phase === 'idle' && (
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

      {/* Centered mobile-first stage directly above live HTML hero (opacity 1 underneath) */}
      <div className="relative h-[100dvh] w-full max-w-[430px] overflow-hidden shadow-2xl">
        {/* Lifting dark matte velvet stationery panel (Beat 3: 40% -> 100%) */}
        <div
          role="button"
          tabIndex={0}
          aria-label="Pull golden cord or tap to open invitation"
          onClick={() => triggerOpen()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              triggerOpen();
            }
          }}
          className="absolute inset-0 cursor-pointer overflow-hidden focus:outline-none"
          style={{
            background: `linear-gradient(168deg, ${palette.doorPrimary} 0%, ${palette.backdrop} 66%, #090607 100%)`,
            transform: isRevealing ? 'translate3d(0, -104%, 0)' : 'translate3d(0, 0, 0)',
            transition: isRevealing
              ? `transform ${revealDurMs}ms cubic-bezier(0.28, 0.08, 0.22, 1)`
              : 'none',
            willChange: 'transform',
            borderBottom: '2px solid rgba(200, 162, 74, 0.65)',
          }}
        >
          <PaperGrainOverlay surface="dark" opacity={0.055} />

          {/* Non-figurative hairline antique-gold double border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 rounded-2xl border border-[#C8A24A]/45"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-5 rounded-xl border border-[#F2D88F]/20"
          />

          {/* Subtle top-left corner geometric diamond accent */}
          <svg
            aria-hidden="true"
            viewBox="0 0 80 80"
            className="pointer-events-none absolute left-6 top-6 h-12 w-12 opacity-45"
            fill="none"
          >
            <path d="M4 4 H40 M4 4 V40" stroke="#C8A24A" strokeWidth="1.1" />
            <rect x="8" y="8" width="12" height="12" transform="rotate(45 14 14)" stroke="#F2D88F" strokeWidth="0.8" />
          </svg>

          {/* Static non-animated flexbox centering wrapper for wax seal (BUG-37a safe) */}
          {!sealDismissed && !skipping && (
            <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
              <div
                className="relative flex items-center justify-center"
                style={{
                  transform: isPullingOrRevealing
                    ? 'translate3d(0, -14px, 0) scale(0.9)'
                    : 'translate3d(0, 0, 0) scale(1)',
                  opacity: isPullingOrRevealing ? 0 : 1,
                  transition: isPullingOrRevealing
                    ? `transform ${beat1EndMs}ms cubic-bezier(0.4, 0, 0.2, 1), opacity ${Math.round(beat1EndMs * 0.62)}ms ease-in ${Math.round(beat1EndMs * 0.36)}ms`
                    : 'none',
                  willChange: 'transform, opacity',
                }}
              >
                {phase === 'idle' && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[-12px] animate-ping rounded-full border border-[#F2D88F]/45"
                    style={{ animationDuration: '2.8s' }}
                  />
                )}
                <BeveledWaxSeal
                  hostNames={hostNames}
                  color={sealColor}
                  accent={sealAccent}
                  customMonogram={customMonogram}
                  isRtl={isRtl}
                  size={118}
                />
                {isPullingOrRevealing && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full"
                    style={{
                      background:
                        'radial-gradient(circle at 38% 32%, rgba(255,244,196,0.92) 0%, rgba(200,162,74,0.65) 48%, transparent 100%)',
                      mixBlendMode: 'screen',
                    }}
                  />
                )}
              </div>
            </div>
          )}

          {/* Braided Gold Silk Cord + Sculpted Tassel (~18% from right edge) */}
          <button
            type="button"
            aria-label={dict.openingPullCordHint}
            onClick={(e) => {
              e.stopPropagation();
              if (!didDragRef.current) triggerOpen();
            }}
            onPointerDown={handleCordPointerDown}
            onPointerMove={handleCordPointerMove}
            onPointerUp={handleCordPointerEnd}
            onPointerCancel={handleCordPointerEnd}
            className={`absolute top-0 z-40 flex w-14 touch-none cursor-grab flex-col items-center focus:outline-none active:cursor-grabbing ${
              phase === 'idle' && dragPx === 0 ? 'animate-[zariCordSway_4.2s_ease-in-out_infinite]' : ''
            }`}
            style={{
              right: '13%',
              transformOrigin: '50% 0%',
              transform: `translate3d(0, ${cordShiftY}px, 0)`,
              transition:
                isDraggingCord
                  ? 'none'
                  : isPullingOrRevealing
                    ? `transform ${beat1EndMs}ms cubic-bezier(0.32, 0.08, 0.24, 1)`
                    : 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
              willChange: 'transform',
            }}
          >
            {/* Braided cord segment */}
            <svg
              aria-hidden="true"
              viewBox="0 0 64 420"
              className="h-[340px] w-14 drop-shadow-[0_6px_14px_rgba(0,0,0,0.5)] sm:h-[380px]"
              fill="none"
            >
              <defs>
                <linearGradient id="zari-braid-gold" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#8F6B24" />
                  <stop offset="32%" stopColor="#F5DD90" />
                  <stop offset="68%" stopColor="#C8A24A" />
                  <stop offset="100%" stopColor="#7C5819" />
                </linearGradient>
              </defs>
              {/* Double-helix braided silk cord */}
              <path
                d="M32 -120 V290"
                stroke="#6E4E15"
                strokeWidth="7"
              />
              <path
                d="M32 -120 V290"
                stroke="url(#zari-braid-gold)"
                strokeWidth="5"
                strokeDasharray="10 6"
                strokeLinecap="round"
              />
              <path
                d="M32 -112 V290"
                stroke="#FFF0B8"
                strokeWidth="2.2"
                strokeDasharray="4 12"
                strokeLinecap="round"
                opacity="0.85"
              />
              {/* Top braided knot & pearl bead */}
              <circle cx="32" cy="296" r="9.5" fill="url(#zari-braid-gold)" stroke="#FFF2BE" strokeWidth="1.2" />
              <circle cx="32" cy="312" r="6" fill="#C8A24A" stroke="#F5DD90" strokeWidth="1" />
              {/* Sculpted bell cap */}
              <path
                d="M16 340 Q32 312 48 340 Z"
                fill="url(#zari-braid-gold)"
                stroke="#FFF2BE"
                strokeWidth="1.2"
              />
              <rect x="15" y="338" width="34" height="5" rx="2.5" fill="#F5DD90" />
              {/* Layered hanging gold silk tassel fringe */}
              {[18, 22, 26, 30, 34, 38, 42, 46].map((x, idx) => (
                <g key={x}>
                  <line
                    x1={x}
                    y1="343"
                    x2={x + (idx - 3.5) * 0.7}
                    y2={idx === 3 || idx === 4 ? 404 : idx === 2 || idx === 5 ? 396 : 386}
                    stroke={idx % 2 === 0 ? '#F2D88F' : '#C8A24A'}
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle
                    cx={x + (idx - 3.5) * 0.7}
                    cy={idx === 3 || idx === 4 ? 408 : idx === 2 || idx === 5 ? 400 : 390}
                    r="2.4"
                    fill={idx === 3 || idx === 4 ? '#FFF8DC' : '#D8B25E'}
                  />
                </g>
              ))}
            </svg>
          </button>

          {/* Compact gesture cue near bottom (idle only) */}
          {phase === 'idle' && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-14 left-1/2 z-40 inline-flex -translate-x-1/2 items-center justify-center whitespace-nowrap rounded-full border border-[#F2D88F]/45 bg-[#0B0B0C]/78 px-4 py-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FAF6F0] shadow-xl backdrop-blur-md"
            >
              {dict.openingPullCordHint}
            </span>
          )}
        </div>

        {/* Beat 2: Warm Gold Sparkler-Rain Canvas Cascade (25% -> 85%) */}
        {sparkActive && (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-50 h-full w-full"
          />
        )}

        {/* Opt-in Skip Opening — cleared at 78% before hero SECS */}
        {theme.experience.showSkipOpening && !skipCleared && !skipping && (
          <SkipOpeningPill onSkip={handleSkip} />
        )}
      </div>
    </div>
  );
}
