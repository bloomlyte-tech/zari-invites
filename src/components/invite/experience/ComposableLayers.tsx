'use client';

import { ASSET_BY_ID } from '@/lib/assets/catalog';
import type { ComposableLayer } from '@/lib/themes/registry';

const POSITION_CLASS: Record<ComposableLayer['position'], string> = {
  full: 'inset-0 h-full w-full object-cover',
  'top-start': 'top-0 start-0 h-40 w-40 object-contain',
  'top-end': 'top-0 end-0 h-40 w-40 object-contain',
  'bottom-start': 'bottom-0 start-0 h-40 w-40 object-contain',
  'bottom-end': 'bottom-0 end-0 h-40 w-40 object-contain',
  center: 'left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 object-contain',
  'top-edge': 'inset-x-0 top-0 h-20 w-full object-cover',
  'bottom-edge': 'inset-x-0 bottom-0 h-20 w-full object-cover',
};

/**
 * Opt-in composable visual layer overlay strictly driven by `ASSET_BY_ID`.
 * BUG-38b: Corner/center opaque-background raster patches created visible grey/ivory
 * rectangles over hero borders & monogram rings across dark and light cards.
 * Restrict rendering strictly to full-bleed paper/texture overlays (`position === 'full'`)
 * so zero rectangular corner patches appear on any of the 50 templates.
 */
export function ComposableLayers({ layers }: { layers?: ComposableLayer[] }) {
  if (!layers || layers.length === 0) return null;

  const safeFullLayers = layers.filter((layer) => layer.position === 'full');
  if (safeFullLayers.length === 0) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
      {safeFullLayers.map((layer, idx) => {
        const asset = ASSET_BY_ID[layer.assetId];
        if (!asset) return null;
        return (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={`${layer.assetId}-${layer.position}-${idx}`}
            src={asset.path}
            alt=""
            loading="lazy"
            className={`absolute ${POSITION_CLASS[layer.position]}`}
            style={{
              opacity: layer.opacity,
              mixBlendMode: layer.blendMode ?? 'normal',
            }}
          />
        );
      })}
    </div>
  );
}
