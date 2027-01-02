'use client';

import { Sparkles } from 'lucide-react';
import type { SubEvent } from '@/types/invitation';
import type { ThemePalette } from '@/lib/themes/registry';
import type { Dictionary } from '@/lib/i18n';
import { AddToCalendarButton } from '@/components/invite/AddToCalendarButton';
import { formatEventClock } from '@/lib/utils/eventDate';

interface SpotlightFinaleCardProps {
  event: SubEvent;
  palette: ThemePalette;
  dict: Dictionary;
  formatDate: (dateIso: string) => string;
  getGoogleCalendarUrl: (ev: SubEvent) => string;
  onDownloadIcs: (ev: SubEvent) => void;
}

/**
 * CR-34: High-contrast inverted hero card isolating the headline ceremony /
 * Reception / Walima (matte deep burgundy + gold on light themes; warm ivory
 * parchment + antique gold on dark themes).
 */
export function SpotlightFinaleCard({
  event,
  palette,
  dict,
  formatDate,
  getGoogleCalendarUrl,
  onDownloadIcs,
}: SpotlightFinaleCardProps) {
  const isDarkTheme = palette.isDarkCard;
  const bg = isDarkTheme ? '#FAF3E9' : '#3B0D19';
  const ink = isDarkTheme ? '#2C0A13' : '#FAF3E9';
  const muted = isDarkTheme ? '#6B424D' : 'rgba(250,243,233,0.78)';
  const accent = isDarkTheme ? '#8F6B24' : '#E8C97A';

  return (
    <section dir="ltr" className="px-5 py-4">
      <div
        className="relative overflow-hidden rounded-2xl border p-6 text-center shadow-xl"
        style={{ backgroundColor: bg, borderColor: accent, color: ink }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 rounded-xl border opacity-35"
          style={{ borderColor: accent }}
        />

        <p
          className="relative z-10 inline-flex items-center gap-1.5 font-sans text-[9px] font-semibold uppercase tracking-[0.24em]"
          style={{ color: accent }}
        >
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          <span>{dict.dateLabel} · <span className="whitespace-nowrap">{formatEventClock(event.startTime)}</span></span>
        </p>

        <h3 className="relative z-10 mt-2 font-serif text-3xl font-medium">
          {event.title}
        </h3>
        <p className="relative z-10 mt-1 font-sans text-xs uppercase tracking-[0.16em]" style={{ color: accent }}>
          {formatDate(event.dateIso)}
        </p>
        <p className="relative z-10 mt-2 font-serif text-base italic" style={{ color: muted }}>
          {event.venueName}
        </p>

        <div className="relative z-10 mt-4 flex justify-center">
          <AddToCalendarButton
            googleCalendarUrl={getGoogleCalendarUrl(event)}
            onDownloadIcs={() => onDownloadIcs(event)}
            label={dict.addToCalendar}
            borderColor={accent}
            textColor={ink}
          />
        </div>
      </div>
    </section>
  );
}
