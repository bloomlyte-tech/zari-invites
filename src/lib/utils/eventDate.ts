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

/** Normalizes legacy IANA alias `Asia/Calcutta` → `Asia/Kolkata` for UI display. */
export function formatDisplayTimezone(tz?: string): string {
  const clean = (tz ?? '').trim() || 'Asia/Kolkata';
  return clean === 'Asia/Calcutta' ? 'Asia/Kolkata' : clean;
}

/** Formats YYYY-MM-DD into a human-friendly UTC-safe date (e.g. "Sun, Feb 14, 2027"). */
export function formatPrettyEventDate(dateIso?: string): string {
  const raw = (dateIso ?? '').trim().slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (!match) return raw;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0));
  try {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(date);
  } catch {
    return raw;
  }
}

export function parseEventMinutes(hhmm?: string): number {
  const match = /^(\d{1,2}):(\d{2})/.exec((hhmm ?? '').trim());
  if (!match) return 12 * 60;
  return Number(match[1]) * 60 + Number(match[2]);
}

export const POST_EVENT_GRACE_MS = 6 * 3600 * 1000;

/**
 * Returns the maximum UTC epoch ms across all sub-events (uses `endTime` if set, else `startTime`).
 */
export function getFinalEventTimestampMs(
  subEvents: Array<{ dateIso: string; startTime: string; endTime?: string }>,
  timeZone: string
): number {
  let maxMs = 0;
  for (const ev of subEvents) {
    const ms = getEventTimestampMs(ev.dateIso, ev.endTime || ev.startTime || '23:59', timeZone);
    if (ms > maxMs) maxMs = ms;
  }
  return maxMs;
}

/**
 * CR-43: True when `now` (in event TZ) is past final event date/time + 6 hours.
 */
export function isPostEventMode(
  subEvents: Array<{ dateIso: string; startTime: string; endTime?: string }>,
  timeZone: string,
  nowMs: number = Date.now()
): boolean {
  const finalMs = getFinalEventTimestampMs(subEvents, timeZone);
  if (!finalMs) return false;
  return nowMs > finalMs + POST_EVENT_GRACE_MS;
}

function getOrdinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

/**
 * Computes the next anniversary number (e.g. "1st", "2nd") and days remaining.
 */
export function getNextAnniversaryInfo(
  firstEventDateIso: string,
  timeZone: string
): { ordinal: string; daysRemaining: number; isToday: boolean } {
  const clean = (firstEventDateIso ?? '').trim().slice(0, 10);
  const parts = clean.split('-').map(Number);
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
    return { ordinal: '1st', daysRemaining: 365, isToday: false };
  }
  const [evYear, evMonth, evDay] = parts;
  const todayStr = getTodayInTimezone(timeZone);
  const [ty, tm, td] = todayStr.split('-').map(Number);
  const todayUtc = Date.UTC(ty, tm - 1, td);

  let nextYear = Math.max(evYear + 1, ty);
  let targetUtc = Date.UTC(nextYear, evMonth - 1, evDay);
  if (targetUtc < todayUtc) {
    nextYear += 1;
    targetUtc = Date.UTC(nextYear, evMonth - 1, evDay);
  }
  const count = Math.max(1, nextYear - evYear);
  const daysRemaining = Math.max(0, Math.round((targetUtc - todayUtc) / 86400000));
  return {
    ordinal: getOrdinal(count),
    daysRemaining,
    isToday: daysRemaining === 0,
  };
}

/**
 * Days left before an invitation's `expiresAt` timestamp (for host-only renewal notice).
 */
export function getDaysUntilExpiry(expiresAtIso?: string): number | null {
  if (!expiresAtIso) return null;
  const ms = Date.parse(expiresAtIso);
  if (Number.isNaN(ms)) return null;
  return Math.ceil((ms - Date.now()) / 86400000);
}
