import { notFound } from 'next/navigation';
import { getAdminDb } from '@/lib/firebase/admin';
import { InvitationSchema, type Invitation } from '@/types/invitation';
import { InvitationExperience } from '@/components/invite/InvitationExperience';

export const dynamic = 'force-dynamic';

interface LoadedInvite {
  invitation: Invitation;
  blessings: Array<{ id: string; guestName: string; message: string }>;
}

function toIsoString(value: unknown): string | undefined {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object' && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return undefined;
}

async function loadPublishedInvitation(slug: string): Promise<LoadedInvite | null> {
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
      expiresAt: toIsoString(raw.expiresAt) ?? new Date(Date.now() + 30 * 86400 * 1000).toISOString(),
    };

    const parsed = InvitationSchema.safeParse(normalized);
    if (!parsed.success) return null;

    const blessings: Array<{ id: string; guestName: string; message: string }> = [];
    if (parsed.data.interactiveExtras.blessingsWallEnabled) {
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

    return { invitation: parsed.data, blessings };
  } catch (err) {
    console.error('[invite-ssr] Failed to load invitation:', err);
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const loaded = await loadPublishedInvitation(slug);
  if (!loaded) return { title: 'Invitation Not Found — Zari' };

  return {
    title: `${loaded.invitation.hostNames} — ${loaded.invitation.eventCategory} | Zari`,
    description: loaded.invitation.headline,
  };
}

export default async function LiveInvitationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const loaded = await loadPublishedInvitation(slug);
  if (!loaded) notFound();

  return (
    <InvitationExperience
      invitation={loaded.invitation}
      initialBlessings={loaded.blessings}
    />
  );
}
