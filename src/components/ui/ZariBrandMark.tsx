'use client';

import Image from 'next/image';
import { DEFAULT_PORTAL_UI_CONFIG, type PortalUiConfig } from '@/lib/config/uiConfig';
import {
  ZariCrestInnerRingSvg,
  ZariCrestMonogramSvg,
  ZariCrestOuterRingSvg,
} from './ZariCrestLayers';

interface ZariBrandMarkProps {
  brand?: PortalUiConfig['brand'];
  variant?: 'hero' | 'compact';
  className?: string;
}

/**
 * Zari Logo Plaque (CR-29).
 * - Compact: matte obsidian circular badge for headers.
 * - Hero: plush matte deep burgundy velvet plaque (#3B0D19 → #290710) with
 *   micro-grain texture, counter-rotating outer lotus & inner filigree rings
 *   around a stationary serif "Z", and a clean golden resham thread weaving
 *   across the fixed-size glowing "ZARI" wordmark.
 */
export function ZariBrandMark({
  brand = DEFAULT_PORTAL_UI_CONFIG.brand,
  variant = 'hero',
  className = '',
}: ZariBrandMarkProps) {
  const isCompact = variant === 'compact';

  if (isCompact) {
    return (
      <span
        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full p-1 shadow-[0_4px_14px_rgba(11,11,12,0.28)] ${className}`}
        style={{
          backgroundColor: brand.plaqueBgHex,
          border: `1px solid ${brand.plaqueBorderHex}7A`,
        }}
      >
        <Image
          src={brand.crestSrc}
          alt={`${brand.name} — ${brand.parentCompany}`}
          width={32}
          height={32}
          unoptimized
          className="h-7 w-7 object-contain"
        />
      </span>
    );
  }

  return (
    <span
      role="img"
      aria-label={`${brand.name} — ${brand.parentCompany}`}
      className={`relative inline-flex h-48 w-48 shrink-0 flex-col items-center justify-center gap-1 overflow-hidden rounded-3xl border border-[#C8A24A]/35 p-3 shadow-[inset_0_2px_18px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(232,201,122,0.16),0_22px_54px_rgba(0,0,0,0.62)] sm:h-52 sm:w-52 ${className}`}
      style={{
        backgroundColor: '#3B0D19',
        backgroundImage:
          'radial-gradient(circle at 50% 42%, #471120 0%, #3B0D19 52%, #290710 100%)',
      }}
    >
      {/* Pure-SVG matte velvet micro-grain overlay (zero glossy sheen) */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07] mix-blend-soft-light"
      >
        <filter id="zariVelvetGrain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#zariVelvetGrain)" />
      </svg>

      {/* 3-Layer Counter-Rotating Concentric Crest */}
      <span className="relative z-10 flex h-36 w-36 items-center justify-center sm:h-40 sm:w-40">
        {/* Layer 1: Outer Lotus Mandala Ring — slow clockwise */}
        <ZariCrestOuterRingSvg className="absolute inset-0 h-full w-full motion-safe:animate-[spin_28s_linear_infinite]" />
        {/* Layer 2: Inner Filigree Ring — smooth counter-clockwise */}
        <ZariCrestInnerRingSvg className="absolute inset-0 h-full w-full motion-safe:animate-[spin_18s_linear_infinite_reverse]" />
        {/* Layer 3: Stationary Center Serif "Z" */}
        <ZariCrestMonogramSvg className="relative z-10 h-full w-full" />
      </span>

      {/* Fixed-Size Glowing ZARI Wordmark with Clean Woven Golden Resham Silk Thread */}
      <span className="relative z-10 inline-flex items-center justify-center px-3 py-0.5">
        {/* Behind-letter resham silk weave segments (passes under Z & R stems) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 144 30"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
          fill="none"
        >
          <defs>
            <linearGradient id="reshamSilkBack" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#9E7628" stopOpacity="0.25" />
              <stop offset="25%" stopColor="#E8C97A" stopOpacity="0.82" />
              <stop offset="75%" stopColor="#C8A24A" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#9E7628" stopOpacity="0.25" />
            </linearGradient>
          </defs>
          <path
            d="M 4 17 C 18 22, 30 9, 44 12"
            stroke="url(#reshamSilkBack)"
            strokeWidth="1.05"
            strokeLinecap="round"
          />
          <path
            d="M 76 19 C 90 10, 102 10, 114 19"
            stroke="url(#reshamSilkBack)"
            strokeWidth="1.05"
            strokeLinecap="round"
          />
        </svg>

        <span className="zari-wordmark-glow relative z-10 select-none font-serif text-sm font-medium tracking-[0.44em] sm:text-base">
          ZARI
        </span>

        {/* Over-letter resham silk weave segments (passes cleanly over A & I) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 144 30"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
          fill="none"
        >
          <defs>
            <linearGradient id="reshamSilkFront" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#C8A24A" stopOpacity="0.4" />
              <stop offset="45%" stopColor="#F5DE9B" stopOpacity="0.96" />
              <stop offset="100%" stopColor="#C8A24A" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          <path
            d="M 44 12 C 56 14, 65 21, 76 19"
            stroke="url(#reshamSilkFront)"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <path
            d="M 114 19 C 124 22, 132 13, 140 12"
            stroke="url(#reshamSilkFront)"
            strokeWidth="1.05"
            strokeLinecap="round"
          />
        </svg>
      </span>
    </span>
  );
}
