import { getAdminDb } from '@/lib/firebase/admin';
import { InvitationSchema, type Invitation } from '@/types/invitation';

export interface LoadedInvite {
  invitation: Invitation;
  blessings: Array<{ id: string; guestName: string; message: string }>;
  aiCacheCaptions: Record<string, string>;
}

function toIsoString(value: unknown): string | undefined {
  if (typeof value === 'string') return value;
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate: () => Date }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return undefined;
}

export async function loadPublishedInvitation(
  slug: string,
  options?: { includeBlessings?: boolean }
): Promise<LoadedInvite | null> {
  const db = getAdminDb();
  if (!db) return null;

  try {
    const snap = await db.collection('invitations').doc(slug).get();
    if (!snap.exists) return null;

    const raw = snap.data();
    if (!raw || raw.status !== 'published') return null;

    const normalized = {
      ...raw,
      slug,
      createdAt: toIsoString(raw.createdAt) ?? new Date().toISOString(),
      expiresAt:
        toIsoString(raw.expiresAt) ??
        new Date(Date.now() + 30 * 86400 * 1000).toISOString(),
      ...(raw.publishedAt !== undefined ? { publishedAt: toIsoString(raw.publishedAt) } : {}),
      ...(raw.archivedAt !== undefined ? { archivedAt: toIsoString(raw.archivedAt) } : {}),
    };

    const parsed = InvitationSchema.safeParse(normalized);
    if (!parsed.success) return null;

    const aiCacheRaw =
      raw.aiCache && typeof raw.aiCache === 'object'
        ? (raw.aiCache as Record<string, unknown>).captions
        : undefined;
    const aiCacheCaptions: Record<string, string> = {};
    if (aiCacheRaw && typeof aiCacheRaw === 'object') {
      for (const [k, v] of Object.entries(aiCacheRaw as Record<string, unknown>)) {
        if (typeof v === 'string') aiCacheCaptions[k] = v;
      }
    }

    const blessings: Array<{ id: string; guestName: string; message: string }> = [];
    if (
      options?.includeBlessings !== false &&
      parsed.data.interactiveExtras.blessingsWallEnabled
    ) {
      const rsvpSnap = await db
        .collection('invitations')
        .doc(slug)
        .collection('rsvps')
        .orderBy('createdAt', 'desc')
        .limit(20)
        .get();

      rsvpSnap.forEach((doc) => {
        const d = doc.data();
        if (typeof d.blessingMessage === 'string' && d.blessingMessage.trim().length > 0) {
          blessings.push({
            id: doc.id,
            guestName: String(d.guestName ?? 'Guest'),
            message: d.blessingMessage.trim(),
          });
        }
      });
    }

    return { invitation: parsed.data, blessings, aiCacheCaptions };
  } catch (err) {
    console.error('[invite-ssr] Failed to load invitation:', err);
    return null;
  }
}

export function formatPrimaryEventSummary(invitation: Invitation): {
  dateLabel: string;
  venueLabel: string;
  description: string;
} {
  const first = invitation.subEvents[0];
  let dateLabel = '';
  if (first?.dateIso) {
    try {
      const d = new Date(`${first.dateIso}T12:00:00Z`);
      if (!Number.isNaN(d.getTime())) {
        dateLabel = new Intl.DateTimeFormat('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          timeZone: invitation.timezone || 'Asia/Kolkata',
        }).format(d);
      } else {
        dateLabel = first.dateIso;
      }
    } catch {
      dateLabel = first.dateIso;
    }
  }
  const timePart = first?.startTime ? ` · ${first.startTime}` : '';
  const fullDate = dateLabel ? `${dateLabel}${timePart}` : '';
  const venueLabel = first?.venueName ?? '';

  const parts = [fullDate, venueLabel].filter(Boolean);
  const description =
    parts.length > 0
      ? `${parts.join(' · ')} — ${invitation.headline}`
      : invitation.headline;

  return {
    dateLabel: fullDate,
    venueLabel,
    description: description.slice(0, 200),
  };
}
