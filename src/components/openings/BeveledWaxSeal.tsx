'use client';

import { useId } from 'react';
import { firstGrapheme, takeGraphemes } from '@/lib/text/grapheme';

interface BeveledWaxSealProps {
  hostNames: string;
  /** Primary wax body color (e.g. burgundy, antique gold, emerald, terracotta, champagne). */
  color: string;
  /** Embossed metallic accent for ring & initials. */
  accent?: string;
  customMonogram?: string;
  isRtl?: boolean;
  size?: number;
  className?: string;
}

function deriveInitials(hostNames: string, customMonogram?: string): string {
  const custom = customMonogram?.trim();
  if (custom) return takeGraphemes(custom, 3).toUpperCase();
  const parts = hostNames.split(/[\s&,+]+/).filter((p) => p.length > 0 && p.toLowerCase() !== 'and');
  if (parts.length >= 2) {
    return `${firstGrapheme(parts[0])}${firstGrapheme(parts[1])}`.toUpperCase();
  }
  return takeGraphemes(hostNames.trim() || 'Z', 2).toUpperCase();
}

/**
 * CR-54: Organic hand-poured 3D beveled wax seal inline SVG.
 * - Slightly irregular scalloped outer wax silhouette
 * - Recessed inner rim + top-left specular highlight gradient
 * - Multi-layer soft contact shadow
 * - Strictly non-figurative geometric ring emblem (zero figurative motifs)
 * - Supports RTL Arabic/Urdu monogram letters cleanly
 */
export function BeveledWaxSeal({
  hostNames,
  color,
  accent = '#F2D88F',
  customMonogram,
  isRtl = false,
  size = 108,
  className = '',
}: BeveledWaxSealProps) {
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const bodyGradId = `wax-body-${safeId}`;
  const specGradId = `wax-spec-${safeId}`;
  const rimGradId = `wax-rim-${safeId}`;
  const initials = deriveInitials(hostNames, customMonogram);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden="true"
      className={`select-none ${className}`}
      style={{
        filter:
          'drop-shadow(0 2px 3px rgba(15,10,8,0.42)) drop-shadow(0 8px 16px rgba(15,10,8,0.34))',
      }}
    >
      <defs>
        <radialGradient id={bodyGradId} cx="32%" cy="26%" r="76%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="32%" stopColor={color} stopOpacity="1" />
          <stop offset="100%" stopColor="#090607" stopOpacity="0.48" />
        </radialGradient>
        <radialGradient id={specGradId} cx="28%" cy="24%" r="48%">
          <stop offset="0%" stopColor="#FFF8E2" stopOpacity="0.52" />
          <stop offset="65%" stopColor="#FFF8E2" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#FFF8E2" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={rimGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF8DC" stopOpacity="0.85" />
          <stop offset="50%" stopColor={accent} stopOpacity="0.72" />
          <stop offset="100%" stopColor="#0B0B0C" stopOpacity="0.45" />
        </linearGradient>
      </defs>

      {/* Organic hand-poured slightly irregular wax outer silhouette */}
      <path
        d="M60 7 C74 6, 86 11, 95 20 C105 29, 113 43, 112 58 C113 72, 107 86, 97 96 C88 106, 74 114, 59 113 C45 113, 30 107, 21 96 C11 86, 6 72, 8 58 C7 42, 14 29, 24 20 C34 11, 47 6, 60 7 Z"
        fill={color}
      />
      {/* Beveled directional shading overlay */}
      <path
        d="M60 7 C74 6, 86 11, 95 20 C105 29, 113 43, 112 58 C113 72, 107 86, 97 96 C88 106, 74 114, 59 113 C45 113, 30 107, 21 96 C11 86, 6 72, 8 58 C7 42, 14 29, 24 20 C34 11, 47 6, 60 7 Z"
        fill={`url(#${bodyGradId})`}
      />
      {/* Top-left glossy specular highlight */}
      <circle cx="48" cy="40" r="38" fill={`url(#${specGradId})`} />

      {/* Outer poured lip ridge */}
      <circle
        cx="60"
        cy="60"
        r="43.5"
        fill="none"
        stroke={`url(#${rimGradId})`}
        strokeWidth="2.2"
        opacity="0.72"
      />
      {/* Recessed inner stamp well */}
      <circle
        cx="60"
        cy="60"
        r="37"
        fill="rgba(0,0,0,0.18)"
        stroke={accent}
        strokeWidth="1.2"
        opacity="0.9"
      />
      {/* Delicate non-figurative geometric diamond beads around ring */}
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const cx = 60 + Math.cos(rad) * 32.5;
        const cy = 60 + Math.sin(rad) * 32.5;
        return (
          <circle
            key={deg}
            cx={cx}
            cy={cy}
            r={deg % 90 === 0 ? 1.55 : 0.95}
            fill={accent}
            opacity="0.78"
          />
        );
      })}
      {/* Embossed 8-point hairline framing mark */}
      <g transform="translate(60 60)" fill="none" stroke={accent} strokeWidth="0.65" opacity="0.28">
        <rect x="-21" y="-21" width="42" height="42" />
        <rect x="-21" y="-21" width="42" height="42" transform="rotate(45)" />
      </g>

      {/* Crisp centered monogram initials (RTL-safe) */}
      <text
        x="60"
        y="66.5"
        textAnchor="middle"
        direction={isRtl ? 'rtl' : 'ltr'}
        fill={accent}
        fontSize={initials.length >= 3 ? '18' : '22'}
        fontWeight="600"
        fontFamily="Georgia, serif"
        letterSpacing={isRtl ? '0' : '2'}
        style={{
          filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.45))',
        }}
      >
        {initials}
      </text>
    </svg>
  );
}
