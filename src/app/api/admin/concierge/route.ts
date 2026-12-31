import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyAdminRequest } from '@/lib/auth/verifyAdmin';
import { getAdminDb } from '@/lib/firebase/admin';
import { ConciergeStatusSchema, SlugSchema, httpsUrlSchema } from '@/types/invitation';

const PatchConciergeSchema = z.object({
  orderId: z.string().trim().min(1).max(128),
  status: ConciergeStatusSchema.optional(),
  revisionsUsed: z.number().int().min(0).max(10).optional(),
  slug: SlugSchema.optional(),
  voiceNoteUrl: z.union([z.literal(''), httpsUrlSchema]).optional(),
  customMonogram: z.string().trim().max(8).optional(),
  customMonogramUrl: z.union([z.literal(''), httpsUrlSchema]).optional(),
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

  const existing = snap.data() ?? {};
  const nowIso = new Date().toISOString();
  const orderPatch: Record<string, unknown> = {
    updatedAt: nowIso,
    updatedBy: auth.uid,
  };

  if (parsed.data.status !== undefined) orderPatch.status = parsed.data.status;
  if (parsed.data.revisionsUsed !== undefined) orderPatch.revisionsUsed = parsed.data.revisionsUsed;
  if (parsed.data.slug !== undefined) orderPatch.slug = parsed.data.slug;
  if (parsed.data.voiceNoteUrl !== undefined) orderPatch.voiceNoteUrl = parsed.data.voiceNoteUrl;
  if (parsed.data.customMonogram !== undefined) orderPatch.customMonogram = parsed.data.customMonogram;
  if (parsed.data.customMonogramUrl !== undefined) {
    orderPatch.customMonogramUrl = parsed.data.customMonogramUrl;
  }

  await ref.update(orderPatch);

  // Sync studio fulfillment assets directly to the linked invitation document when present
  const targetSlug = parsed.data.slug ?? (typeof existing.slug === 'string' ? existing.slug : '');
  let invitationUpdated = false;
  if (
    targetSlug &&
    (parsed.data.voiceNoteUrl !== undefined ||
      parsed.data.customMonogram !== undefined ||
      parsed.data.customMonogramUrl !== undefined)
  ) {
    const invRef = adminDb.collection('invitations').doc(targetSlug);
    const invSnap = await invRef.get();
    if (invSnap.exists) {
      const invPatch: Record<string, unknown> = { updatedAt: nowIso };
      if (parsed.data.voiceNoteUrl !== undefined) invPatch.voiceNoteUrl = parsed.data.voiceNoteUrl;
      if (parsed.data.customMonogram !== undefined) {
        invPatch.customMonogram = parsed.data.customMonogram;
      }
      if (parsed.data.customMonogramUrl !== undefined) {
        invPatch.customMonogramUrl = parsed.data.customMonogramUrl;
      }
      await invRef.update(invPatch);
      invitationUpdated = true;
    }
  }

  return NextResponse.json({
    ok: true,
    orderId: parsed.data.orderId,
    invitationUpdated,
    slug: targetSlug || undefined,
    status: parsed.data.status ?? existing.status,
  });
}
