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
 * Zari Logo Plaque (CR-29 / CR-31).
 * - Compact: matte deep burgundy circular badge (#3B0D19) with antique-gold crest.
 * - Hero: plush matte deep burgundy velvet plaque (#3B0D19 → #290710) with
 *   micro-grain texture, counter-rotating outer lotus & inner filigree rings
 *   around a stationary serif "Z", and a larger fixed-size glowing "ZARI"
 *   wordmark woven with a clean golden resham silk thread.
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
        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#C8A24A]/40 p-1 shadow-[inset_0_1px_4px_rgba(0,0,0,0.4),0_4px_14px_rgba(11,11,12,0.34)] ${className}`}
        style={{
          backgroundColor: '#3B0D19',
          backgroundImage: 'radial-gradient(circle at 50% 42%, #471120 0%, #3B0D19 60%, #290710 100%)',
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
      className={`relative inline-flex h-48 w-48 shrink-0 flex-col items-center justify-center gap-0.5 overflow-hidden rounded-3xl border border-[#C8A24A]/35 px-3 py-2.5 shadow-[inset_0_2px_18px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(232,201,122,0.16),0_22px_54px_rgba(0,0,0,0.62)] sm:h-52 sm:w-52 ${className}`}
      style={{
        backgroundColor: '#3B0D19',
        backgroundImage:
          'radial-gradient(circle at 50% 40%, #471120 0%, #3B0D19 54%, #290710 100%)',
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

      {/* Soft diagonal satin sheen sweep (~9s, GPU-only, reduced-motion safe) */}
      <span aria-hidden="true" className="zari-plaque-sheen pointer-events-none z-20" />

      {/* 3-Layer Counter-Rotating Concentric Crest */}
      <span className="relative z-10 -mb-1 flex h-[126px] w-[126px] items-center justify-center sm:h-[136px] sm:w-[136px]">
        {/* Layer 1: Outer Lotus Mandala Ring — slow clockwise */}
        <ZariCrestOuterRingSvg className="absolute inset-0 h-full w-full motion-safe:animate-[spin_28s_linear_infinite]" />
        {/* Layer 2: Inner Filigree Ring — smooth counter-clockwise */}
        <ZariCrestInnerRingSvg className="absolute inset-0 h-full w-full motion-safe:animate-[spin_18s_linear_infinite_reverse]" />
        {/* Layer 3: Stationary Center Serif "Z" */}
        <ZariCrestMonogramSvg className="relative z-10 h-full w-full" />
      </span>

      {/* Enlarged Fixed-Size Glowing ZARI Wordmark with Proportional Resham Thread */}
      <span className="relative z-10 inline-flex items-center justify-center px-3">
        {/* Behind-letter resham silk weave segments (passes under Z & R stems) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 184 42"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
          fill="none"
        >
          <defs>
            <linearGradient id="reshamSilkBack" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#9E7628" stopOpacity="0.22" />
              <stop offset="28%" stopColor="#E8C97A" stopOpacity="0.82" />
              <stop offset="72%" stopColor="#C8A24A" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#9E7628" stopOpacity="0.22" />
            </linearGradient>
          </defs>
          <path
            d="M 4 24 C 22 32, 38 12, 56 16"
            stroke="url(#reshamSilkBack)"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <path
            d="M 96 28 C 114 14, 130 14, 146 27"
            stroke="url(#reshamSilkBack)"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        </svg>

        <span className="zari-wordmark-glow relative z-10 select-none font-serif text-[28px] font-medium leading-none tracking-[0.26em] sm:text-[32px]">
          ZARI
        </span>

        {/* Over-letter resham silk weave segments (passes cleanly over A & I) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 184 42"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
          fill="none"
        >
          <defs>
            <linearGradient id="reshamSilkFront" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#C8A24A" stopOpacity="0.38" />
              <stop offset="48%" stopColor="#F5DE9B" stopOpacity="0.96" />
              <stop offset="100%" stopColor="#C8A24A" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          <path
            d="M 56 16 C 72 19, 82 30, 96 28"
            stroke="url(#reshamSilkFront)"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <path
            d="M 146 27 C 158 31, 169 19, 180 17"
            stroke="url(#reshamSilkFront)"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        </svg>
      </span>
    </span>
  );
}
