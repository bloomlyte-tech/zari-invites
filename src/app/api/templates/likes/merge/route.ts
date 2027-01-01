import { NextRequest, NextResponse } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { z } from 'zod';
import { getAdminAuth, getAdminDb } from '@/lib/firebase/admin';
import { THEME_MAP } from '@/lib/themes/registry';

const MergeSchema = z.object({
  deviceId: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9_-]{8,64}$/)
    .optional(),
  templateIds: z.array(z.string().trim().max(80)).max(60).default([]),
});

/**
 * Merges guest device likes into the signed-in user's account (`users/{uid}/likedTemplates`)
 * while deduplicating `templateStats/{id}/actors` so counts never double-increment (CR-42C).
 */
export async function POST(req: NextRequest) {
  const authHeader = req.headers.get('authorization') ?? '';
  const bearer = /^Bearer\s+(.+)$/i.exec(authHeader);
  if (!bearer) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const adminAuth = getAdminAuth();
  const adminDb = getAdminDb();
  if (!adminAuth || !adminDb) {
    return NextResponse.json({ error: 'Service unavailable' }, { status: 503 });
  }

  let uid: string;
  try {
    const decoded = await adminAuth.verifyIdToken(bearer[1]);
    uid = decoded.uid;
  } catch {
    return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
  }

  const parsed = MergeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid merge payload' }, { status: 400 });
  }

  const { deviceId, templateIds } = parsed.data;
  const validGuestIds = Array.from(new Set(templateIds.filter((id) => id in THEME_MAP)));
  const nowIso = new Date().toISOString();

  try {
    // 1. Load existing account likes
    const existingSnap = await adminDb.collection(`users/${uid}/likedTemplates`).get();
    const merged = new Set<string>(existingSnap.docs.map((d) => d.id));

    // 2. Merge each guest like cleanly without double-incrementing aggregate counts
    for (const templateId of validGuestIds) {
      merged.add(templateId);
      const statRef = adminDb.doc(`templateStats/${templateId}`);
      const userActorRef = statRef.collection('actors').doc(`u_${uid}`);
      const deviceActorRef = deviceId ? statRef.collection('actors').doc(`d_${deviceId}`) : null;
      const userLikeRef = adminDb.doc(`users/${uid}/likedTemplates/${templateId}`);

      await adminDb.runTransaction(async (tx) => {
        const [uActorSnap, dActorSnap] = await Promise.all([
          tx.get(userActorRef),
          deviceActorRef ? tx.get(deviceActorRef) : Promise.resolve(null),
        ]);

        tx.set(userLikeRef, { templateId, createdAt: nowIso }, { merge: true });

        if (!uActorSnap.exists) {
          tx.set(userActorRef, { templateId, uid, createdAt: nowIso });
          // Only increment if device actor wasn't already counted
          if (dActorSnap && dActorSnap.exists) {
            tx.delete(deviceActorRef!);
          } else {
            tx.set(statRef, { likeCount: FieldValue.increment(1) }, { merge: true });
          }
        } else if (dActorSnap && dActorSnap.exists) {
          tx.delete(deviceActorRef!);
        }
      });
    }

    return NextResponse.json({ ok: true, likedIds: Array.from(merged) });
  } catch {
    return NextResponse.json({ error: 'Could not merge likes' }, { status: 500 });
  }
}
