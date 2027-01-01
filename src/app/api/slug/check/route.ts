import { NextRequest, NextResponse } from 'next/server';
import { SlugSchema } from '@/types/invitation';
import { getAdminAuth, getAdminDb } from '@/lib/firebase/admin';

export const dynamic = 'force-dynamic';

function buildSuggestion(baseSlug: string): string {
  const trimmed = baseSlug.replace(/-\d+$/, '').slice(0, 44);
  return `${trimmed || 'celebration'}-2`;
}

/**
 * Lightweight live slug availability check (BUG-18A).
 * Returns zero PII — only availability boolean, optional ownership flag
 * (strictly when Bearer ID token is verified server-side), and a suggested alternative.
 */
export async function GET(req: NextRequest) {
  const rawSlug = (req.nextUrl.searchParams.get('slug') ?? '').trim().toLowerCase();
  const parsed = SlugSchema.safeParse(rawSlug);
  if (!parsed.success) {
    return NextResponse.json({
      available: false,
      reason: 'invalid',
      message: parsed.error.issues[0]?.message ?? 'Use 3–48 lowercase letters, numbers, or hyphens.',
      suggestion: buildSuggestion(rawSlug.replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '')),
    });
  }

  const slug = parsed.data;
  const adminDb = getAdminDb();
  if (!adminDb) {
    return NextResponse.json(
      { available: true, checked: false, message: 'Availability check temporarily offline.' },
      { status: 200 }
    );
  }

  let callerUid: string | null = null;
  const authHeader = req.headers.get('authorization') ?? '';
  const bearer = /^Bearer\s+(.+)$/i.exec(authHeader);
  if (bearer) {
    const adminAuth = getAdminAuth();
    if (adminAuth) {
      try {
        const decoded = await adminAuth.verifyIdToken(bearer[1]);
        callerUid = decoded.uid;
      } catch {
        callerUid = null;
      }
    }
  }

  try {
    const snap = await adminDb.doc(`invitations/${slug}`).get();
    if (!snap.exists) {
      return NextResponse.json({ available: true, checked: true });
    }

    const ownerUid = String(snap.data()?.ownerUid ?? '');
    if (callerUid && ownerUid && ownerUid === callerUid) {
      return NextResponse.json({
        available: true,
        ownedByYou: true,
        checked: true,
      });
    }

    // Suggest the first free numeric suffix (-2, -3, -4)
    let suggestion = `${slug.replace(/-\d+$/, '').slice(0, 44)}-2`;
    for (const suffix of [2, 3, 4]) {
      const candidate = `${slug.replace(/-\d+$/, '').slice(0, 44)}-${suffix}`;
      const candSnap = await adminDb.doc(`invitations/${candidate}`).get();
      if (!candSnap.exists) {
        suggestion = candidate;
        break;
      }
    }

    return NextResponse.json({
      available: false,
      reason: 'taken',
      suggestion,
      checked: true,
    });
  } catch {
    return NextResponse.json(
      { available: true, checked: false, message: 'Could not verify right now.' },
      { status: 200 }
    );
  }
}
