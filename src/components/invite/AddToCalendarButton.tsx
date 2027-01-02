'use client';

import { useState } from 'react';
import { CalendarPlus, ChevronDown } from 'lucide-react';

interface AddToCalendarButtonProps {
  googleCalendarUrl: string;
  onDownloadIcs: () => void;
  label: string;
  icsLabel?: string;
  className?: string;
  borderColor?: string;
  textColor?: string;
  compact?: boolean;
}

/**
 * BUG-13D: Primary tap opens Google Calendar directly (`target="_blank"`).
 * `.ics` download is strictly tucked inside a quiet secondary popover option
 * so no guest ever gets an unwanted automatic file download.
 */
export function AddToCalendarButton({
  googleCalendarUrl,
  onDownloadIcs,
  label,
  icsLabel = 'Other Calendar (.ics)',
  className = '',
  borderColor,
  textColor,
  compact = false,
}: AddToCalendarButtonProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className={`relative inline-flex shrink-0 items-center whitespace-nowrap ${className}`} dir="ltr">
      <a
        href={googleCalendarUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-s-full border font-sans font-semibold uppercase tracking-[0.14em] transition-opacity hover:opacity-85 ${
          compact ? 'min-h-[36px] px-3 text-[9px]' : 'min-h-[42px] px-4 text-[10px]'
        }`}
        style={{ borderColor, color: textColor }}
      >
        <CalendarPlus className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span className="whitespace-nowrap">{label}</span>
      </a>
      <button
        type="button"
        aria-label={icsLabel}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((v) => !v)}
        className={`inline-flex shrink-0 items-center justify-center rounded-e-full border border-s-0 transition-opacity hover:opacity-85 ${
          compact ? 'min-h-[36px] w-7' : 'min-h-[42px] w-8'
        }`}
        style={{ borderColor, color: textColor }}
      >
        <ChevronDown className="h-3 w-3 shrink-0" aria-hidden="true" />
      </button>

      {menuOpen && (
        <div
          className="absolute bottom-[calc(100%+6px)] end-0 z-40 min-w-[168px] rounded-xl border border-[#C8A24A]/45 bg-[#111113]/95 p-1 text-start shadow-2xl backdrop-blur-md"
        >
          <a
            href={googleCalendarUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMenuOpen(false)}
            className="block rounded-lg px-3 py-2 text-[11px] font-medium text-[#F2D88F] hover:bg-[#C8A24A]/15"
          >
            Google Calendar
          </a>
          <button
            type="button"
            onClick={() => {
              onDownloadIcs();
              setMenuOpen(false);
            }}
            className="block w-full rounded-lg px-3 py-2 text-start text-[11px] text-[#FAF6F0]/80 hover:bg-[#C8A24A]/15"
          >
            {icsLabel}
          </button>
        </div>
      )}
    </div>
  );
}
