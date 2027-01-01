import type { Invitation, SubEvent } from '@/types/invitation';

function getEventTimestampMs(ev: SubEvent, timeZone: string): number {
  const [y, m, d] = ev.dateIso.split('-').map(Number);
  const [hh, mm] = ev.startTime.split(':').map(Number);
  if (!y || !m || !d) return Date.now();
  const approxUtc = Date.UTC(y, m - 1, d, hh || 0, mm || 0, 0);
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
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

function toCompactUtc(ms: number): string {
  return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

/**
 * BUG-13D: Primary "Add to Calendar" link opening Google Calendar directly
 * with properly encoded UTC timestamps and event timezone (`ctz`).
 */
export function buildGoogleCalendarUrl(invitation: Invitation, ev: SubEvent): string {
  const startMs = getEventTimestampMs(ev, invitation.timezone || 'Asia/Kolkata');
  let endMs = startMs + 2 * 60 * 60 * 1000;
  if (ev.endTime) {
    const [ey, em, ed] = ev.dateIso.split('-').map(Number);
    const [eh, emin] = ev.endTime.split(':').map(Number);
    if (ey && em && ed && Number.isFinite(eh)) {
      const candidateEnd = getEventTimestampMs(
        { ...ev, startTime: `${String(eh).padStart(2, '0')}:${String(emin || 0).padStart(2, '0')}` },
        invitation.timezone || 'Asia/Kolkata'
      );
      endMs = candidateEnd > startMs ? candidateEnd : candidateEnd + 24 * 60 * 60 * 1000;
    }
  }

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${invitation.hostNames} — ${ev.title}`,
    dates: `${toCompactUtc(startMs)}/${toCompactUtc(endMs)}`,
    details: `${invitation.headline}${ev.dressCode ? `\nDress Code: ${ev.dressCode}` : ''}`,
    location: `${ev.venueName}, ${ev.address}`,
    ctz: invitation.timezone || 'Asia/Kolkata',
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Secondary optional `.ics` download strictly for Apple / Outlook calendar users.
 * NEVER call this as the primary tap action.
 */
export function downloadIcsFile(invitation: Invitation, ev: SubEvent): void {
  const startMs = getEventTimestampMs(ev, invitation.timezone || 'Asia/Kolkata');
  const endMs = startMs + 2 * 60 * 60 * 1000;
  const escape = (s: string) => s.replace(/[\n,;]/g, ' ');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Zari//Bloomlite Technologies//EN',
    'BEGIN:VEVENT',
    `UID:${invitation.slug}-${ev.id}@zari.bloomlite.com`,
    `DTSTAMP:${toCompactUtc(Date.now())}`,
    `DTSTART:${toCompactUtc(startMs)}`,
    `DTEND:${toCompactUtc(endMs)}`,
    `SUMMARY:${escape(`${invitation.hostNames} — ${ev.title}`)}`,
    `LOCATION:${escape(`${ev.venueName}, ${ev.address}`)}`,
    `DESCRIPTION:${escape(invitation.headline)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${invitation.slug}-${ev.id}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}
