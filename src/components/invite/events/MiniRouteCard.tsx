'use client';

import { useState } from 'react';
import { Check, Copy, MapPin, Navigation } from 'lucide-react';
import type { SubEvent } from '@/types/invitation';
import type { ThemePalette } from '@/lib/themes/registry';
import type { Dictionary } from '@/lib/i18n';

interface MiniRouteCardProps {
  event: SubEvent;
  eventLabel?: string;
  palette: ThemePalette;
  dict: Dictionary;
  directionsUrl: string;
}

/**
 * CR-34: Lightweight SVG dotted-path mini-map preview (zero blocking map
 * iframe on initial load) with Google Maps Directions & Copy Address.
 */
export function MiniRouteCard({
  event,
  eventLabel,
  palette,
  dict,
  directionsUrl,
}: MiniRouteCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${event.venueName}, ${event.address}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted webview
    }
  };

  return (
    <section dir="ltr" className="px-5 py-4">
      <div
        className="overflow-hidden rounded-2xl border p-4 transition-colors duration-300"
        style={{ borderColor: palette.accentSoft, backgroundColor: palette.surfaceAlt }}
      >
        {/* Minimal SVG dotted-path mini-map preview */}
        <div
          aria-hidden="true"
          className="relative mb-3 flex h-24 w-full items-center justify-center overflow-hidden rounded-xl border"
          style={{ borderColor: palette.accentSoft, backgroundColor: palette.surface }}
        >
          <svg viewBox="0 0 320 96" className="h-full w-full" fill="none">
            <path d="M0 72 Q90 60 150 48 T320 26" stroke={palette.accentSoft} strokeWidth="1" />
            <path d="M24 18 Q120 34 190 58 T298 78" stroke={palette.accentSoft} strokeWidth="1" />
            <path
              d="M44 74 C112 74, 148 22, 272 28"
              stroke={palette.accent}
              strokeWidth="2"
              strokeDasharray="4 6"
              strokeLinecap="round"
            />
            <circle cx="44" cy="74" r="5" fill={palette.inkMuted} opacity="0.55" />
            <circle cx="272" cy="28" r="7" fill={palette.accent} />
            <circle cx="272" cy="28" r="12" stroke={palette.accent} strokeWidth="1" opacity="0.45" />
          </svg>
          <MapPin
            className="absolute right-[13%] top-[14%] h-4 w-4 text-[#0B0B0C]"
            aria-hidden="true"
          />
        </div>

        <p className="font-sans text-[9px] font-semibold uppercase tracking-[0.2em]" style={{ color: palette.accent }}>
          {dict.venue}{eventLabel ? ` · ${eventLabel}` : ''}
        </p>
        <h3 className="mt-0.5 font-serif text-lg font-medium" style={{ color: palette.ink }}>
          {event.venueName}
        </h3>
        <p className="mt-0.5 text-xs leading-relaxed" style={{ color: palette.inkMuted }}>
          {event.address}
        </p>

        <div className="mt-3.5 grid grid-cols-2 gap-2">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 font-sans text-[10px] font-semibold uppercase tracking-[0.08em]"
            style={{
              backgroundColor: palette.accent,
              borderColor: palette.accent,
              color: palette.isDarkCard ? '#0B0B0C' : '#FAF6F0',
            }}
          >
            <Navigation className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{dict.getDirections}</span>
          </a>

          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 font-sans text-[10px] font-semibold uppercase tracking-[0.08em]"
            style={{ borderColor: palette.accent, color: palette.ink }}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" aria-hidden="true" />
                <span>{dict.copiedLabel}</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{dict.copyAddress}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
