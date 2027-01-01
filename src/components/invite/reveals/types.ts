import type { ThemePalette } from '@/lib/themes/registry';
import type { Dictionary } from '@/lib/i18n';

export interface DateRevealProps {
  dateIso: string;
  formattedDate: string;
  startTime: string;
  palette: ThemePalette;
  dict: Dictionary;
  prefersReduced: boolean;
  onRevealComplete?: () => void;
  onAddToCalendar?: () => void;
}

export function getDateParts(dateIso: string): { day: string; month: string; year: string } {
  const [y, m, d] = dateIso.split('-').map(Number);
  if (!y || !m || !d) return { day: '14', month: 'FEB', year: '2027' };
  const date = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const month = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' })
    .format(date)
    .toUpperCase();
  return {
    day: String(d).padStart(2, '0'),
    month,
    year: String(y),
  };
}

export function getHijriDateLabel(dateIso: string): string | null {
  const [y, m, d] = dateIso.split('-').map(Number);
  if (!y || !m || !d) return null;
  try {
    const date = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
    return new Intl.DateTimeFormat('en-u-ca-islamic', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(date);
  } catch {
    return null;
  }
}
