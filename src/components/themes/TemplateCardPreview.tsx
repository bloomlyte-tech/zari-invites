'use client';

import type { ThemeConfig } from '@/lib/themes/registry';
import { ASSET_BY_ID } from '@/lib/assets/catalog';
import { firstGrapheme, takeGraphemes } from '@/lib/text/grapheme';

function getHeroPlate(theme: ThemeConfig): string | undefined {
  return (
    theme.artAssets.doorsImage ??
    theme.artAssets.curtainsImage ??
    theme.artAssets.backdropImage
  );
}

function getCornerAsset(theme: ThemeConfig): string | undefined {
  const layer = theme.experience.layers?.[0];
  if (layer && ASSET_BY_ID[layer.assetId]) return ASSET_BY_ID[layer.assetId].path;
  if (theme.tradition === 'islamic') return '/assets/library/tiles-borders/emerald-gold-arabesque-corner.webp';
  if (theme.tradition === 'sikh') return '/assets/library/tiles-borders/phulkari-silk-border.webp';
  if (theme.tradition === 'hindu') return '/assets/library/florals/marigold-toran-corner.webp';
  if (theme.tradition === 'christian') return '/assets/library/florals/ivory-rose-olive-corner.webp';
  if (theme.tradition === 'jain' || theme.tradition === 'buddhist') {
    return '/assets/library/florals/ivory-gold-lotus-corner.webp';
  }
  return '/assets/library/papers/deckle-edge-cotton.webp';
}

