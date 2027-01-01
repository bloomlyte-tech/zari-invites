import { NextRequest, NextResponse } from 'next/server';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { z } from 'zod';
import { verifyAdminRequest } from '@/lib/auth/verifyAdmin';
import { getAdminDb } from '@/lib/firebase/admin';
import {
  COUPON_CODE_REGEX,
  normalizeCouponCode,
  serializeExpiresAt,
} from '@/lib/coupons/couponMath';

const CouponTierEnum = z.enum(['ROYAL', 'CONCIERGE']);

const CreateCouponSchema = z
  .object({
    code: z
      .string()
      .transform((v) => normalizeCouponCode(v))
      .refine((v) => COUPON_CODE_REGEX.test(v), 'Code must be 3–24 chars: A-Z, 0-9, _ or -.'),
    discountType: z.enum(['PERCENT', 'FLAT']),
    discountValue: z.number().finite().positive().max(100000),
    applicableTiers: z.array(CouponTierEnum).min(1).max(2),
    maxUses: z.number().int().min(1).max(1000000),
    perUserLimit: z.number().int().min(1).max(100).default(1),
    expiresAt: z.string().trim().nullable().optional(),
    isActive: z.boolean().default(true),
    campaignNote: z.string().trim().max(200).default(''),
  })
  .refine(
    (d) => (d.discountType === 'PERCENT' ? d.discountValue >= 1 && d.discountValue <= 100 : d.discountValue >= 1),
    {
      message: 'Percentage discounts must be between 1 and 100.',
      path: ['discountValue'],
    }
  );

const PatchCouponSchema = z
  .object({
    code: z
      .string()
      .transform((v) => normalizeCouponCode(v))
      .refine((v) => COUPON_CODE_REGEX.test(v), 'Invalid coupon code.'),
    discountType: z.enum(['PERCENT', 'FLAT']).optional(),
    discountValue: z.number().finite().positive().max(100000).optional(),
    applicableTiers: z.array(CouponTierEnum).min(1).max(2).optional(),
    maxUses: z.number().int().min(1).max(1000000).optional(),
    perUserLimit: z.number().int().min(1).max(100).optional(),
    expiresAt: z.string().trim().nullable().optional(),
    isActive: z.boolean().optional(),
    campaignNote: z.string().trim().max(200).optional(),
  });

function parseExpiryToTimestamp(raw: string | null | undefined): Timestamp | null {
  if (!raw || !raw.trim()) return null;
  const ms = Date.parse(raw);
  if (!Number.isFinite(ms)) return null;
  return Timestamp.fromMillis(ms);
}

function serializeCouponDoc(id: string, data: FirebaseFirestore.DocumentData) {
  return {
    code: String(data.code ?? id),
    discountType: data.discountType === 'FLAT' ? 'FLAT' : 'PERCENT',
    discountValue: Number(data.discountValue ?? 0),
    applicableTiers: Array.isArray(data.applicableTiers) ? data.applicableTiers : [],
    maxUses: Number(data.maxUses ?? 0),
    usedCount: Number(data.usedCount ?? 0),
    perUserLimit: Number(data.perUserLimit ?? 1),
    expiresAt: serializeExpiresAt(data.expiresAt),
    isActive: data.isActive === true,
    campaignNote: typeof data.campaignNote === 'string' ? data.campaignNote : '',
    createdAt: serializeExpiresAt(data.createdAt),
    updatedAt: serializeExpiresAt(data.updatedAt),
  };
}

