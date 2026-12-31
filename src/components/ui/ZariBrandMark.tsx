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
 * Compact uses the static gold crest SVG; Hero renders a razor-sharp Retina/4K
 * continuously rotating antique-gold filigree mandala ring around a steady "Z"
 * monogram and spaced "ZARI" wordmark (CR-22), respecting prefers-reduced-motion.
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

  const petals = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

  return (
    <span
      role="img"
      aria-label={`${brand.name} — ${brand.parentCompany}`}
      className={`inline-flex h-48 w-48 shrink-0 flex-col items-center justify-center gap-1.5 overflow-hidden rounded-3xl p-4 shadow-[0_22px_50px_rgba(11,11,12,0.52)] sm:h-52 sm:w-52 ${className}`}
      style={{
        backgroundColor: brand.plaqueBgHex,
        border: `1px solid ${brand.plaqueBorderHex}80`,
        backgroundImage:
          'radial-gradient(circle at 50% 42%, rgba(200,162,74,0.14) 0%, rgba(11,11,12,0) 68%)',
      }}
    >
      <span className="relative flex h-32 w-32 items-center justify-center sm:h-36 sm:w-36">
        {/* Continuously rotating filigree mandala outer ring (GPU transform, reduced-motion safe) */}
        <svg
          viewBox="0 0 160 160"
          className="absolute inset-0 h-full w-full motion-safe:animate-[spin_18s_linear_infinite]"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="zari-hero-gold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F2D88F" />
              <stop offset="52%" stopColor="#C8A24A" />
              <stop offset="100%" stopColor="#8F6B24" />
            </linearGradient>
          </defs>
          <circle cx="80" cy="80" r="74" stroke="url(#zari-hero-gold)" strokeWidth="1.2" opacity="0.88" />
          <circle
            cx="80"
            cy="80"
            r="67"
            stroke="url(#zari-hero-gold)"
            strokeWidth="1.4"
            strokeDasharray="1.8 6.2"
            strokeLinecap="round"
            opacity="0.82"
          />
          {petals.map((deg) => (
            <g key={deg} transform={`rotate(${deg} 80 80)`}>
              <path
                d="M80 9 C84 16 84 22 80 26 C76 22 76 16 80 9 Z"
                stroke="url(#zari-hero-gold)"
                strokeWidth="1.1"
                fill="rgba(242,216,143,0.12)"
              />
              <circle cx="80" cy="31" r="1.3" fill="#F2D88F" opacity="0.85" />
            </g>
          ))}
        </svg>

        {/* Steady inner antique-gold bezel & crisp centered "Z" monogram */}
        <svg viewBox="0 0 120 120" className="relative z-10 h-20 w-20 sm:h-[88px] sm:w-[88px]" fill="none" aria-hidden="true">
          <circle cx="60" cy="60" r="50" stroke="#C8A24A" strokeWidth="1.2" opacity="0.7" />
          <circle cx="60" cy="60" r="44" stroke="#F2D88F" strokeWidth="0.6" opacity="0.45" />
          <text
            x="60"
            y="77"
            textAnchor="middle"
            fontFamily="var(--font-cormorant), Georgia, serif"
            fontSize="58"
            fontWeight="500"
            fill="url(#zari-hero-gold)"
          >
            Z
          </text>
        </svg>
      </span>

      <span className="select-none font-serif text-sm font-medium tracking-[0.42em] text-[#F2D88F] sm:text-base">
        ZARI
      </span>
    </span>
  );
}
