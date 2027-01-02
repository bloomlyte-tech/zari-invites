'use client';

import { useState, type ReactNode } from 'react';

interface HeirloomPortraitFrameProps {
  src: string;
  alt: string;
  objectPosition?: string;
  accent: string;
  accentSoft: string;
  widthPx?: number;
  fallback: ReactNode;
}

/**
 * CR-62: Refined arched heirloom portrait frame (`rounded-t-full`, `aspect-[3/4]`,
 * hairline theme-gold border, soft inner vignette). Falls back seamlessly to the
 * gold monogram crest if the asset has not been dropped or fails to load.
 */
export function HeirloomPortraitFrame({
  src,
  alt,
  objectPosition = '50% 18%',
  accent,
  accentSoft,
  widthPx = 152,
  fallback,
}: HeirloomPortraitFrameProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return <>{fallback}</>;
  }

  return (
    <div
      className="relative my-2 mx-auto aspect-[3/4] overflow-hidden rounded-t-full border p-1 shadow-[0_14px_34px_-14px_rgba(0,0,0,0.45)]"
      style={{
        width: widthPx,
        borderColor: accentSoft,
      }}
    >
      <div
        className="relative h-full w-full overflow-hidden rounded-t-full border"
        style={{ borderColor: accent }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          loading="eager"
          decoding="async"
          onError={() => setFailedSrc(src)}
          className="h-full w-full object-cover"
          style={{ objectPosition }}
        />
        {/* Soft inner heirloom vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            boxShadow: 'inset 0 0 26px rgba(0, 0, 0, 0.28)',
            background:
              'linear-gradient(180deg, rgba(0,0,0,0.06) 0%, transparent 28%, transparent 72%, rgba(0,0,0,0.26) 100%)',
          }}
        />
      </div>
    </div>
  );
}
