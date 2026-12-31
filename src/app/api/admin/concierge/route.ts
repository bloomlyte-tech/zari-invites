import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyAdminRequest } from '@/lib/auth/verifyAdmin';
import { getAdminDb } from '@/lib/firebase/admin';
import { ConciergeStatusSchema } from '@/types/invitation';

const PatchConciergeSchema = z.object({
  orderId: z.string().trim().min(1).max(128),
  status: ConciergeStatusSchema,
});

export async function GET(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.ok) return auth.response;

  const adminDb = getAdminDb();
  if (!adminDb) {
    return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });
  }

  const snap = await adminDb
    .collection('concierge_orders')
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

  const parsed = PatchConciergeSchema.safeParse(body);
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

  const ref = adminDb.collection('concierge_orders').doc(parsed.data.orderId);
  const snap = await ref.get();
  if (!snap.exists) {
    return NextResponse.json({ error: 'Concierge order not found.' }, { status: 404 });
  }

  await ref.update({
    status: parsed.data.status,
    updatedAt: new Date().toISOString(),
    updatedBy: auth.uid,
  });

  return NextResponse.json({ ok: true, orderId: parsed.data.orderId, status: parsed.data.status });
}
