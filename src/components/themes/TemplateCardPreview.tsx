'use client';

import type { ThemeConfig } from '@/lib/themes/registry';
import { ASSET_BY_ID } from '@/lib/assets/catalog';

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
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return text.slice(0, 2).toUpperCase();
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
            compact ? 'h-8 w-8 text-xs' : 'h-10 w-10 text-sm'
          }`}
          style={{
            borderColor: palette.accent,
            color: palette.accent,
            backgroundColor: palette.surface,
          }}
        >
          {monogram}
        </span>
        {!compact && (
          <span
            className="line-clamp-2 font-serif text-xs font-medium leading-tight"
            style={{ color: palette.ink }}
          >
            {theme.name}
          </span>
        )}
      </div>
    </div>
  );
}