export async function GET(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.ok) return auth.response;

  const adminDb = getAdminDb();
  if (!adminDb) {
    return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });
  }

  try {
    const snap = await adminDb.collection('coupons').limit(200).get();
    const coupons = snap.docs
      .map((d) => serializeCouponDoc(d.id, d.data()))
      .sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? '') || a.code.localeCompare(b.code));
    return NextResponse.json({ coupons });
  } catch (err) {
    console.error('[api/admin/coupons] GET failed:', err);
    return NextResponse.json({ error: 'Failed to load coupons.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = CreateCouponSchema.safeParse(body);
  if (!parsed.success) {
    const firstErr = parsed.error.issues[0]?.message ?? 'Validation failed.';
    return NextResponse.json({ error: firstErr, details: parsed.error.flatten() }, { status: 400 });
  }

  const adminDb = getAdminDb();
  if (!adminDb) {
    return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });
  }

  const d = parsed.data;
  const expiresTs = d.expiresAt ? parseExpiryToTimestamp(d.expiresAt) : null;
  if (d.expiresAt && !expiresTs) {
    return NextResponse.json({ error: 'Invalid expiry date.' }, { status: 400 });
  }

  const docRef = adminDb.collection('coupons').doc(d.code);
  try {
    const existsSnap = await docRef.get();
    if (existsSnap.exists) {
      return NextResponse.json(
        { error: `Coupon ${d.code} already exists.` },
        { status: 409 }
      );
    }

    await docRef.set({
      code: d.code,
      discountType: d.discountType,
      discountValue: Math.round(d.discountValue),
      applicableTiers: Array.from(new Set(d.applicableTiers)),
      maxUses: d.maxUses,
      usedCount: 0,
      perUserLimit: d.perUserLimit,
      expiresAt: expiresTs,
      isActive: d.isActive,
      campaignNote: d.campaignNote,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy: auth.uid,
    });

    const createdSnap = await docRef.get();
    return NextResponse.json(
      { ok: true, coupon: serializeCouponDoc(d.code, createdSnap.data() ?? {}) },
      { status: 201 }
    );
  } catch (err) {
    console.error('[api/admin/coupons] POST failed:', err);
    return NextResponse.json({ error: 'Failed to create coupon.' }, { status: 500 });
  }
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

  const parsed = PatchCouponSchema.safeParse(body);
  if (!parsed.success) {
    const firstErr = parsed.error.issues[0]?.message ?? 'Validation failed.';
    return NextResponse.json({ error: firstErr, details: parsed.error.flatten() }, { status: 400 });
  }

  const adminDb = getAdminDb();
  if (!adminDb) {
    return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });
  }

  const d = parsed.data;
  const docRef = adminDb.collection('coupons').doc(d.code);

  try {
    const snap = await docRef.get();
    if (!snap.exists) {
      return NextResponse.json({ error: 'Coupon not found.' }, { status: 404 });
    }

    const current = snap.data() ?? {};
    const effectiveType = d.discountType ?? (current.discountType === 'FLAT' ? 'FLAT' : 'PERCENT');
    const effectiveValue =
      d.discountValue !== undefined ? Math.round(d.discountValue) : Number(current.discountValue ?? 0);

    if (effectiveType === 'PERCENT' && (effectiveValue < 1 || effectiveValue > 100)) {
      return NextResponse.json(
        { error: 'Percentage discounts must be between 1 and 100.' },
        { status: 400 }
      );
    }

    const patch: Record<string, unknown> = {
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy: auth.uid,
    };

    if (d.discountType !== undefined) patch.discountType = d.discountType;
    if (d.discountValue !== undefined) patch.discountValue = effectiveValue;
    if (d.applicableTiers !== undefined) patch.applicableTiers = Array.from(new Set(d.applicableTiers));
    if (d.maxUses !== undefined) patch.maxUses = d.maxUses;
    if (d.perUserLimit !== undefined) patch.perUserLimit = d.perUserLimit;
    if (d.isActive !== undefined) patch.isActive = d.isActive;
    if (d.campaignNote !== undefined) patch.campaignNote = d.campaignNote;

    if (d.expiresAt !== undefined) {
      if (d.expiresAt === null || d.expiresAt === '') {
        patch.expiresAt = null;
      } else {
        const ts = parseExpiryToTimestamp(d.expiresAt);
        if (!ts) {
          return NextResponse.json({ error: 'Invalid expiry date.' }, { status: 400 });
        }
        patch.expiresAt = ts;
      }
    }

    await docRef.update(patch);
    const updatedSnap = await docRef.get();
    return NextResponse.json({
      ok: true,
      coupon: serializeCouponDoc(d.code, updatedSnap.data() ?? {}),
    });
  } catch (err) {
    console.error('[api/admin/coupons] PATCH failed:', err);
    return NextResponse.json({ error: 'Failed to update coupon.' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.ok) return auth.response;

  let codeRaw = req.nextUrl.searchParams.get('code') ?? '';
  if (!codeRaw) {
    try {
      const body = (await req.json()) as { code?: unknown };
      if (typeof body?.code === 'string') codeRaw = body.code;
    } catch {
      // handled below
    }
  }

  const code = normalizeCouponCode(codeRaw);
  if (!COUPON_CODE_REGEX.test(code)) {
    return NextResponse.json({ error: 'Invalid coupon code.' }, { status: 400 });
  }

  const adminDb = getAdminDb();
  if (!adminDb) {
    return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });
  }

  const docRef = adminDb.collection('coupons').doc(code);
  try {
    const snap = await docRef.get();
    if (!snap.exists) {
      return NextResponse.json({ error: 'Coupon not found.' }, { status: 404 });
    }

    const usedCount = Number(snap.data()?.usedCount ?? 0);
    if (usedCount > 0) {
      return NextResponse.json(
        {
          error:
            'This coupon has redemptions and cannot be deleted. Pause it using the Active toggle instead so redemption history stays intact.',
        },
        { status: 409 }
      );
    }

    await docRef.delete();
    return NextResponse.json({ ok: true, deletedCode: code });
  } catch (err) {
    console.error('[api/admin/coupons] DELETE failed:', err);
    return NextResponse.json({ error: 'Failed to delete coupon.' }, { status: 500 });
  }
}
