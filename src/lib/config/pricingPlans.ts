import type { AppSettings, CurrencyCode, PlanTier } from '@/types/invitation';
import { THEME_REGISTRY } from '@/lib/themes/registry';

export const TOTAL_THEMES = THEME_REGISTRY.length;

export const TIER_RANK: Record<PlanTier, number> = {
  free: 0,
  royal: 1,
  concierge: 2,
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
 * Single source of truth for plan pricing copy across `/`, `/plans`, and `/upgrade/[slug]` (BUG-21 #8).
 */
export const PRICING_PLANS: PricingPlanDefinition[] = [
  {
    id: 'free',
    name: 'Free',
    tagline: 'Starter edition to begin creating',
    upgradeTagline: 'Starter edition with Zari mark',
    demoSlug: 'pearl-crescent-envelope',
    features: [
      '11 starter themes & MANUAL prefill',
      'Wax, toran & palm-fan openings',
      'Up to 2 events, 3 photos & 50 RSVPs',
      '30-day post-event Thank You card',
      'Subtle "Crafted with Zari" mark',
    ],
    upgradeHighlights: [],
  },
  {
    id: 'royal',
    name: 'Royal',
    tagline: 'Top self-serve tier · 44 base themes',
    upgradeTagline: 'Watermark-free · 44 base themes & AI tools',
    demoSlug: 'rajputana-jharokha',
    features: [
      '44 base themes (33 Royal + 11 Free) · watermark-free',
      'SCAN CARD + PASTE JSON + MANUAL prefill',
      'Day-to-Night slider, Scratch card & touch sparkles',
      '?to= guest greeting, Blessings Wall & Song Request',
      'Unlimited events, 20 photos, 10 AI credits & 1-yr Keepsake',
    ],
    upgradeHighlights: [
      'Watermark-free · 44 base themes (33 Royal + 11 Free)',
      'SCAN CARD + PASTE JSON + MANUAL prefill',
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

export const UPGRADE_PLAN_DEFINITIONS = PRICING_PLANS.filter(
  (p): p is PricingPlanDefinition & { id: Exclude<PlanTier, 'free'> } => p.id !== 'free'
);

export function getPlanDefinition(tier: PlanTier): PricingPlanDefinition {
  return PRICING_PLANS.find((p) => p.id === tier) ?? PRICING_PLANS[0];
}

export function isTierHigher(target: PlanTier, current: PlanTier): boolean {
  return TIER_RANK[target] > TIER_RANK[current];
}

/**
 * Computes differential upgrade pricing (`targetPrice - currentPrice`),
 * clamped to >= 0 across INR, USD, AED, and GBP (BUG-21 #2).
 */
export function getUpgradeDifferentialAmount(
  currentTier: PlanTier,
  targetTier: Exclude<PlanTier, 'free'>,
  pricingMap: AppSettings['pricing'][CurrencyCode]
): number {
  const currentPrice = pricingMap[currentTier] ?? 0;
  const targetPrice = pricingMap[targetTier] ?? 0;
  if (TIER_RANK[targetTier] <= TIER_RANK[currentTier]) return 0;
  return Math.max(0, Number((targetPrice - currentPrice).toFixed(2)));
}
