import type { CurrencyCode, PlanTier } from '@/types/invitation';
import { UPGRADE_PLAN_DEFINITIONS } from '@/lib/config/pricingPlans';

export interface UpiIntentParams {
  pa: string;       // Merchant Business VPA (e.g., zari@icici)
  pn: string;       // Payee / Business Name (e.g., Bloomlite Technologies)
  amount: number;   // Positive numeric INR amount
  slug: string;     // Invitation slug for transaction note
  orderRef?: string;
  mc?: string;      // Optional Merchant Category Code
}

const VPA_REGEX = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/;

export function isValidUpiVpa(pa: string): boolean {
  return VPA_REGEX.test(pa.trim());
}

/**
 * Generates a strictly percent-encoded Business UPI deep link.
 * Replaces `+` with `%20` so every Indian UPI app (GPay, PhonePe, Paytm, BHIM) parses spaces cleanly.
 */
export function buildUpiIntentUrl({
  pa,
  pn,
  amount,
  slug,
  orderRef,
  mc,
}: UpiIntentParams): string | null {
  const cleanPa = pa.trim();
  const cleanPn = pn.trim() || 'Bloomlite Technologies';
  if (!isValidUpiVpa(cleanPa)) return null;
  if (!Number.isFinite(amount) || amount <= 0) return null;

  const ref = (orderRef || slug)
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 24);

  const params = new URLSearchParams({
    pa: cleanPa,
    pn: cleanPn,
    am: amount.toFixed(2),
    cu: 'INR',
    tn: `ZARI-${ref || 'INVITE'}`,
  });

  if (mc && /^[0-9]{4}$/.test(mc.trim())) {
    params.set('mc', mc.trim());
  }

  return `upi://pay?${params.toString().replace(/\+/g, '%20')}`;
}

export function formatCurrencyPrice(
  amount: number,
  currency: CurrencyCode,
  symbol: string
): string {
  if (amount <= 0) return `${symbol}0`;
  try {
    const formatted = new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
      maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    }).format(amount);
    return `${symbol}${formatted}`;
  } catch {
    return `${symbol}${amount}`;
  }
}

export function isValidUtrNumber(utr: string): boolean {
  const cleaned = utr.trim();
  return /^\d{12}$/.test(cleaned);
}

export const UPGRADE_TIERS: Array<{
  id: Exclude<PlanTier, 'signature'>;
  name: string;
  tagline: string;
  highlights: string[];
}> = UPGRADE_PLAN_DEFINITIONS.map((p) => ({
  id: p.id,
  name: p.name,
  tagline: p.upgradeTagline,
  highlights: p.upgradeHighlights,
}));