function getMonogram(text: string): string {
  const parts = text.split(/[\s&,+]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${firstGrapheme(parts[0])}${firstGrapheme(parts[1])}`.toUpperCase();
  }
  return takeGraphemes(text, 2).toUpperCase();
}

interface TemplateCardPreviewProps {
  theme: ThemeConfig;
  monogramText?: string;
  compact?: boolean;
}

/**
 * Shared composed miniature card preview used on BOTH `/` gallery cards AND
 * `/create` Step 1 picker (BUG-05) so zero cards ever appear as empty rectangles.
 */
export function TemplateCardPreview({
  theme,
  monogramText,
  compact = false,
}: TemplateCardPreviewProps) {
  const heroPlate = getHeroPlate(theme);
  const cornerAsset = getCornerAsset(theme);
  const { palette } = theme;
  const monogram = getMonogram(monogramText || theme.name);

  if (theme.id === 'courtyard-lantern-atelier') {
    return (
      <div
        className="relative flex h-full w-full items-center justify-center overflow-hidden"
        style={{
          background: 'radial-gradient(circle at 50% 34%, #1A463B 0%, #0E2620 58%, #071511 100%)',
        }}
      >
        <svg viewBox="0 0 240 320" className="h-full w-full" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="lantern-halo" cx="50%" cy="38%" r="42%">
              <stop offset="0%" stopColor="#F5D98B" stopOpacity="0.46" />
              <stop offset="55%" stopColor="#C8A24A" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#0E2620" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="brass-stroke" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F2D88F" />
              <stop offset="55%" stopColor="#C8A24A" />
              <stop offset="100%" stopColor="#8F6B24" />
            </linearGradient>
          </defs>
          <rect width="240" height="320" fill="url(#lantern-halo)" />
          {/* Outer brass hairline border */}
          <rect x="12" y="12" width="216" height="296" rx="10" fill="none" stroke="url(#brass-stroke)" strokeWidth="1.1" opacity="0.55" />
          {/* Pointed Mughal courtyard arch */}
          <path
            d="M36 286 L36 144 C36 96 86 68 120 42 C154 68 204 96 204 144 L204 286 Z"
            fill="#0A1E19"
            fillOpacity="0.62"
            stroke="url(#brass-stroke)"
            strokeWidth="1.6"
          />
          <path
            d="M46 280 L46 148 C46 106 90 80 120 56 C150 80 194 106 194 148 L194 280"
            fill="none"
            stroke="#C8A24A"
            strokeWidth="0.7"
            opacity="0.5"
          />
          {/* Subtle non-figurative geometric lattice diamonds */}
          <g stroke="#C8A24A" strokeWidth="0.6" opacity="0.22" fill="none">
            <path d="M120 185 L145 215 L120 245 L95 215 Z" />
            <path d="M84 215 L120 258 L156 215" />
            <circle cx="120" cy="215" r="34" />
          </g>
          {/* Hanging brass courtyard lantern */}
          <line x1="120" y1="42" x2="120" y2="92" stroke="url(#brass-stroke)" strokeWidth="1.4" />
          <path d="M108 102 L120 90 L132 102 Z" fill="url(#brass-stroke)" />
          <path
            d="M106 104 L134 104 L128 148 L112 148 Z"
            fill="#F5D98B"
            fillOpacity="0.22"
            stroke="url(#brass-stroke)"
            strokeWidth="1.5"
          />
          <circle cx="120" cy="126" r="6" fill="#FFF3C4" opacity="0.92" />
          <path d="M110 148 L130 148 L120 162 Z" fill="url(#brass-stroke)" />
          <circle cx="120" cy="166" r="2.2" fill="#F2D88F" />
          {/* Companion side lanterns */}
          {[72, 168].map((lx) => (
            <g key={lx} opacity="0.82">
              <line x1={lx} y1="74" x2={lx} y2="112" stroke="#C8A24A" strokeWidth="0.9" />
              <path d={`M${lx - 8} 118 L${lx} 110 L${lx + 8} 118 Z`} fill="#C8A24A" />
              <rect x={lx - 7} y="118" width="14" height="24" rx="2" fill="#F2D88F" fillOpacity="0.18" stroke="#C8A24A" strokeWidth="1" />
              <circle cx={lx} cy="130" r="3.2" fill="#FFEBA3" />
              <path d={`M${lx - 6} 142 L${lx + 6} 142 L${lx} 150 Z`} fill="#C8A24A" />
            </g>
          ))}
          {/* Reflecting pool horizon shimmer */}
          <line x1="60" y1="262" x2="180" y2="262" stroke="#F2D88F" strokeWidth="0.8" opacity="0.45" />
          <line x1="86" y1="270" x2="154" y2="270" stroke="#C8A24A" strokeWidth="0.7" opacity="0.3" />
          <text
            x="120"
            y="222"
            textAnchor="middle"
            fill="#F5EFE4"
            fontSize="11"
            letterSpacing="4"
            fontFamily="Georgia, serif"
            opacity="0.88"
          >
            ATELIER
          </text>
        </svg>
      </div>
    );
  }

  if (theme.id === 'grand-premiere-gala') {
    return (
      <div
        className="relative flex h-full w-full items-center justify-center overflow-hidden"
        style={{
          background: 'radial-gradient(circle at 50% 30%, #6A1828 0%, #3A0B14 52%, #121114 100%)',
        }}
      >
        <svg viewBox="0 0 240 320" className="h-full w-full" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="gala-gold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F5DE98" />
              <stop offset="50%" stopColor="#D8B25E" />
              <stop offset="100%" stopColor="#8F6B24" />
            </linearGradient>
            <radialGradient id="stage-spot" cx="50%" cy="22%" r="60%">
              <stop offset="0%" stopColor="#FFF0B8" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#121114" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="240" height="320" fill="url(#stage-spot)" />
          {/* Velvet side drapery folds */}
          <path d="M0 0 L52 0 Q38 110 24 220 L0 320 Z" fill="#2A070F" opacity="0.9" />
          <path d="M240 0 L188 0 Q202 110 216 220 L240 320 Z" fill="#2A070F" opacity="0.9" />
          <path d="M46 0 Q34 120 20 230" stroke="#D8B25E" strokeWidth="1" fill="none" opacity="0.55" />
          <path d="M194 0 Q206 120 220 230" stroke="#D8B25E" strokeWidth="1" fill="none" opacity="0.55" />
          {/* Art-Deco stepped proscenium frame */}
          <rect x="26" y="20" width="188" height="280" fill="none" stroke="url(#gala-gold)" strokeWidth="1.4" />
          <rect x="34" y="28" width="172" height="264" fill="#121114" fillOpacity="0.55" stroke="#D8B25E" strokeWidth="0.7" opacity="0.85" />
          {/* Overhead marquee lights */}
          {[56, 76, 96, 120, 144, 164, 184].map((cx) => (
            <circle key={cx} cx={cx} cy="42" r={cx === 120 ? 3.2 : 2.1} fill="#FFF2BE" opacity="0.9" />
          ))}
          {/* Diagonal tungsten spotlights */}
          <polygon points="48,28 118,220 90,220 34,28" fill="#F5DE98" opacity="0.06" />
          <polygon points="192,28 122,220 150,220 206,28" fill="#F5DE98" opacity="0.06" />
          {/* Starburst crest */}
          <g transform="translate(120 108)" fill="url(#gala-gold)">
            <path d="M0 -18 L4.5 -5 L18 0 L4.5 5 L0 18 L-4.5 5 L-18 0 L-4.5 -5 Z" />
          </g>
          <text
            x="120"
            y="156"
            textAnchor="middle"
            fill="#F5EFE4"
            fontSize="14"
            letterSpacing="4"
            fontFamily="Georgia, serif"
            fontWeight="500"
          >
            PREMIERE
          </text>
          {/* Perforated Admit One ticket silhouette */}
          <g transform="translate(52 192)">
            <rect width="136" height="52" rx="4" fill="#4A0F1A" stroke="url(#gala-gold)" strokeWidth="1.2" strokeDasharray="4 3" />
            <circle cx="0" cy="26" r="6" fill="#121114" />
            <circle cx="136" cy="26" r="6" fill="#121114" />
            <text
              x="68"
              y="24"
              textAnchor="middle"
              fill="#F5DE98"
              fontSize="8.5"
              letterSpacing="2.4"
              fontFamily="sans-serif"
              fontWeight="700"
            >
              ADMIT ONE
            </text>
            <text
              x="68"
              y="38"
              textAnchor="middle"
              fill="#F5EFE4"
              fontSize="7"
              letterSpacing="2"
              fontFamily="sans-serif"
              opacity="0.82"
            >
              VIP GALA PASS
            </text>
          </g>
        </svg>
      </div>
    );
  }

  if (heroPlate) {
    return (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={heroPlate}
          alt={`${theme.name} preview`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </>
    );
  }

  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center p-2.5 text-center"
      style={{
        background: palette.isDarkCard
          ? `radial-gradient(circle at 50% 30%, ${palette.surfaceAlt} 0%, ${palette.doorPrimary} 55%, ${palette.backdrop} 100%)`
          : `radial-gradient(circle at 50% 32%, ${palette.surface} 0%, ${palette.doorPrimary} 100%)`,
      }}
    >
      {cornerAsset && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={cornerAsset}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          style={{
            opacity: palette.isDarkCard ? 0.22 : 0.34,
            mixBlendMode: palette.isDarkCard ? 'screen' : 'multiply',
          }}
        />
      )}
      <div
        className={`relative z-10 flex h-[86%] w-[86%] flex-col items-center justify-center rounded-xl border ${
          compact ? 'gap-1 p-1.5' : 'gap-2 p-2.5'
        }`}
        style={{
          borderColor: palette.accent,
          backgroundColor: palette.isDarkCard
            ? 'rgba(11, 11, 12, 0.62)'
            : 'rgba(255, 253, 248, 0.72)',
        }}
      >
        <span
          className={`flex items-center justify-center rounded-full border font-serif font-medium ${
            compact ? 'h-9 w-9 text-xs' : 'h-12 w-12 text-base'
          }`}
          style={{
            borderColor: palette.accent,
            color: palette.accent,
            backgroundColor: palette.surface,
          }}
        >
          {monogram}
        </span>
      </div>
    </div>
  );
}
