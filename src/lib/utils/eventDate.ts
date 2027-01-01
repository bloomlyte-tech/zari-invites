/**
 * Timezone-aware event date guards & formatting helpers (BUG-21 #3 & #14).
 */

export function getTodayInTimezone(timeZone: string): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: timeZone || 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // Fallback to UTC ISO date
  }
  return new Date().toISOString().slice(0, 10);
}

/**
 * Returns the exact UTC epoch ms for a local date/time in an IANA timezone.
 */
export function getEventTimestampMs(
  dateIso: string,
  startTime: string,
  timeZone: string
): number {
  const [y, m, d] = (dateIso ?? '').split('-').map(Number);
  const [hh, mm] = (startTime ?? '00:00').split(':').map(Number);
  if (!y || !m || !d) return 0;
  const approxUtc = Date.UTC(y, m - 1, d, Number.isFinite(hh) ? hh : 0, Number.isFinite(mm) ? mm : 0, 0);
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timeZone || 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const parts = Object.fromEntries(
      formatter.formatToParts(new Date(approxUtc)).map((p) => [p.type, p.value])
    );
    const tzAsUtc = Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour === '24' ? '0' : parts.hour),
      Number(parts.minute),
      Number(parts.second)
    );
    return approxUtc - (tzAsUtc - approxUtc);
  } catch {
    return approxUtc;
  }
}

export type EventTimePhase = 'future' | 'today' | 'past';

/**
 * Classifies an event relative to "now" in the invitation's configured timezone:
 * - 'future': calendar day is after today (or later today)
 * - 'today': same calendar day in event TZ
 * - 'past': calendar day is before today in event TZ
 */
export function classifyEventPhase(dateIso: string, timeZone: string): EventTimePhase {
  const clean = (dateIso ?? '').trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return 'future';
  const today = getTodayInTimezone(timeZone);
  if (clean < today) return 'past';
  if (clean === today) return 'today';
  return 'future';
}

export function isEventDatePast(dateIso: string, timeZone: string): boolean {
  return classifyEventPhase(dateIso, timeZone) === 'past';
}

/** Formats 24h HH:mm into compact 12-hour clock label (e.g. "12:45 PM", "7:30 PM"). */
export function formatEventClock(hhmm?: string): string {
  const raw = (hhmm ?? '').trim();
  const match = /^(\d{1,2}):(\d{2})/.exec(raw);
  if (!match) return raw || '12:00 PM';
  const h = Number(match[1]);
  const m = match[2];
  if (!Number.isFinite(h)) return raw;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m} ${suffix}`;
}

export function parseEventMinutes(hhmm?: string): number {
  const match = /^(\d{1,2}):(\d{2})/.exec((hhmm ?? '').trim());
  if (!match) return 12 * 60;
  return Number(match[1]) * 60 + Number(match[2]);
}
