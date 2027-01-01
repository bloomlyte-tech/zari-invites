import { NextRequest, NextResponse } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { z } from 'zod';
import { verifyUserRequest } from '@/lib/auth/verifyUser';
import { getAdminDb } from '@/lib/firebase/admin';
import { getAppSettings } from '@/lib/config/defaultSettings';
import { getUpgradeDifferentialAmount, TIER_RANK } from '@/lib/config/pricingPlans';
import {
  evaluateCouponEligibility,
  isValidCouponCode,
  normalizeCouponCode,
  type CouponRecord,
} from '@/lib/coupons/couponMath';
import type { PlanTier } from '@/types/invitation';

const SubmitOrderSchema = z.object({
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]{3,48}$/),
  targetTier: z.enum(['royal', 'concierge']),
  currency: z.enum(['INR', 'USD', 'AED', 'GBP']).default('INR'),
  couponCode: z.string().trim().max(40).optional(),
  utrNumber: z.string().trim().max(32).optional(),
  receiptUrl: z
    .string()
    .trim()
    .max(2048)
    .refine((v) => v === '' || /^https:\/\/\S+$/.test(v), 'Receipt URL must be https://')
    .optional(),
});

export async function POST(req: NextRequest) {
  const auth = await verifyUserRequest(req);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = SubmitOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Please check your order details and try again.' },
      { status: 400 }
    );
  }

  const { slug, targetTier, currency, receiptUrl } = parsed.data;
  const rawCode = parsed.data.couponCode ?? '';
  const cleanCode = rawCode.trim() ? normalizeCouponCode(rawCode) : '';
  const cleanUtr = (parsed.data.utrNumber ?? '').replace(/\D/g, '').trim();

  if (cleanCode && currency !== 'INR') {
    return NextResponse.json(
      { error: 'Promo codes apply to INR checkout only.', reason: 'CURRENCY_NOT_SUPPORTED' },
      { status: 400 }
    );
  }

  if (cleanCode && !isValidCouponCode(cleanCode)) {
    return NextResponse.json(
      {
        error: 'Enter a valid promo code (3–24 letters, numbers, _ or -).',
        reason: 'INVALID_FORMAT',
      },
      { status: 400 }
    );
  }

  const adminDb = getAdminDb();
  if (!adminDb) {
    return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });
  }

  const settings = await getAppSettings();
  const nowIso = new Date().toISOString();
  const validityDays = settings.limits[targetTier]?.validityDays ?? 365;
  const expiresAt = new Date(Date.now() + validityDays * 86400 * 1000).toISOString();

  const inviteRef = adminDb.collection('invitations').doc(slug);
  const couponRef = cleanCode ? adminDb.collection('coupons').doc(cleanCode) : null;
  const redemptionRef = couponRef
    ? couponRef.collection('redemptions').doc(auth.uid)
    : null;
  const orderRef = adminDb.collection('orders').doc();

  try {
    const txResult = await adminDb.runTransaction(async (tx) => {
      // All Firestore tx.get() reads must execute before any writes (ref: BUG-20)
      const inviteSnap = await tx.get(inviteRef);
      const couponSnap = couponRef ? await tx.get(couponRef) : null;
      const redemptionSnap = redemptionRef ? await tx.get(redemptionRef) : null;

      if (!inviteSnap.exists) {
        return { status: 404 as const, error: 'Invitation not found.' };
      }

      const inviteData = inviteSnap.data() ?? {};
      if (inviteData.ownerUid !== auth.uid && !auth.isAdmin) {
        return { status: 403 as const, error: 'You do not have access to this invitation.' };
      }

      const rawTier = inviteData.planTier;
      const currentTier: PlanTier | null =
        rawTier === 'concierge' || rawTier === 'royal' || rawTier === 'signature'
          ? rawTier
          : null;

      if (currentTier !== null && TIER_RANK[targetTier] <= TIER_RANK[currentTier]) {
        return { status: 400 as const, error: 'You already own this plan or higher.' };
      }

      // Authoritative pricing computed strictly server-side (Option B differential on upgrades)
      const originalAmount = getUpgradeDifferentialAmount(
        currentTier,
        targetTier,
        settings.pricing[currency]
      );

      if (originalAmount <= 0) {
        return { status: 400 as const, error: 'Invalid upgrade amount.' };
      }

      let discountAmount = 0;
      let finalAmount = originalAmount;
      let appliedCouponCode: string | null = null;
      let userRedemptionCount = 0;

      if (cleanCode) {
        if (!couponSnap || !couponSnap.exists) {
          return {
            status: 404 as const,
            error: 'Promo code not found.',
            reason: 'NOT_FOUND',
          };
        }

        userRedemptionCount = redemptionSnap?.exists
          ? Number(redemptionSnap.data()?.count ?? 0)
          : 0;

        const evaluation = evaluateCouponEligibility({
          coupon: (couponSnap.data() ?? null) as Partial<CouponRecord> | null,
          code: cleanCode,
          userRedemptionCount,
          targetTier,
          originalAmount,
        });

        if (!evaluation.valid) {
          return {
            status: 400 as const,
            error: evaluation.error,
            reason: evaluation.reason,
          };
        }

        discountAmount = evaluation.discountAmount;
        finalAmount = evaluation.finalAmount;
        appliedCouponCode = evaluation.code;
      }

      // If finalAmount > 0, strictly enforce 12-digit numeric UTR before writing anything
      if (finalAmount > 0 && !/^\d{12}$/.test(cleanUtr)) {
        return {
          status: 400 as const,
          error: 'Enter the 12-digit UPI UTR / Reference number from your payment app.',
          reason: 'INVALID_UTR',
        };
      }

      // All writes strictly after all reads and validation
      if (appliedCouponCode && couponRef && redemptionRef) {
        tx.update(couponRef, {
          usedCount: FieldValue.increment(1),
          updatedAt: FieldValue.serverTimestamp(),
        });
        tx.set(redemptionRef, {
          count: userRedemptionCount + 1,
          lastOrderId: orderRef.id,
          redeemedAt: FieldValue.serverTimestamp(),
        });
      }

      if (finalAmount === 0) {
        // 100% off coupon: bypass UPI/UTR completely & auto-publish atomically
        tx.set(orderRef, {
          slug,
          ownerUid: auth.uid,
          planTier: targetTier,
          amount: 0,
          originalAmount,
          discountAmount,
          amountPaid: 0,
          couponCode: appliedCouponCode,
          currency,
          paymentMethod: 'coupon_free',
          status: 'approved',
          reviewedBy: 'coupon_engine',
          reviewedAt: nowIso,
          createdAt: nowIso,
        });

        tx.update(inviteRef, {
          planTier: targetTier,
          watermarkEnabled: false,
          status: 'published',
          paymentStatus: 'paid',
          publishedAt: FieldValue.serverTimestamp(),
          expiresAt,
          updatedAt: nowIso,
        });

        return {
          status: 200 as const,
          orderId: orderRef.id,
          orderStatus: 'approved' as const,
          autoPublished: true,
          planTier: targetTier,
          originalAmount,
          discountAmount,
          finalAmount: 0,
          couponCode: appliedCouponCode,
        };
      }

      // Partial discount or standard paid order -> pending admin UTR verification
      tx.set(orderRef, {
        slug,
        ownerUid: auth.uid,
        planTier: targetTier,
        amount: finalAmount,
        originalAmount,
        discountAmount,
        amountPaid: finalAmount,
        ...(appliedCouponCode ? { couponCode: appliedCouponCode } : {}),
        currency,
        paymentMethod: settings.paymentMode,
        utrNumber: cleanUtr,
        ...(receiptUrl ? { receiptUrl } : {}),
        status: 'pending_verification',
        createdAt: nowIso,
      });

      tx.update(inviteRef, {
        status: 'pending_payment',
        paymentStatus: 'pending_verification',
        updatedAt: nowIso,
      });

      return {
        status: 200 as const,
        orderId: orderRef.id,
        orderStatus: 'pending_verification' as const,
        autoPublished: false,
        planTier: targetTier,
        originalAmount,
        discountAmount,
        finalAmount,
        couponCode: appliedCouponCode,
        utrNumber: cleanUtr,
      };
    });

    if (txResult.status !== 200) {
      return NextResponse.json(
        { error: txResult.error, ...(txResult.reason ? { reason: txResult.reason } : {}) },
        { status: txResult.status }
      );
    }

    return NextResponse.json({ ok: true, ...txResult }, { status: 200 });
  } catch (err) {
    console.error('[api/orders/submit] Transaction failed:', err);
    return NextResponse.json(
      { error: 'Could not submit your order right now. Please try again.' },
      { status: 500 }
    );
  }
}
