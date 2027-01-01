import type { AppSettings, CurrencyCode, PlanTier } from '@/types/invitation';
import { THEME_REGISTRY } from '@/lib/themes/registry';

export const TOTAL_THEMES = THEME_REGISTRY.length;

/**
 * Per-invitation tier rank (CR-48 / CR-50).
 * Unpublished drafts have `planTier: null` and build/preview free with all 3 prefill modes;
 * live published invitations hold `'signature'`, `'royal'`, or `'concierge'` (all 1-yr validity).
 *
 * Future bespoke Reel-inspired `CONCIERGE` editions are freed from `< 300 KB`,
 * zero-new-npm-dep, and no-heavy-3D constraints (high-end audience).
 */
export const TIER_RANK: Record<PlanTier, number> = {
  signature: 0,
  royal: 1,
  concierge: 2,
};

/**
 * Regular post-launch INR prices shown as strikethroughs beside launch prices.
 * Launch payable prices live in `config/app_settings.pricing.INR` (`0 / 499 / 749`).
 */
export const REGULAR_INR_PRICING: Record<PlanTier, number> = {
  signature: 499,
  royal: 799,
  concierge: 1499,
};

export interface PricingPlanDefinition {
  id: PlanTier;
  name: string;
  tagline: string;
  upgradeTagline: string;
  launchBadge?: string;
  demoSlug: string;
  features: string[];
  upgradeHighlights: string[];
}

/**
 * Single source of truth for plan pricing copy across `/`, `/plans`, and `/upgrade/[slug]` (CR-50).
 */
export const PRICING_PLANS: PricingPlanDefinition[] = [
  {
    id: 'signature',
    name: 'Signature',
    tagline: 'Minimalist starter · 15 curated themes',
    upgradeTagline: '15 minimalist themes · 1-year validity',
    launchBadge: '100% Off Launch',
    demoSlug: 'sandalwood-sanctuary',
    features: [
      '15 minimalist curated themes · 1-yr validity',
      'Draft with all 3 prefill modes · publish Manual only',
      'Stationery RSVP, calendar export & WhatsApp sharing',
      'Subtle "Crafted with Zari" mark',
      'Grandfathered forever for early publishers',
    ],
    upgradeHighlights: [
      '15 minimalist curated themes',
      '1-year live link validity',
      'Subtle "Crafted with Zari" mark',
    ],
  },
  {
    id: 'royal',
    name: 'Royal',
    tagline: 'Top self-serve tier · all 50 themes',
    upgradeTagline: 'Watermark-free · all 50 themes & 6 Studio Editions',
    launchBadge: 'Launch Price',
    demoSlug: 'story-reel-premiere',
    features: [
      'All 50 themes (incl. 6 Studio Editions with bespoke openings: Clapperboard, Flipbook, Passport, Vinyl, Lantern)',
      'All 3 prefill modes (Scan Card, Paste JSON, Manual)',
      'Day-to-Night slider, Scratch card & touch sparkles',
      '?to= guest greeting, Blessings Wall & Song Request',
      'Unlimited events, 20 photos, 10 AI credits & 1-yr Keepsake',
    ],
    upgradeHighlights: [
      'Watermark-free · all 50 themes incl. 6 Studio Editions',
      'Scan Card, Paste JSON & Manual prefill',
      'Day-to-Night slider, Scratch card & Blessings Wall',
      'Unlimited events · 20 photos · 10 AI credits',
      '1-year validity & Post-Event Keepsake mode',
    ],
  },
  {
    id: 'concierge',
    name: 'Concierge Bundle',
    tagline: 'Done-For-You Zari Studio service tier',
    upgradeTagline: 'Everything in Royal + Done-For-You Zari Studio setup',
    launchBadge: '50% Off Launch',
    demoSlug: 'courtyard-lantern-atelier',
    features: [
      'Everything in Royal (all 50 themes & 6 Studio Editions)',
      'Done-For-You Zari Studio setup & bespoke styling',
      'First draft typically within 24h after brief confirmation',
      '2 consolidated feedback rounds · Ops-managed pause while awaiting host reply',
      'Voice Welcome Note, Custom Monogram & External Photo Album · 1-yr validity',
    ],
    upgradeHighlights: [
      'Everything in Royal + Done-For-You Zari Studio setup',
      'First draft typically within 24h after brief confirmation',
      '2 consolidated feedback rounds',
      'Ops-managed pause while awaiting host reply',
      'Refundable prior to first content pass · 1-yr validity',
    ],
  },
];

export const UPGRADE_PLAN_DEFINITIONS = PRICING_PLANS.filter(
  (p): p is PricingPlanDefinition & { id: Exclude<PlanTier, 'signature'> } => p.id !== 'signature'
);

export function getPlanDefinition(tier: PlanTier): PricingPlanDefinition {
  return PRICING_PLANS.find((p) => p.id === tier) ?? PRICING_PLANS[0];
}

export function isTierHigher(target: PlanTier, current: PlanTier | null): boolean {
  if (current === null) return true;
  return TIER_RANK[target] > TIER_RANK[current];
}

/**
 * Computes payable amount from active launch prices (`config/app_settings.pricing`):
 * - Unpublished draft (`null`) -> full active price (`SIGNATURE=0, ROYAL=499, CONCIERGE=749`)
 * - `SIGNATURE ₹0 → ROYAL ₹499 = ₹499`
 * - `SIGNATURE ₹0 → CONCIERGE ₹749 = ₹749`
 * - `ROYAL ₹499 → CONCIERGE ₹749 = ₹250`
 */
export function getUpgradeDifferentialAmount(
  currentTier: PlanTier | null,
  targetTier: Exclude<PlanTier, 'signature'>,
  pricingMap: AppSettings['pricing'][CurrencyCode]
): number {
  const targetPrice = pricingMap[targetTier] ?? 0;
  if (currentTier === null) {
    return Math.max(0, Number(targetPrice.toFixed(2)));
  }
  if (TIER_RANK[targetTier] <= TIER_RANK[currentTier]) return 0;
  const currentPrice = pricingMap[currentTier] ?? 0;
  return Math.max(0, Number((targetPrice - currentPrice).toFixed(2)));
}
