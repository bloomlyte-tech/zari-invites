import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';

export const dynamic = 'force-dynamic';

/**
 * Bulk read aggregate template like counts (CR-42C).
 * Single query keeps /themes and / Firestore read costs minimal.
 */
export async function GET() {
  const adminDb = getAdminDb();
  if (!adminDb) {
    return NextResponse.json({ counts: {} });
  }

  try {
    const snap = await adminDb.collection('templateStats').get();
    const counts: Record<string, number> = {};
    snap.forEach((docSnap) => {
      const n = docSnap.data()?.likeCount;
      if (typeof n === 'number' && Number.isFinite(n) && n > 0) {
        counts[docSnap.id] = Math.floor(n);
      }
    });
    return NextResponse.json(
      { counts },
      { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60' } }
    );
  } catch {
    return NextResponse.json({ counts: {} });
  }
}
