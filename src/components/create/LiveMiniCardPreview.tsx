'use client';

import type { SacredHeader } from '@/types/invitation';
import type { ThemeConfig } from '@/lib/themes/registry';
import { PaperGrainOverlay } from '@/components/openings/PaperGrainOverlay';
import { BeveledWaxSeal } from '@/components/openings/BeveledWaxSeal';
import { SacredHeaderMark } from '@/components/invite/SacredHeaderMark';
import { resolveWaxSealOverride } from '@/components/openings/stationerySwatches';

interface LiveMiniCardPreviewProps {
  theme: ThemeConfig;
  hostNames: string;
  cityOrDate: string;
  sacredHeader: SacredHeader;
  photoOptionalMode: boolean;
  isRtl: boolean;
  waxSealColor?: string;
  customMonogram?: string;
  label: string;
}

/**
 * CR-59: Compact, zero-CLS live stationery mini-card shown at the top of /create Step 2.
 * Updates live on every keystroke while staying strictly bounded (`overflow-hidden`).
 */
export function LiveMiniCardPreview({
  theme,
  hostNames,
  cityOrDate,
  sacredHeader,
  photoOptionalMode,
  isRtl,
  waxSealColor,
  customMonogram,
  label,
}: LiveMiniCardPreviewProps) {
  const { palette } = theme;
  const sealOverride = resolveWaxSealOverride(waxSealColor);
  const sealColor = sealOverride?.color ?? palette.sealBg;
  const sealAccent = sealOverride?.accent ?? '#F2D88F';
  const displayNames = hostNames.trim() || 'Bride & Groom';

  return (
    <div
      className="relative overflow-hidden rounded-2xl border px-4 py-3.5 shadow-sm"
      style={{
        backgroundColor: palette.surface,
        borderColor: palette.accentSoft,
        minHeight: 138,
      }}
      aria-live="polite"
    >
      <PaperGrainOverlay
        surface={palette.isDarkCard ? 'dark' : 'light'}
        opacity={0.05}
        bordered
        borderColor={palette.accentSoft}
      />
      <p
        className="relative z-10 mb-2 text-center font-sans text-[9px] font-semibold uppercase tracking-[0.22em]"
        style={{ color: palette.accent }}
      >
        {label}
      </p>

      <div className="relative z-10 flex items-center gap-3.5">
        <div className="shrink-0">
          {photoOptionalMode ? (
            <BeveledWaxSeal
              hostNames={displayNames}
              color={sealColor}
              accent={sealAccent}
              customMonogram={customMonogram}
              isRtl={isRtl}
              size={54}
            />
          ) : (
            <div
              className="flex h-[54px] w-[54px] items-center justify-center rounded-full border-2 text-[10px] font-semibold uppercase tracking-[0.1em]"
              style={{
                borderColor: palette.accent,
                color: palette.accent,
                backgroundColor: palette.surfaceAlt,
              }}
            >
              Photo
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 text-start" dir={isRtl ? 'rtl' : 'ltr'}>
          {sacredHeader !== 'none' && (
            <div className="mb-1 flex justify-start">
              <SacredHeaderMark header={sacredHeader} color={palette.accent} />
            </div>
          )}
          <p
            className={`line-clamp-2 font-serif text-xl font-medium ${
              isRtl ? 'leading-[1.7]' : 'leading-tight'
            }`}
            style={{ color: palette.ink }}
          >
            {displayNames}
          </p>
          <p
            className="mt-1 truncate font-sans text-[10px] uppercase tracking-[0.14em]"
            style={{ color: palette.inkMuted }}
          >
            {cityOrDate || theme.name}
          </p>
        </div>
      </div>
    </div>
  );
}
