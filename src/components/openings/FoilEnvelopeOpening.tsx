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

// CR-64: Give FoilEnvelopeOpening a ~1.32x slower ceremonial playback so default 3000ms -> ~3960ms (~4.0s).
const CEREMONY_PACING_MULTIPLIER = 1.32;

/**
 * CR-63 / BUG-37 / CR-64: Isolated GPU-composited dual-layer gilded foil envelope opening.
 * Uses pixel-locked `base.webp` + `gilded.webp` sliced strictly along the center flap seam:
 * - Static non-animated flexbox centering wrapper prevents double-translate seal shift (BUG-37a)
 * - Theme-matched cotton-paper placeholder background eliminates dark flash during decode (BUG-37b)
 * - Beat 1 (0% -> 38%): radial molten-gold foil sweep + seal shimmer/release
 * - Brief gilded hold (38% -> 44%): savor the stamped antique-gold artwork
 * - Beat 2 (44% -> 100%): true 3D hinged top flap (rotateX 0 -> 128deg, top edge origin) + pocket glide down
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
  const [baseLoaded, setBaseLoaded] = useState(false);

  const timersRef = useRef<number[]>([]);
  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  const basePresetMs =
    typeof openingDurationMs === 'number' &&
    (OPENING_DURATION_PRESETS as readonly number[]).includes(openingDurationMs)
      ? openingDurationMs
      : DEFAULT_OPENING_DURATION_MS;

  // Scaled proportionally for all presets (default 3000 -> ~3960ms)
  const totalMs = Math.round(basePresetMs * CEREMONY_PACING_MULTIPLIER);
  const beat1Ms = Math.round(totalMs * 0.38);       // ~1505ms on default: molten gold sweep + seal release
  const partingStartMs = Math.round(totalMs * 0.44); // ~1742ms on default: includes ~238ms gilded pause beat
  const beat2Ms = totalMs - partingStartMs;          // ~2218ms on default: 3D flap hinge + pocket glide
  const skipClearMs = Math.round(totalMs * 0.78);    // ~3089ms on default: hide Skip before hero SECS clears

  // Preload both plates eagerly so Beat 1 foil sweep never pops blank
  useEffect(() => {
    if (typeof window === 'undefined' || prefersReduced || isOpen) return;
    let cancelled = false;
    const baseImg = new window.Image();
    const gildedImg = new window.Image();
    baseImg.onload = () => {
      if (!cancelled) setBaseLoaded(true);
    };
    const handleErr = () => {
      if (!cancelled) onAssetError();
    };
    baseImg.onerror = handleErr;
    gildedImg.onerror = handleErr;
    baseImg.src = artwork.base;
    gildedImg.src = artwork.gilded;
    return () => {
      cancelled = true;
      baseImg.onload = null;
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

    // Permanently unmount seal once Beat 1 exit finishes (BUG-36 safe)
    timersRef.current.push(
      window.setTimeout(() => {
        setSealDismissed(true);
      }, beat1Ms)
    );

    // Start Beat 2 (3D flap hinge + lower pocket glide) after brief gilded hold beat
    timersRef.current.push(
      window.setTimeout(() => {
        setPhase('parting');
      }, partingStartMs)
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
      }, totalMs)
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
    partingStartMs,
    skipClearMs,
    totalMs,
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
  const paperFallback = artwork.placeholderBg ?? theme.palette.surfaceAlt;
  const sealCenterY = artwork.sealCenterY ?? 50;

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
        onLoad={() => setBaseLoaded(true)}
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
      style={{ backgroundColor: isParting ? 'transparent' : paperFallback }}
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
        style={{ backgroundColor: isParting ? 'transparent' : paperFallback }}
      >
        {/* Slice 1: Lower Pocket — glides smoothly downward off viewport during Beat 2 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            clipPath: LOWER_POCKET_CLIP,
            backgroundColor: paperFallback,
            transform: isParting ? 'translate3d(0, 105%, 0)' : 'translate3d(0, 0, 0)',
            opacity: isParting ? 0.92 : 1,
            transition: isParting
              ? `transform ${beat2Ms}ms cubic-bezier(0.28, 0.08, 0.22, 1), opacity ${Math.round(beat2Ms * 0.95)}ms ease-out`
              : 'none',
            willChange: 'transform, opacity',
          }}
        >
          {renderDualPlates()}
        </div>

        {/* Slice 2: True 3D Hinged Top Flap (perspective 1400px, top-edge hinge rotateX 0 -> 128deg) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            perspective: '1400px',
            perspectiveOrigin: '50% 0%',
          }}
        >
          <div
            className="absolute inset-0"
            style={{
              clipPath: TOP_FLAP_CLIP,
              backgroundColor: paperFallback,
              transformOrigin: '50% 0%',
              transform: isParting ? 'rotateX(128deg)' : 'rotateX(0deg)',
              filter: isParting ? 'brightness(0.82)' : 'brightness(1)',
              opacity: isParting ? 0 : 1,
              transition: isParting
                ? `transform ${beat2Ms}ms cubic-bezier(0.28, 0.08, 0.22, 1), filter ${Math.round(beat2Ms * 0.7)}ms ease-in-out, opacity ${Math.round(beat2Ms * 0.42)}ms ease-in ${Math.round(beat2Ms * 0.56)}ms`
                : 'none',
              willChange: 'transform, opacity, filter',
            }}
          >
            {renderDualPlates()}
            {/* Hairline sunlit bevel shown only once base.webp has decoded (BUG-37b: zero bare V-line flash) */}
            {baseLoaded && (
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <polyline
                  points="0,0 50,50 100,0"
                  fill="none"
                  stroke={isGilded ? 'rgba(242,216,143,0.62)' : 'rgba(255,248,228,0.18)'}
                  strokeWidth="0.3"
                />
              </svg>
            )}
          </div>
        </div>

        {/* BUG-37a: Static non-animated flexbox centering wrapper (zero translate collision with scale/y) */}
        {!sealDismissed && !skipping && (
          <div
            className="pointer-events-none absolute inset-x-0 z-40 flex items-center justify-center"
            style={{ top: `${sealCenterY}%`, height: 0 }}
          >
            <div
              className="relative flex items-center justify-center"
              style={{
                transform: isGilded
                  ? 'translate3d(0, -14px, 0) scale(0.9)'
                  : 'translate3d(0, 0, 0) scale(1)',
                opacity: isGilded ? 0 : 1,
                transition: isGilded
                  ? `transform ${beat1Ms}ms cubic-bezier(0.4, 0, 0.2, 1), opacity ${Math.round(beat1Ms * 0.62)}ms ease-in ${Math.round(beat1Ms * 0.36)}ms`
                  : 'none',
                willChange: 'transform, opacity',
              }}
            >
              {phase === 'idle' && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[-12px] animate-ping rounded-full border border-[#F2D88F]/55"
                  style={{ animationDuration: '2.8s' }}
                />
              )}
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
