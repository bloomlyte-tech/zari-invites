'use client';

interface EditorialDateCrestProps {
  dateIso: string;
  startTime?: string;
  accent: string;
  accentSoft: string;
  ink: string;
  inkMuted: string;
  locale?: string;
}

/**
 * Reusable print-stationery 3-column Editorial Date Crest (CR-27).
 * Small spaced year above a large serif day numeral, flanked left/right by
 * hairline-framed MONTH and WEEKDAY, with event time centered underneath.
 * Locked dir="ltr" so numerals never reorder inside Urdu RTL invitations.
 */
export function EditorialDateCrest({
  dateIso,
  startTime,
  accent,
  accentSoft,
  ink,
  inkMuted,
  locale = 'en',
}: EditorialDateCrestProps) {
  const [y, m, d] = dateIso.split('-').map(Number);
  const valid = Boolean(y && m && d);
  const dateObj = valid ? new Date(Date.UTC(y, m - 1, d, 12, 0, 0)) : null;
  const intlLocale = locale === 'ur' ? 'en-US' : locale;

  let monthLabel = 'FEB';
  let weekdayLabel = 'SUNDAY';
  let dayLabel = '14';
  let yearLabel = '2027';

  if (dateObj) {
    try {
      monthLabel = new Intl.DateTimeFormat(intlLocale, {
        month: 'short',
        timeZone: 'UTC',
      })
        .format(dateObj)
        .toUpperCase();
      weekdayLabel = new Intl.DateTimeFormat(intlLocale, {
        weekday: 'short',
        timeZone: 'UTC',
      })
        .format(dateObj)
        .toUpperCase();
      dayLabel = String(d).padStart(2, '0');
      yearLabel = String(y);
    } catch {
      // keep safe defaults
    }
  }

  return (
    <div
      dir="ltr"
      className="mx-auto flex w-full max-w-[270px] flex-col items-center gap-1.5 py-2 text-center"
    >
      <span
        className="font-sans text-[10px] font-medium tracking-[0.34em]"
        style={{ color: accent }}
      >
        {yearLabel}
      </span>

      <div className="grid w-full grid-cols-[1fr_auto_1fr] items-center gap-3">
        <span
          className="border-y py-1.5 font-sans text-[10px] font-semibold tracking-[0.2em]"
          style={{ borderColor: accentSoft, color: inkMuted }}
        >
          {monthLabel}
        </span>

        <span
          className="px-1 font-serif text-5xl font-medium leading-none tabular-nums"
          style={{ color: ink }}
        >
          {dayLabel}
        </span>

        <span
          className="border-y py-1.5 font-sans text-[10px] font-semibold tracking-[0.2em]"
          style={{ borderColor: accentSoft, color: inkMuted }}
        >
          {weekdayLabel}
        </span>
      </div>

      {startTime && (
        <span
          className="mt-0.5 font-sans text-[10px] font-medium uppercase tracking-[0.22em]"
          style={{ color: accent }}
        >
          {startTime}
        </span>
      )}
    </div>
  );
}
