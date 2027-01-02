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

  if (theme.id === 'story-reel-premiere') {
    return (
      <div
        className="relative flex h-full w-full items-center justify-center overflow-hidden"
        style={{
          background: 'radial-gradient(circle at 50% 28%, #4A0F1A 0%, #1C0D12 52%, #121114 100%)',
        }}
      >
        <svg viewBox="0 0 240 320" className="h-full w-full" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
          {/* Top chapter progress bars */}
          <rect x="26" y="18" width="42" height="3.5" rx="1.75" fill="#D8B25E" />
          <rect x="74" y="18" width="42" height="3.5" rx="1.75" fill="#D8B25E" />
          <rect x="122" y="18" width="42" height="3.5" rx="1.75" fill="#D8B25E" opacity="0.32" />
          <rect x="170" y="18" width="42" height="3.5" rx="1.75" fill="#D8B25E" opacity="0.32" />
          {/* Left & right film-strip sprocket perforations */}
          {[36, 62, 88, 114, 140, 166, 192, 218, 244, 270].map((y) => (
            <g key={y} fill="#F6EFE4" opacity="0.22">
              <rect x="6" y={y} width="9" height="14" rx="2" />
              <rect x="225" y={y} width="9" height="14" rx="2" />
            </g>
          ))}
          {/* Main poster frame */}
          <rect x="26" y="34" width="188" height="252" rx="6" fill="#121114" fillOpacity="0.58" stroke="#D8B25E" strokeWidth="1.2" opacity="0.85" />
          <rect x="34" y="42" width="172" height="236" rx="3" fill="none" stroke="#D8B25E" strokeWidth="0.6" opacity="0.38" />
          <circle cx="120" cy="126" r="28" fill="#4A0F1A" stroke="#D8B25E" strokeWidth="1.2" />
          <polygon points="113,114 134,126 113,138" fill="#D8B25E" />
          <text x="120" y="186" textAnchor="middle" fill="#F6EFE4" fontSize="13" letterSpacing="4" fontFamily="Georgia, serif">
            STORY REEL
          </text>
          <text x="120" y="204" textAnchor="middle" fill="#D8B25E" fontSize="7.5" letterSpacing="2.4" fontFamily="sans-serif">
            CHAPTERS · 01 — 04
          </text>
          <rect x="62" y="232" width="116" height="24" rx="12" fill="#4A0F1A" stroke="#D8B25E" strokeWidth="0.9" />
          <text x="120" y="247" textAnchor="middle" fill="#F6EFE4" fontSize="7.5" letterSpacing="1.8" fontFamily="sans-serif">
            JUMP TO RSVP
          </text>
        </svg>
      </div>
    );
  }

  if (theme.id === 'monograph-spread-folio') {
    return (
      <div
        className="relative flex h-full w-full items-center justify-center overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #F7F3EC 0%, #EAE2D4 60%, #DFD5C3 100%)',
        }}
      >
        <svg viewBox="0 0 240 320" className="h-full w-full" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="spine-shadow" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1A2332" stopOpacity="0" />
              <stop offset="50%" stopColor="#1A2332" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#1A2332" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Subtle linen cover border */}
          <rect x="14" y="14" width="212" height="292" rx="4" fill="none" stroke="#9A7622" strokeWidth="0.9" opacity="0.55" />
          {/* Open book folio silhouette */}
          <rect x="26" y="72" width="188" height="176" rx="4" fill="#FFFDF9" stroke="#1A2332" strokeWidth="1.2" opacity="0.94" />
          {/* Center fold spine shadow */}
          <rect x="108" y="72" width="24" height="176" fill="url(#spine-shadow)" />
          <line x1="120" y1="72" x2="120" y2="248" stroke="#1A2332" strokeWidth="0.8" opacity="0.35" />
          {/* Left spread typesetting lines */}
          <rect x="44" y="106" width="58" height="58" rx="2" fill="#EAE2D4" stroke="#9A7622" strokeWidth="0.7" />
          <line x1="44" y1="180" x2="102" y2="180" stroke="#1A2332" strokeWidth="1.1" opacity="0.55" />
          <line x1="44" y1="192" x2="90" y2="192" stroke="#1A2332" strokeWidth="0.8" opacity="0.35" />
          <line x1="44" y1="204" x2="98" y2="204" stroke="#1A2332" strokeWidth="0.8" opacity="0.35" />
          {/* Right spread masthead & RSVP rule */}
          <text x="166" y="114" textAnchor="middle" fill="#9A7622" fontSize="6.5" letterSpacing="2" fontFamily="sans-serif" fontWeight="700">
            MONOGRAPH
          </text>
          <line x1="138" y1="124" x2="194" y2="124" stroke="#9A7622" strokeWidth="0.7" />
          <text x="166" y="152" textAnchor="middle" fill="#1A2332" fontSize="14" fontFamily="Georgia, serif" fontStyle="italic">
            Vol. I
          </text>
          <line x1="142" y1="176" x2="190" y2="176" stroke="#1A2332" strokeWidth="0.8" opacity="0.4" />
          <line x1="148" y1="188" x2="184" y2="188" stroke="#1A2332" strokeWidth="0.8" opacity="0.3" />
          <text x="120" y="276" textAnchor="middle" fill="#1A2332" fontSize="8" letterSpacing="3" fontFamily="sans-serif" fontWeight="600">
            01 / 04 · FLIPBOOK
          </text>
        </svg>
      </div>
    );
  }

  if (theme.id === 'destination-passport-pass') {
    return (
      <div
        className="relative flex h-full w-full items-center justify-center overflow-hidden"
        style={{
          background: 'linear-gradient(160deg, #1B2D47 0%, #142136 58%, #0C1524 100%)',
        }}
      >
        <svg viewBox="0 0 240 320" className="h-full w-full" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
          {/* Passport foil cover border */}
          <rect x="20" y="18" width="200" height="284" rx="10" fill="none" stroke="#C8A24A" strokeWidth="1.4" opacity="0.85" />
          <rect x="28" y="26" width="184" height="268" rx="6" fill="none" stroke="#C8A24A" strokeWidth="0.6" strokeDasharray="3 3" opacity="0.48" />
          <text x="120" y="58" textAnchor="middle" fill="#C8A24A" fontSize="9.5" letterSpacing="4" fontFamily="sans-serif" fontWeight="700">
            PASSPORT
          </text>
          {/* Geometric compass grid */}
          <g transform="translate(120 132)" fill="none" stroke="#C8A24A">
            <circle r="44" strokeWidth="1.2" opacity="0.85" />
            <circle r="34" strokeWidth="0.7" strokeDasharray="2 3" opacity="0.55" />
            <line x1="-44" y1="0" x2="44" y2="0" strokeWidth="0.6" opacity="0.4" />
            <line x1="0" y1="-44" x2="0" y2="44" strokeWidth="0.6" opacity="0.4" />
            <path d="M0 -34 L5 -5 L34 0 L5 5 L0 34 L-5 5 L-34 0 L-5 -5 Z" strokeWidth="1.1" fill="rgba(200,162,74,0.16)" />
            <circle r="4" fill="#C8A24A" />
          </g>
          {/* Diagonal visa-stamp boarding stub */}
          <g transform="translate(120 232) rotate(-7)">
            <rect x="-74" y="-26" width="148" height="52" rx="4" fill="#F6F0E4" stroke="#9E4A36" strokeWidth="1.4" strokeDasharray="4 3" />
            <text x="0" y="-6" textAnchor="middle" fill="#9E4A36" fontSize="7.5" letterSpacing="2.4" fontFamily="sans-serif" fontWeight="700">
              BOARDING PASS
            </text>
            <text x="0" y="10" textAnchor="middle" fill="#142136" fontSize="11" letterSpacing="2" fontFamily="Georgia, serif">
              RSVP · VISA
            </text>
          </g>
        </svg>
      </div>
    );
  }

  if (theme.id === 'vinyl-voice-postcard') {
    return (
      <div
        className="relative flex h-full w-full items-center justify-center overflow-hidden"
        style={{
          background: 'radial-gradient(circle at 60% 36%, #2B211E 0%, #1B1614 58%, #100D0C 100%)',
        }}
      >
        <svg viewBox="0 0 240 320" className="h-full w-full" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
          {/* Brass disc peeking out from right of burgundy linen sleeve */}
          <g transform="translate(162 152)">
            <circle r="76" fill="#1B1614" stroke="#C8A24A" strokeWidth="1.6" />
            <circle r="62" fill="none" stroke="#C8A24A" strokeWidth="0.6" opacity="0.28" />
            <circle r="50" fill="none" stroke="#C8A24A" strokeWidth="0.6" opacity="0.28" />
            <circle r="38" fill="none" stroke="#C8A24A" strokeWidth="0.6" opacity="0.34" />
            <circle r="24" fill="#C8A24A" stroke="#F4ECE0" strokeWidth="0.9" />
            <circle r="6" fill="#1B1614" />
          </g>
          {/* Matte deep burgundy sleeve */}
          <rect x="20" y="64" width="142" height="176" rx="4" fill="#3B0D19" stroke="#C8A24A" strokeWidth="1.2" />
          <rect x="28" y="72" width="126" height="160" rx="2" fill="none" stroke="#C8A24A" strokeWidth="0.6" opacity="0.45" />
          <text x="91" y="106" textAnchor="middle" fill="#C8A24A" fontSize="7.5" letterSpacing="2.4" fontFamily="sans-serif" fontWeight="700">
            SIDE A · 45 RPM
          </text>
          <text x="91" y="148" textAnchor="middle" fill="#F4ECE0" fontSize="14" letterSpacing="2.5" fontFamily="Georgia, serif">
            LINER
          </text>
          <text x="91" y="168" textAnchor="middle" fill="#F4ECE0" fontSize="14" letterSpacing="2.5" fontFamily="Georgia, serif">
            NOTES
          </text>
          <line x1="54" y1="190" x2="128" y2="190" stroke="#C8A24A" strokeWidth="0.8" opacity="0.6" />
          <text x="91" y="210" textAnchor="middle" fill="#F2D88F" fontSize="7" letterSpacing="2" fontFamily="sans-serif">
            VOICE POSTCARD
          </text>
        </svg>
      </div>
    );
  }

  if (theme.id === 'gulbahar-velvet-seal') {
    return (
      <div
        className="relative flex h-full w-full items-center justify-center overflow-hidden"
        style={{
          background: 'radial-gradient(circle at 50% 34%, #5A1626 0%, #3A0C18 54%, #24060E 100%)',
        }}
      >
        <svg viewBox="0 0 240 320" className="h-full w-full" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="gulbahar-glow" cx="50%" cy="46%" r="44%">
              <stop offset="0%" stopColor="#F2D88F" stopOpacity="0.42" />
              <stop offset="55%" stopColor="#D9A7A0" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#24060E" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="gulbahar-gold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F2D88F" />
              <stop offset="55%" stopColor="#C8A24A" />
              <stop offset="100%" stopColor="#9A7622" />
            </linearGradient>
          </defs>
          <rect width="240" height="320" fill="url(#gulbahar-glow)" />
          {/* Outer girih hairline border */}
          <rect x="12" y="12" width="216" height="296" rx="10" fill="none" stroke="url(#gulbahar-gold)" strokeWidth="1.2" opacity="0.7" />
          <rect x="20" y="20" width="200" height="280" rx="6" fill="none" stroke="#D9A7A0" strokeWidth="0.6" strokeDasharray="3 3" opacity="0.42" />
          {/* Corner 8-point geometric accents */}
          {[
            [28, 28],
            [212, 28],
            [28, 292],
            [212, 292],
          ].map(([cx, cy]) => (
            <g key={`${cx}-${cy}`} transform={`translate(${cx} ${cy})`} fill="none" stroke="#C8A24A" strokeWidth="0.9" opacity="0.75">
              <rect x="-5" y="-5" width="10" height="10" />
              <rect x="-5" y="-5" width="10" height="10" transform="rotate(45)" />
            </g>
          ))}
          {/* Scalloped ogee envelope seam lines */}
          <path d="M26 238 L120 144 L214 238" fill="none" stroke="url(#gulbahar-gold)" strokeWidth="1.1" opacity="0.65" />
          <path d="M26 84 L120 176 L214 84" fill="#2A0812" fillOpacity="0.45" stroke="url(#gulbahar-gold)" strokeWidth="1.1" opacity="0.72" />
          {/* Luminous rose-blush & antique-gold wax seal medallion */}
          <g transform="translate(120 160)">
            <circle r="34" fill="#24060E" fillOpacity="0.55" stroke="url(#gulbahar-gold)" strokeWidth="1.4" />
            <circle r="27" fill="#B47E78" fillOpacity="0.28" stroke="#F2D88F" strokeWidth="0.7" />
            <rect x="-20" y="-20" width="40" height="40" fill="none" stroke="#C8A24A" strokeWidth="0.65" opacity="0.55" />
            <rect x="-20" y="-20" width="40" height="40" fill="none" stroke="#C8A24A" strokeWidth="0.65" opacity="0.55" transform="rotate(45)" />
            <text
              x="0"
              y="6"
              textAnchor="middle"
              fill="#FAF3E9"
              fontSize="16"
              fontFamily="Georgia, serif"
              letterSpacing="2"
            >
              GV
            </text>
          </g>
          <text
            x="120"
            y="264"
            textAnchor="middle"
            fill="#F2D88F"
            fontSize="8.5"
            letterSpacing="3.4"
            fontFamily="Georgia, serif"
            opacity="0.92"
          >
            GULBAHAR
          </text>
        </svg>
      </div>
    );
  }

  if (theme.id === 'minimal-editorial') {
    return (
      <div
        className="relative flex h-full w-full items-center justify-center overflow-hidden"
        style={{
          background: 'linear-gradient(155deg, #EFE8DC 0%, #E3D9C7 58%, #D6C9B3 100%)',
        }}
      >
        <svg viewBox="0 0 240 320" className="h-full w-full" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
          {/* Outer editorial double hairline frame for crisp Light Mode separation */}
          <rect x="14" y="14" width="212" height="292" rx="8" fill="#FAF6F0" fillOpacity="0.72" stroke="#9A7622" strokeWidth="1.2" opacity="0.88" />
          <rect x="24" y="24" width="192" height="272" rx="4" fill="none" stroke="#9A7622" strokeWidth="0.7" opacity="0.52" />
          <line x1="68" y1="68" x2="172" y2="68" stroke="#9A7622" strokeWidth="0.7" opacity="0.55" />
          <text x="120" y="58" textAnchor="middle" fill="#6A5F52" fontSize="7.5" letterSpacing="3.4" fontFamily="sans-serif" fontWeight="600">
            EDITORIAL
          </text>
          <circle cx="120" cy="154" r="40" fill="#F2ECE0" stroke="#9A7622" strokeWidth="1.15" />
          <circle cx="120" cy="154" r="33" fill="none" stroke="#9A7622" strokeWidth="0.5" opacity="0.55" />
          <text
            x="120"
            y="162"
            textAnchor="middle"
            fill="#1F1B16"
            fontSize="22"
            fontFamily="Georgia, serif"
            letterSpacing="2"
          >
            {monogram}
          </text>
          <line x1="78" y1="224" x2="162" y2="224" stroke="#9A7622" strokeWidth="0.7" opacity="0.5" />
          <text x="120" y="244" textAnchor="middle" fill="#6A5F52" fontSize="8" letterSpacing="2.8" fontFamily="Georgia, serif" fontStyle="italic">
            Archival Ivory
          </text>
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
