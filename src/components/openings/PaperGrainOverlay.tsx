'use client';

import { useId } from 'react';

interface PaperGrainOverlayProps {
  /** Use 'light' for ivory/cream/cotton surfaces, 'dark' for obsidian/burgundy/emerald matte surfaces. */
  surface?: 'light' | 'dark';
  /** Defaults to 0.055 (light) or 0.06 (dark). Use 0.03 for ultra-subtle inner hero cards. */
  opacity?: number;
  /** Optional subtle debossed stitched/filigree inner border frame. */
  bordered?: boolean;
  borderColor?: string;
  className?: string;
}

/**
 * CR-54: Lightweight inline SVG cotton/linen paper grain primitive.
 * - Uses React `useId()` to prevent SVG filter ID collisions across cards.
 * - Uses `<feTurbulence numOctaves="1" />` scoped strictly to bounded card containers
 *   (never mount as a full-viewport fixed overlay or inside `/themes` thumbnails).
 */
export function PaperGrainOverlay({
  surface = 'light',
  opacity,
  bordered = false,
  borderColor = 'rgba(200, 162, 74, 0.42)',
  className = '',
}: PaperGrainOverlayProps) {
  const rawId = useId();
  const filterId = `zari-grain-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const effectiveOpacity = opacity ?? (surface === 'light' ? 0.055 : 0.06);
  const blendClass = surface === 'light' ? 'mix-blend-multiply' : 'mix-blend-soft-light';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <svg
        className={`h-full w-full ${blendClass}`}
        style={{ opacity: effectiveOpacity }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id={filterId} x="0%" y="0%" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.88"
            numOctaves="1"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#${filterId})`} />
      </svg>

      {bordered && (
        <div
          className="absolute inset-2.5 rounded-[2px] border border-dashed"
          style={{
            borderColor,
            boxShadow:
              surface === 'light'
                ? 'inset 0 1px 0 rgba(255,255,255,0.65), inset 0 -1px 0 rgba(26,21,18,0.06)'
                : 'inset 0 1px 0 rgba(255,255,255,0.08), inset 0 -1px 0 rgba(0,0,0,0.28)',
          }}
        />
      )}
    </div>
  );
}
