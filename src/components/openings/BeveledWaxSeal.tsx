'use client';

import { useId } from 'react';
import { firstGrapheme, takeGraphemes } from '@/lib/text/grapheme';

interface BeveledWaxSealProps {
  hostNames: string;
  /** Primary wax body color (e.g. burgundy, antique gold, emerald, terracotta, navy). */
  color: string;
  /** Embossed metallic accent for stamped ring & initials. */
  accent?: string;
  customMonogram?: string;
  isRtl?: boolean;
  size?: number;
  className?: string;
}

function deriveInitials(hostNames: string, customMonogram?: string): { text: string; isHashtag: boolean } {
  const custom = customMonogram?.trim();
  if (custom) {
    if (custom.startsWith('#') && /^#[A-Za-z0-9_]{1,13}$/.test(custom)) {
      return { text: custom, isHashtag: true };
    }
    return { text: takeGraphemes(custom, 3).toUpperCase(), isHashtag: false };
  }
  const parts = hostNames
    .split(/\s*(?:&|and|\+|و|और|ಮತ್ತು|மற்றும்|మరియు)\s*/i)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return { text: `${firstGrapheme(parts[0])}${firstGrapheme(parts[1])}`.toUpperCase(), isHashtag: false };
  }
  return { text: takeGraphemes(hostNames.trim() || 'Z', 2).toUpperCase(), isHashtag: false };
}

/**
 * Organic hand-poured irregular wax pool silhouette (CR-54b).
 * Noticeably imperfect lobed perimeter mimicking hot wax poured onto fine cotton paper.
 */
const ORGANIC_WAX_PATH =
  'M60 4 C69 3, 76 10, 85 11 C94 12, 102 18, 105 27 C109 36, 117 44, 115 54 C113 63, 118 73, 112 83 C106 92, 99 102, 89 107 C79 112, 70 117, 59 115 C48 113, 38 116, 29 109 C20 102, 12 95, 9 84 C6 74, 2 64, 5 54 C8 44, 6 33, 14 25 C22 17, 29 9, 40 7 C49 5, 52 5, 60 4 Z';

/**
 * CR-54b: Organic hand-poured 3D beveled wax seal inline SVG.
 * - Unmistakably irregular molten-wax outer pool silhouette
 * - Raised stamped inner rim + sunken matte-wax center well
 * - Directional top-left specular sheen & realistic multi-layer drop shadow
 * - Strictly non-figurative geometric ring marks (zero figurative motifs)
 * - Crisp debossed serif monogram with RTL support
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
  const wellGradId = `wax-well-${safeId}`;
  const sealLabel = deriveInitials(hostNames, customMonogram);
  const sealFontSize = sealLabel.isHashtag
    ? sealLabel.text.length >= 12
      ? '8.5'
      : sealLabel.text.length >= 9
        ? '10'
        : sealLabel.text.length >= 7
          ? '12'
          : '14'
    : sealLabel.text.length >= 3
      ? '19'
      : '24';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden="true"
      className={`select-none ${className}`}
      style={{
        filter:
          'drop-shadow(0 2px 3px rgba(12,8,6,0.46)) drop-shadow(0 10px 20px rgba(12,8,6,0.38))',
      }}
    >
      <defs>
        <radialGradient id={bodyGradId} cx="30%" cy="24%" r="78%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="36%" stopColor={color} stopOpacity="1" />
          <stop offset="100%" stopColor="#070405" stopOpacity="0.54" />
        </radialGradient>
        <radialGradient id={specGradId} cx="26%" cy="22%" r="44%">
          <stop offset="0%" stopColor="#FFF8E2" stopOpacity="0.58" />
          <stop offset="60%" stopColor="#FFF8E2" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#FFF8E2" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={rimGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF8DC" stopOpacity="0.92" />
          <stop offset="48%" stopColor={accent} stopOpacity="0.72" />
          <stop offset="100%" stopColor="#0A0708" stopOpacity="0.55" />
        </linearGradient>
        <radialGradient id={wellGradId} cx="62%" cy="66%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="68%" stopColor="#000000" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.34" />
        </radialGradient>
      </defs>

      {/* Outer irregular poured wax pool */}
      <path d={ORGANIC_WAX_PATH} fill={color} />
      <path d={ORGANIC_WAX_PATH} fill={`url(#${bodyGradId})`} />

      {/* Outer rolled lip bevel highlight */}
      <path
        d="M24 26 C38 14, 72 11, 92 24 C105 34, 111 54, 106 74"
        fill="none"
        stroke="#FFF8E2"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.28"
      />
      <circle cx="44" cy="36" r="34" fill={`url(#${specGradId})`} />

      {/* Raised stamped outer collar */}
      <circle
        cx="60"
        cy="60"
        r="41.5"
        fill="none"
        stroke={`url(#${rimGradId})`}
        strokeWidth="4.2"
        opacity="0.86"
      />
      {/* Sunken matte-wax center well */}
      <circle cx="60" cy="60" r="36.5" fill={color} />
      <circle cx="60" cy="60" r="36.5" fill={`url(#${wellGradId})`} />
      <circle
        cx="60"
        cy="60"
        r="36.5"
        fill="none"
        stroke={accent}
        strokeWidth="1.05"
        opacity="0.82"
      />

      {/* Non-figurative geometric beads around inner collar */}
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const cx = 60 + Math.cos(rad) * 31.8;
        const cy = 60 + Math.sin(rad) * 31.8;
        return (
          <circle
            key={deg}
            cx={cx}
            cy={cy}
            r={deg % 90 === 0 ? 1.5 : 0.9}
            fill={accent}
            opacity="0.8"
          />
        );
      })}

      {/* Hairline 8-point geometric frame */}
      <g transform="translate(60 60)" fill="none" stroke={accent} strokeWidth="0.6" opacity="0.26">
        <rect x="-20" y="-20" width="40" height="40" />
        <rect x="-20" y="-20" width="40" height="40" transform="rotate(45)" />
      </g>

      {/* Crisp debossed serif monogram or #Hashtag (CR-66: single-line, auto-sized, RTL-safe) */}
      <text
        x="60"
        y={sealLabel.isHashtag ? '64' : '68'}
        textAnchor="middle"
        direction={sealLabel.isHashtag ? 'ltr' : isRtl ? 'rtl' : 'ltr'}
        fill={accent}
        fontSize={sealFontSize}
        fontWeight="600"
        fontFamily={sealLabel.isHashtag ? 'system-ui, -apple-system, sans-serif' : 'Georgia, serif'}
        letterSpacing={sealLabel.isHashtag ? '0.2' : isRtl ? '0' : '1.8'}
        style={{
          filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.52))',
        }}
      >
        {sealLabel.text}
      </text>
    </svg>
  );
}
