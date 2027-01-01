import type { AppSettings, CurrencyCode, PlanTier } from '@/types/invitation';
import { THEME_REGISTRY } from '@/lib/themes/registry';

export const TOTAL_THEMES = THEME_REGISTRY.length;

/**
 * Per-invitation tier rank (CR-47).
 * Unpublished drafts have `planTier: null` and build/preview free;
 * live published invitations hold `'royal'` or `'concierge'`.
 */
export const TIER_RANK: Record<PlanTier, number> = {
  royal: 0,
  concierge: 1,
};

export interface PricingPlanDefinition {
  id: PlanTier;
  name: string;
  tagline: string;
  upgradeTagline: string;
  demoSlug: string;
  features: string[];
  upgradeHighlights: string[];
}

/**
 * Single source of truth for plan pricing copy across `/`, `/plans`, and `/upgrade/[slug]` (CR-47).
 */
export const PRICING_PLANS: PricingPlanDefinition[] = [
  {
    id: 'royal',
    name: 'Royal',
    tagline: 'Self-serve · 44 base themes · publish live',
    upgradeTagline: '44 base themes, AI tools & 1-yr live link',
    demoSlug: 'rajputana-jharokha',
    features: [
      '44 base themes · publish live for 1 year',
      'All 3 prefill modes (Scan Card, Paste JSON, Manual)',
      'Day-to-Night slider, Scratch card & touch sparkles',
      '?to= guest greeting, Blessings Wall & Song Request',
      'Unlimited events, 20 photos, 10 AI credits & Keepsake mode',
    ],
    upgradeHighlights: [
      'All 44 base themes · live shareable link',
      'Scan Card, Paste JSON & Manual prefill',
      'Day-to-Night slider, Scratch card & Blessings Wall',
      'Unlimited events · 20 photos · 10 AI credits',
      '1-year validity & Post-Event Keepsake mode',
    ],
  },
  {
    id: 'concierge',
    name: 'Concierge Bundle',
    tagline: 'Done-For-You by Zari Studio',
    upgradeTagline: 'Done-For-You styling & 6 Concierge Studio Editions',
    demoSlug: 'courtyard-lantern-atelier',
    features: [
      'All 44 base + 6 Concierge Studio Editions = 50 templates',
      'First draft typically within 24h after brief confirmation',
      '2 consolidated feedback rounds · Ops-managed pause while awaiting host reply',
      'Voice Welcome Note, Custom Monogram & External Photo Album',
      'Refundable prior to first content pass · 1-year validity',
    ],
    upgradeHighlights: [
      'All 44 base + 6 Concierge Studio Editions = 50 templates',
      'First draft typically within 24h after brief confirmation',
      '2 consolidated feedback rounds',
      'Ops-managed pause while awaiting host reply',
      'Refundable prior to first content pass · 1-yr validity',
    ],
  },
];

export const UPGRADE_PLAN_DEFINITIONS: PricingPlanDefinition[] = PRICING_PLANS;

export function getPlanDefinition(tier: PlanTier): PricingPlanDefinition {
  return PRICING_PLANS.find((p) => p.id === tier) ?? PRICING_PLANS[0];
}

export function isTierHigher(target: PlanTier, current: PlanTier | null): boolean {
  if (current === null) return true;
  return TIER_RANK[target] > TIER_RANK[current];
}

/**
 * Computes payable amount for publishing or upgrading an invitation (CR-47):
 * - Unpublished draft (`currentTier === null`): full tier price (`₹499` Royal / `₹999` Concierge)
 * - Published upgrade (`royal -> concierge`): differential (`₹500`)
 */
export function getUpgradeDifferentialAmount(
  currentTier: PlanTier | null,
  targetTier: PlanTier,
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
