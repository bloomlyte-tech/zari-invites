export type CouponDiscountType = 'PERCENT' | 'FLAT';
export type CouponTier = 'ROYAL' | 'CONCIERGE';

export const COUPON_CODE_REGEX = /^[A-Z0-9_-]{3,24}$/;

export interface CouponRecord {
  code: string;
  discountType: CouponDiscountType;
  discountValue: number;
  applicableTiers: CouponTier[];
  maxUses: number;
  usedCount: number;
  perUserLimit: number;
  expiresAt: unknown;
  isActive: boolean;
  campaignNote: string;
}

export type CouponErrorReason =
  | 'INVALID_FORMAT'
  | 'CURRENCY_NOT_SUPPORTED'
  | 'NOT_FOUND'
  | 'INACTIVE'
  | 'EXPIRED'
  | 'MAX_USES_REACHED'
  | 'USER_LIMIT_REACHED'
  | 'WRONG_TIER'
  | 'INVALID_AMOUNT';

export interface CouponValidationSuccess {
  valid: true;
  code: string;
  discountType: CouponDiscountType;
  discountValue: number;
  originalAmount: number;
  discountAmount: number;
  finalAmount: number;
  campaignNote: string;
}

export interface CouponValidationFailure {
  valid: false;
  reason: CouponErrorReason;
  error: string;
}

export type CouponValidationResult = CouponValidationSuccess | CouponValidationFailure;

export function normalizeCouponCode(raw: string): string {
  return raw.trim().toUpperCase();
}

export function isValidCouponCode(code: string): boolean {
  return COUPON_CODE_REGEX.test(code);
}

/**
 * Safely extracts epoch milliseconds from a Firestore Timestamp, serialized
 * `{ _seconds }` object, Date, ISO string, or null/undefined.
 */
export function parseExpiresAtMs(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'object') {
    const maybeTs = value as { toMillis?: () => number; _seconds?: number; seconds?: number };
    if (typeof maybeTs.toMillis === 'function') {
      const ms = maybeTs.toMillis();
      return Number.isFinite(ms) ? ms : null;
    }
    if (typeof maybeTs._seconds === 'number') {
      return maybeTs._seconds * 1000;
    }
    if (typeof maybeTs.seconds === 'number') {
      return maybeTs.seconds * 1000;
    }
  }
  if (value instanceof Date) {
    const ms = value.getTime();
    return Number.isFinite(ms) ? ms : null;
  }
  if (typeof value === 'string') {
    const ms = Date.parse(value);
    return Number.isFinite(ms) ? ms : null;
  }
  return null;
}

export function serializeExpiresAt(value: unknown): string | null {
  const ms = parseExpiresAtMs(value);
  return ms === null ? null : new Date(ms).toISOString();
}

/**
 * Rounds PERCENT discounts to the nearest whole rupee (Math.round, so 50% of ₹999
 * gives ₹500 discount -> ₹499 payable). Clamps FLAT discounts at zero.
 */
export function computeCouponDiscount(
  originalAmount: number,
  discountType: CouponDiscountType,
  discountValue: number
): { discountAmount: number; finalAmount: number } {
  const safeOriginal = Math.max(0, Math.round(originalAmount));
  if (safeOriginal === 0) {
    return { discountAmount: 0, finalAmount: 0 };
  }

  let rawDiscount = 0;
  if (discountType === 'PERCENT') {
    const pct = Math.max(0, Math.min(100, discountValue));
    rawDiscount = Math.round((safeOriginal * pct) / 100);
  } else {
    rawDiscount = Math.round(Math.max(0, discountValue));
  }

  const discountAmount = Math.min(safeOriginal, rawDiscount);
  const finalAmount = Math.max(0, safeOriginal - discountAmount);
  return { discountAmount, finalAmount };
}

export function evaluateCouponEligibility(params: {
  coupon: Partial<CouponRecord> | null;
  code: string;
  userRedemptionCount: number;
  targetTier: 'royal' | 'concierge';
  originalAmount: number;
  nowMs?: number;
}): CouponValidationResult {
  const { coupon, code, userRedemptionCount, targetTier, originalAmount, nowMs = Date.now() } = params;

  if (!isValidCouponCode(code)) {
    return {
      valid: false,
      reason: 'INVALID_FORMAT',
      error: 'Enter a valid promo code (3–24 letters, numbers, _ or -).',
    };
  }

  if (!coupon) {
    return {
      valid: false,
      reason: 'NOT_FOUND',
      error: 'Promo code not found.',
    };
  }

  if (coupon.isActive !== true) {
    return {
      valid: false,
      reason: 'INACTIVE',
      error: 'This promo code is currently paused.',
    };
  }

  const expiresMs = parseExpiresAtMs(coupon.expiresAt);
  if (expiresMs !== null && expiresMs <= nowMs) {
    return {
      valid: false,
      reason: 'EXPIRED',
      error: 'This promo code has expired.',
    };
  }

  const upperTarget = targetTier.toUpperCase() as CouponTier;
  const applicable = Array.isArray(coupon.applicableTiers) ? coupon.applicableTiers : [];
  if (!applicable.includes(upperTarget)) {
    return {
      valid: false,
      reason: 'WRONG_TIER',
      error: "This promo code isn't valid for the selected plan.",
    };
  }

  const maxUses = typeof coupon.maxUses === 'number' ? coupon.maxUses : 0;
  const usedCount = typeof coupon.usedCount === 'number' ? coupon.usedCount : 0;
  if (maxUses <= 0 || usedCount >= maxUses) {
    return {
      valid: false,
      reason: 'MAX_USES_REACHED',
      error: 'This promo code has reached its redemption limit.',
    };
  }

  const perUserLimit =
    typeof coupon.perUserLimit === 'number' && coupon.perUserLimit > 0 ? coupon.perUserLimit : 1;
  if (userRedemptionCount >= perUserLimit) {
    return {
      valid: false,
      reason: 'USER_LIMIT_REACHED',
      error: 'You have already used this promo code.',
    };
  }

  if (!Number.isFinite(originalAmount) || originalAmount <= 0) {
    return {
      valid: false,
      reason: 'INVALID_AMOUNT',
      error: 'You already own this plan or higher.',
    };
  }

  const discountType: CouponDiscountType = coupon.discountType === 'FLAT' ? 'FLAT' : 'PERCENT';
  const discountValue = typeof coupon.discountValue === 'number' ? coupon.discountValue : 0;
  const { discountAmount, finalAmount } = computeCouponDiscount(
    originalAmount,
    discountType,
    discountValue
  );

  return {
    valid: true,
    code,
    discountType,
    discountValue,
    originalAmount: Math.round(originalAmount),
    discountAmount,
    finalAmount,
    campaignNote: typeof coupon.campaignNote === 'string' ? coupon.campaignNote : '',
  };
}
