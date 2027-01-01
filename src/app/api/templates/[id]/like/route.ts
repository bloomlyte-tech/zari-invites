import { NextRequest, NextResponse } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { z } from 'zod';
import { getAdminAuth, getAdminDb } from '@/lib/firebase/admin';
import { THEME_MAP } from '@/lib/themes/registry';

const LikeBodySchema = z.object({
  action: z.enum(['like', 'unlike']),
  deviceId: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9_-]{8,64}$/)
    .optional(),
});

// Lightweight per-IP rate limiter (30 toggles/minute)
const RATE_MAX = 30;
const RATE_WINDOW_MS = 60_000;
const ipHits = new Map<string, { count: number; resetAt: number }>();

function allowIp(ip: string): boolean {
  const now = Date.now();
  const bucket = ipHits.get(ip);
  if (!bucket || now > bucket.resetAt) {
    ipHits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (bucket.count >= RATE_MAX) return false;
  bucket.count += 1;
  return true;
}

/**
 * Atomic template like toggle with actor deduplication (CR-42C).
 * Supports both anonymous device actors (`d_<deviceId>`) and signed-in users (`u_<uid>`).
 */
export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'anon';
  if (!allowIp(ip)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const { id: templateId } = await context.params;
  if (!templateId || !(templateId in THEME_MAP)) {
    return NextResponse.json({ error: 'Template not found' }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const parsed = LikeBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid like payload' }, { status: 400 });
  }

  const adminDb = getAdminDb();
  if (!adminDb) {
    return NextResponse.json({ ok: true, count: null, offline: true });
  }

  let uid: string | null = null;
  const authHeader = req.headers.get('authorization') ?? '';
  const bearer = /^Bearer\s+(.+)$/i.exec(authHeader);
  if (bearer) {
    const adminAuth = getAdminAuth();
    if (adminAuth) {
      try {
        const decoded = await adminAuth.verifyIdToken(bearer[1]);
        uid = decoded.uid;
      } catch {
        uid = null;
      }
    }
  }

  const { action, deviceId } = parsed.data;
  const actorId = uid ? `u_${uid}` : deviceId ? `d_${deviceId}` : null;
  if (!actorId) {
    return NextResponse.json({ error: 'Missing actor identifier' }, { status: 400 });
  }

  const statRef = adminDb.doc(`templateStats/${templateId}`);
  const actorRef = statRef.collection('actors').doc(actorId);
  const userLikeRef = uid ? adminDb.doc(`users/${uid}/likedTemplates/${templateId}`) : null;

  try {
    const nextCount = await adminDb.runTransaction(async (tx) => {
      const [statSnap, actorSnap] = await Promise.all([tx.get(statRef), tx.get(actorRef)]);
      const curCount = Math.max(0, Number(statSnap.data()?.likeCount ?? 0));
      const alreadyLiked = actorSnap.exists;

      if (action === 'like') {
        if (!alreadyLiked) {
          tx.set(actorRef, {
            templateId,
            uid: uid ?? null,
            createdAt: new Date().toISOString(),
          });
          tx.set(statRef, { likeCount: FieldValue.increment(1) }, { merge: true });
          if (userLikeRef) {
            tx.set(userLikeRef, { templateId, createdAt: new Date().toISOString() }, { merge: true });
          }
          return curCount + 1;
        }
        return curCount;
      } else {
        if (alreadyLiked) {
          tx.delete(actorRef);
          const decremented = Math.max(0, curCount - 1);
          tx.set(statRef, { likeCount: decremented }, { merge: true });
          if (userLikeRef) tx.delete(userLikeRef);
          return decremented;
        }
        if (userLikeRef) tx.delete(userLikeRef);
        return curCount;
      }
    });

    return NextResponse.json({ ok: true, count: nextCount, liked: action === 'like' });
  } catch {
    return NextResponse.json({ error: 'Could not update like' }, { status: 500 });
  }
}
