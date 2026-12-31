'use client';

import Image from 'next/image';
import { DEFAULT_PORTAL_UI_CONFIG, type PortalUiConfig } from '@/lib/config/uiConfig';

interface ZariBrandMarkProps {
  brand?: PortalUiConfig['brand'];
  variant?: 'hero' | 'compact';
  className?: string;
}

/**
 * Always-Obsidian Logo Plaque.
 * Renders the gold crest inside a refined Matte Obsidian Black (#0B0B0C)
 * medallion plaque with a hairline antique-gold ring in BOTH Light and Dark modes.
 */
export function ZariBrandMark({
  brand = DEFAULT_PORTAL_UI_CONFIG.brand,
  variant = 'hero',
  className = '',
}: ZariBrandMarkProps) {
  const isCompact = variant === 'compact';

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden ${
        isCompact
          ? 'h-9 w-9 rounded-full p-1 shadow-[0_4px_14px_rgba(11,11,12,0.28)]'
          : 'rounded-2xl p-2 shadow-[0_22px_50px_rgba(11,11,12,0.42)]'
      } ${className}`}
      style={{
        backgroundColor: brand.plaqueBgHex,
        border: `1px solid ${brand.plaqueBorderHex}7A`,
      }}
    >
      <Image
        src={isCompact ? brand.crestSrc : brand.logoSrc}
        alt={`${brand.name} — ${brand.parentCompany}`}
        width={isCompact ? 32 : 220}
        height={isCompact ? 32 : 220}
        priority={!isCompact}
        unoptimized
        className={isCompact ? 'h-7 w-7 object-contain' : 'h-auto w-44 select-none sm:w-52'}
      />
    </span>
  );
}
