'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import confetti from 'canvas-confetti';
import type { OpeningDurationMs } from '@/types/invitation';
import { DEFAULT_OPENING_DURATION_MS, OPENING_DURATION_PRESETS } from '@/types/invitation';
import type { EnvelopeArtwork, ThemeConfig } from '@/lib/themes/registry';
import type { Dictionary } from '@/lib/i18n';
import { BeveledWaxSeal } from '@/components/openings/BeveledWaxSeal';
import { resolveWaxSealOverride } from '@/components/openings/stationerySwatches';
import { SkipOpeningPill } from '@/components/invite/experience/GuestPocketDock';

interface FoilEnvelopeOpeningProps {
  artwork: EnvelopeArtwork;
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
  onAssetError: () => void;
}

const TOP_FLAP_CLIP = 'polygon(0 0, 100% 0, 50% 50%)';
const LOWER_POCKET_CLIP = 'polygon(0 0, 50% 50%, 100% 0, 100% 100%, 0 100%)';

/**
 * CR-63: Isolated GPU-composited dual-layer gilded foil envelope opening.
 * Uses pixel-locked `base.webp` + `gilded.webp` sliced strictly along the
 * center flap seam (50%, 50%) with a Beat 1 radial molten-gold sweep and
 * Beat 2 full-bleed vertical parting directly over the live HTML hero.
 */
