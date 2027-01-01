import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyAdminRequest } from '@/lib/auth/verifyAdmin';
import { getAdminDb } from '@/lib/firebase/admin';
import { SlugSchema } from '@/types/invitation';

const PatchModerationSchema = z.object({
  slug: SlugSchema,
  status: z.enum(['published', 'blocked']),
});

export async function GET(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.ok) return auth.response;

  const adminDb = getAdminDb();
  if (!adminDb) {
    return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });
  }

  const [invitesSnap, pendingOrdersSnap] = await Promise.all([
    adminDb.collection('invitations').orderBy('createdAt', 'desc').limit(100).get(),
    adminDb
      .collection('orders')
      .where('status', '==', 'pending_verification')
      .get(),
  ]);

  let totalAiCreditsUsed = 0;
  const invitations = invitesSnap.docs.map((docSnap) => {
    const d = docSnap.data();
    const credits = Number(d.aiCreditsUsed ?? 0);
    totalAiCreditsUsed += Number.isFinite(credits) ? credits : 0;
    return {
      slug: docSnap.id,
      hostNames: String(d.hostNames ?? ''),
      planTier: String(d.planTier ?? 'draft'),
      status: String(d.status ?? 'draft'),
      watermarkEnabled: Boolean(d.watermarkEnabled ?? false),
      aiCreditsUsed: credits,
      createdAt: String(d.createdAt ?? ''),
    };
  });

  return NextResponse.json({
    stats: {
      totalInvitations: invitations.length,
      pendingOrders: pendingOrdersSnap.size,
      totalAiCreditsUsed,
    },
    invitations,
  });
}

export async function PATCH(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = PatchModerationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed.', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const adminDb = getAdminDb();
  if (!adminDb) {
    return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });
  }

  const ref = adminDb.collection('invitations').doc(parsed.data.slug);
  const snap = await ref.get();
  if (!snap.exists) {
    return NextResponse.json({ error: 'Invitation not found.' }, { status: 404 });
  }

  await ref.update({
    status: parsed.data.status,
    updatedAt: new Date().toISOString(),
  });

  return NextResponse.json({
    ok: true,
    slug: parsed.data.slug,
    status: parsed.data.status,
  });
}
