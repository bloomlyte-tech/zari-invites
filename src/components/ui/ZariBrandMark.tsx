'use client';

import Image from 'next/image';
import { DEFAULT_PORTAL_UI_CONFIG, type PortalUiConfig } from '@/lib/config/uiConfig';
import { ZariCrestMonogramSvg, ZariCrestRingSvg } from './ZariCrestLayers';

interface ZariBrandMarkProps {
  brand?: PortalUiConfig['brand'];
  variant?: 'hero' | 'compact';
  className?: string;
}

/**
 * Always-Obsidian Logo Plaque.
 * Compact uses the static gold crest SVG; Hero renders the EXACT lotus-mandala
 * filigree ring from public/brand/zari-crest.svg rotating smoothly around the
 * steady beveled "Z" monogram, plus a breathing/shimmering "ZARI" wordmark (BUG-07).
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
      className={`inline-flex h-48 w-48 shrink-0 flex-col items-center justify-center gap-1 overflow-hidden rounded-3xl p-3 shadow-[0_22px_50px_rgba(11,11,12,0.52)] sm:h-52 sm:w-52 ${className}`}
      style={{
        backgroundColor: brand.plaqueBgHex,
        border: `1px solid ${brand.plaqueBorderHex}80`,
        backgroundImage:
          'radial-gradient(circle at 50% 42%, rgba(200,162,74,0.16) 0%, rgba(11,11,12,0) 68%)',
      }}
    >
      <span className="relative flex h-36 w-36 items-center justify-center sm:h-40 sm:w-40">
        {/* Authentic Zari lotus-mandala filigree ring — slow continuous GPU spin */}
        <ZariCrestRingSvg className="absolute inset-0 h-full w-full motion-safe:animate-[spin_20s_linear_infinite]" />
        {/* Steady beveled "Z" monogram from the same master crest */}
        <ZariCrestMonogramSvg className="relative z-10 h-full w-full" />
      </span>

      <span className="zari-wordmark-breathe select-none font-serif text-sm font-medium tracking-[0.44em] text-[#F2D88F] sm:text-base">
        ZARI
      </span>
    </span>
  );
}