export function FoilEnvelopeOpening({
  artwork,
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
  onAssetError,
}: FoilEnvelopeOpeningProps) {
  const [phase, setPhase] = useState<'idle' | 'gilding' | 'parting'>('idle');
  const [sealDismissed, setSealDismissed] = useState(false);
  const [skipCleared, setSkipCleared] = useState(false);
  const [skipping, setSkipping] = useState(false);

  const timersRef = useRef<number[]>([]);
  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  const effectiveDurationMs =
    typeof openingDurationMs === 'number' &&
    (OPENING_DURATION_PRESETS as readonly number[]).includes(openingDurationMs)
      ? openingDurationMs
      : DEFAULT_OPENING_DURATION_MS;

  const beat1Ms = Math.round(effectiveDurationMs * 0.38); // 0% -> 38%: molten gold sweep + seal release
  const beat2Ms = Math.round(effectiveDurationMs * 0.57); // 38% -> 95%: full-bleed parting
  const skipClearMs = Math.round(effectiveDurationMs * 0.78); // Hide Skip at 78% before SECS clears

  // Preload both plates eagerly so Beat 1 foil sweep never pops blank
  useEffect(() => {
    if (typeof window === 'undefined' || prefersReduced || isOpen) return;
    let cancelled = false;
    const baseImg = new window.Image();
    const gildedImg = new window.Image();
    const handleErr = () => {
      if (!cancelled) onAssetError();
    };
    baseImg.onerror = handleErr;
    gildedImg.onerror = handleErr;
    baseImg.src = artwork.base;
    gildedImg.src = artwork.gilded;
    return () => {
      cancelled = true;
      baseImg.onerror = null;
      gildedImg.onerror = null;
    };
  }, [artwork.base, artwork.gilded, isOpen, onAssetError, prefersReduced]);

  useEffect(() => clearAllTimers, [clearAllTimers]);

  const handleOpen = useCallback(() => {
    if (phase !== 'idle' || skipping || isOpen) return;
    if (prefersReduced) {
      onOpen();
      return;
    }

    clearAllTimers();
    setPhase('gilding');

    try {
      confetti({
        particleCount: 28,
        spread: 56,
        origin: { y: 0.5 },
        colors: theme.confettiColors,
        disableForReducedMotion: true,
        scalar: 0.85,
      });
    } catch {
      // Ignore restricted webviews
    }

    // Start Beat 2 parting & permanently unmount seal at 38%
    timersRef.current.push(
      window.setTimeout(() => {
        setSealDismissed(true);
        setPhase('parting');
      }, beat1Ms)
    );

    // Hide SKIP OPENING cleanly at 78%
    timersRef.current.push(
      window.setTimeout(() => {
        setSkipCleared(true);
      }, skipClearMs)
    );

    // Unmount overlay completely at completion without reverting transforms (BUG-31 safe)
    timersRef.current.push(
      window.setTimeout(() => {
        onOpen();
      }, effectiveDurationMs)
    );
  }, [
    phase,
    skipping,
    isOpen,
    prefersReduced,
    onOpen,
    clearAllTimers,
    theme.confettiColors,
    beat1Ms,
    skipClearMs,
    effectiveDurationMs,
  ]);

  const handleSkip = useCallback(() => {
    if (skipping || isOpen) return;
    clearAllTimers();
    setSealDismissed(true);
    setSkipCleared(true);
    if (prefersReduced) {
      onOpen();
      return;
    }
    setSkipping(true);
    timersRef.current.push(
      window.setTimeout(() => {
        onOpen();
      }, 150)
    );
  }, [skipping, isOpen, clearAllTimers, prefersReduced, onOpen]);

  // Bypass immediately under reduced motion or once opened (unmounts cleanly so Replay resets fresh)
  if (prefersReduced || isOpen) return null;

  const sealOverride = resolveWaxSealOverride(waxSealColor);
  const sealColor = sealOverride?.color ?? artwork.sealHex;
  const sealAccent = sealOverride?.accent ?? '#F2D88F';
  const isGilded = phase === 'gilding' || phase === 'parting';
  const isParting = phase === 'parting';

  const foilMaskStyle: React.CSSProperties = {
    clipPath: isGilded ? 'circle(150% at 50% 50%)' : 'circle(0% at 50% 50%)',
    transition: isGilded
      ? `clip-path ${beat1Ms}ms cubic-bezier(0.32, 0.08, 0.24, 1)`
      : 'none',
    willChange: 'clip-path',
  };

  const renderDualPlates = () => (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={artwork.base}
        alt=""
        aria-hidden="true"
        draggable={false}
        loading="eager"
        decoding="sync"
        onError={onAssetError}
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={artwork.gilded}
        alt=""
        aria-hidden="true"
        draggable={false}
        loading="eager"
        decoding="sync"
        onError={onAssetError}
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
        style={foilMaskStyle}
      />
    </>
  );

  return (
    <div
      dir="ltr"
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden ${
        skipping ? 'pointer-events-none opacity-0 transition-opacity duration-150' : 'opacity-100'
      }`}
      style={{ backgroundColor: isParting ? 'transparent' : theme.palette.backdrop }}
    >
      {/* Sound toggle (strictly hidden once animation begins — BUG-14B) */}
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

      {/* Full-bleed mobile-first stage directly over live HTML hero (opacity 1 underneath) */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Tap to break seal and open invitation"
        onClick={handleOpen}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleOpen();
          }
        }}
        className="relative h-[100dvh] w-full max-w-[430px] cursor-pointer overflow-hidden shadow-2xl focus:outline-none"
      >
        {/* Slice 1: Lower Pocket — glides downward off viewport during Beat 2 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            clipPath: LOWER_POCKET_CLIP,
            transform: isParting ? 'translate3d(0, 105%, 0) scale(1.02)' : 'translate3d(0, 0, 0)',
            opacity: isParting ? 0.94 : 1,
            transition: isParting
              ? `transform ${beat2Ms}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${beat2Ms}ms ease-out`
              : 'none',
            willChange: 'transform, opacity',
          }}
        >
          {renderDualPlates()}
        </div>

        {/* Slice 2: Top Flap — glides upward off viewport during Beat 2 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            clipPath: TOP_FLAP_CLIP,
            transform: isParting ? 'translate3d(0, -105%, 0) scale(1.02)' : 'translate3d(0, 0, 0)',
            opacity: isParting ? 0.94 : 1,
            transition: isParting
              ? `transform ${beat2Ms}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${beat2Ms}ms ease-out`
              : 'none',
            willChange: 'transform, opacity',
          }}
        >
          {renderDualPlates()}
          {/* Hairline sunlit bevel catching the flap seam */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <polyline
              points="0,0 50,50 100,0"
              fill="none"
              stroke={isGilded ? 'rgba(242,216,143,0.68)' : 'rgba(255,248,228,0.22)'}
              strokeWidth="0.35"
            />
          </svg>
        </div>

        {/* Center Beveled Wax Seal — molten gold shimmer on Beat 1, unmounted post-release (BUG-36) */}
        {!sealDismissed && !skipping && (
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 z-40 -translate-x-1/2 -translate-y-1/2"
            style={{
              transform: isGilded
                ? 'translate(-50%, -50%) translate3d(0, -12px, 0) scale(0.92)'
                : 'translate(-50%, -50%) scale(1)',
              opacity: isGilded ? 0 : 1,
              transition: isGilded
                ? `transform ${beat1Ms}ms cubic-bezier(0.4, 0, 0.2, 1), opacity ${Math.round(beat1Ms * 0.65)}ms ease-in ${Math.round(beat1Ms * 0.35)}ms`
                : 'none',
              willChange: 'transform, opacity',
            }}
          >
            {phase === 'idle' && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-[-12px] rounded-full border border-[#F2D88F]/55 animate-ping"
                style={{ animationDuration: '2.8s' }}
              />
            )}
            <div className="relative flex items-center justify-center">
              <BeveledWaxSeal
                hostNames={hostNames}
                color={sealColor}
                accent={sealAccent}
                customMonogram={customMonogram}
                isRtl={isRtl}
                size={112}
              />
              {/* Gleaming molten-gold sweep over the wax seal as foil expands */}
              {isGilded && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle at 38% 32%, rgba(255,244,196,0.92) 0%, rgba(200,162,74,0.68) 46%, rgba(143,107,36,0.22) 100%)',
                    mixBlendMode: 'screen',
                  }}
                />
              )}
            </div>
          </div>
        )}

        {/* Subtle TAP TO BREAK SEAL pill (idle only) */}
        {phase === 'idle' && (
          <span
            aria-hidden="true"
            className="pointer-events-none fixed bottom-12 left-1/2 z-40 inline-flex -translate-x-1/2 items-center justify-center whitespace-nowrap rounded-full border border-[#F2D88F]/45 bg-[#0B0B0C]/78 px-4 py-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FAF6F0] shadow-xl backdrop-blur-md"
          >
            TAP TO BREAK SEAL
          </span>
        )}

        {/* Opt-in Skip Opening — cleared at 78% before hero SECS */}
        {theme.experience.showSkipOpening && !skipCleared && !skipping && (
          <SkipOpeningPill onSkip={handleSkip} />
        )}
      </div>
    </div>
  );
}
