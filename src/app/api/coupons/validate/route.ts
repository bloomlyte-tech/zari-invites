import { NextRequest, NextResponse } from 'next/server';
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

const ValidateCouponSchema = z.object({
  code: z.string().trim().min(1).max(40),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]{3,48}$/),
  targetTier: z.enum(['royal', 'concierge']),
  currency: z.enum(['INR', 'USD', 'AED', 'GBP']).default('INR'),
});

export async function POST(req: NextRequest) {
  const auth = await verifyUserRequest(req);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { valid: false, reason: 'INVALID_FORMAT', error: 'Invalid request body.' },
      { status: 400 }
    );
  }

  const parsed = ValidateCouponSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        valid: false,
        reason: 'INVALID_FORMAT',
        error: 'Enter a valid promo code and plan.',
      },
      { status: 400 }
    );
  }

  const { slug, targetTier, currency } = parsed.data;
  const code = normalizeCouponCode(parsed.data.code);

  if (currency !== 'INR') {
    return NextResponse.json(
      {
        valid: false,
        reason: 'CURRENCY_NOT_SUPPORTED',
        error: 'Promo codes apply to INR checkout only.',
      },
      { status: 400 }
    );
  }

  if (!isValidCouponCode(code)) {
    return NextResponse.json(
      {
        valid: false,
        reason: 'INVALID_FORMAT',
        error: 'Enter a valid promo code (3–24 letters, numbers, _ or -).',
      },
      { status: 400 }
    );
  }

  const adminDb = getAdminDb();
  if (!adminDb) {
    return NextResponse.json(
      { valid: false, error: 'Database unavailable.' },
      { status: 503 }
    );
  }

  try {
    const settings = await getAppSettings();
    const [inviteSnap, couponSnap, redemptionSnap] = await Promise.all([
      adminDb.collection('invitations').doc(slug).get(),
      adminDb.collection('coupons').doc(code).get(),
      adminDb
        .collection('coupons')
        .doc(code)
        .collection('redemptions')
        .doc(auth.uid)
        .get(),
    ]);

    if (!inviteSnap.exists) {
      return NextResponse.json(
        { valid: false, error: 'Invitation not found.' },
        { status: 404 }
      );
    }

    const inviteData = inviteSnap.data() ?? {};
    if (inviteData.ownerUid !== auth.uid && !auth.isAdmin) {
      return NextResponse.json(
        { valid: false, error: 'You do not have access to this invitation.' },
        { status: 403 }
      );
    }

    const rawTier = inviteData.planTier;
    const currentTier: PlanTier | null =
      rawTier === 'concierge' || rawTier === 'royal' || rawTier === 'signature'
        ? rawTier
        : null;

    if (currentTier !== null && TIER_RANK[targetTier] <= TIER_RANK[currentTier]) {
      return NextResponse.json(
        {
          valid: false,
          reason: 'INVALID_AMOUNT',
          error: 'You already own this plan or higher.',
        },
        { status: 400 }
      );
    }

    if (!couponSnap.exists) {
      return NextResponse.json(
        {
          valid: false,
          reason: 'NOT_FOUND',
          error: 'Promo code not found.',
        },
        { status: 404 }
      );
    }

    // Option B upgrade math: full tier price on new publish (free -> paid),
    // differential on upgrades (royal -> concierge = ₹500).
    const originalAmount = getUpgradeDifferentialAmount(
      currentTier,
      targetTier,
      settings.pricing.INR
    );

    const userRedemptionCount = redemptionSnap.exists
      ? Number(redemptionSnap.data()?.count ?? 0)
      : 0;

    const result = evaluateCouponEligibility({
      coupon: (couponSnap.data() ?? null) as Partial<CouponRecord> | null,
      code,
      userRedemptionCount,
      targetTier,
      originalAmount,
    });

    if (!result.valid) {
      return NextResponse.json(result, { status: 400 });
    }

    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    console.error('[api/coupons/validate] Error:', err);
    return NextResponse.json(
      { valid: false, error: 'Could not validate promo code right now.' },
      { status: 500 }
    );
  }
}
