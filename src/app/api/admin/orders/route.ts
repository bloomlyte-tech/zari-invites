import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyAdminRequest } from '@/lib/auth/verifyAdmin';
import { getAdminDb } from '@/lib/firebase/admin';
import { getAppSettings } from '@/lib/config/defaultSettings';

const PatchOrderSchema = z.object({
  orderId: z.string().trim().min(1).max(128),
  action: z.enum(['approve', 'reject']),
});

export async function GET(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.ok) return auth.response;

  const adminDb = getAdminDb();
  if (!adminDb) {
    return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });
  }

  const snap = await adminDb
    .collection('orders')
    .orderBy('createdAt', 'desc')
    .limit(100)
    .get();

  const orders = snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }));

  return NextResponse.json({ orders });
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

  const parsed = PatchOrderSchema.safeParse(body);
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

  const { orderId, action } = parsed.data;
  const settings = await getAppSettings();
  const orderRef = adminDb.collection('orders').doc(orderId);
  const nowIso = new Date().toISOString();

  try {
    const result = await adminDb.runTransaction(async (tx) => {
      // 1. All reads first (Firestore requires every read before any write)
      const orderSnap = await tx.get(orderRef);
      if (!orderSnap.exists) {
        return { status: 404 as const, error: 'Order not found.' };
      }

      const order = orderSnap.data() ?? {};
      if (order.status !== 'pending_verification') {
        return {
          status: 409 as const,
          error: `Order is already ${String(order.status)}.`,
        };
      }

      if (action === 'reject') {
        tx.update(orderRef, {
          status: 'rejected',
          reviewedBy: auth.uid,
          reviewedAt: nowIso,
        });
        return { status: 200 as const, newStatus: 'rejected' as const };
      }

      // Approve & atomically unlock invitation tier + remove watermark
      const slug = String(order.slug ?? '');
      const planTier = (['classic', 'royal', 'concierge'].includes(String(order.planTier))
        ? String(order.planTier)
        : 'classic') as 'classic' | 'royal' | 'concierge';

      const validityDays = settings.limits[planTier]?.validityDays ?? 180;
      const expiresAt = new Date(Date.now() + validityDays * 86400 * 1000).toISOString();

      const inviteRef = slug ? adminDb.collection('invitations').doc(slug) : null;
      const inviteSnap = inviteRef ? await tx.get(inviteRef) : null;

      // 2. All writes after reads
      tx.update(orderRef, {
        status: 'approved',
        reviewedBy: auth.uid,
        reviewedAt: nowIso,
      });

      if (inviteRef && inviteSnap?.exists) {
        tx.update(inviteRef, {
          planTier,
          watermarkEnabled: false,
          status: 'published',
          paymentStatus: 'paid',
          expiresAt,
          updatedAt: nowIso,
        });
      }

      return {
        status: 200 as const,
        newStatus: 'approved' as const,
        slug,
        planTier,
        expiresAt,
      };
    });

    if (result.status !== 200) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error('[api/admin/orders] Transaction failed:', err);
    return NextResponse.json({ error: 'Order update failed.' }, { status: 500 });
  }
}
