import type { AppSettings, CurrencyCode, PlanTier } from '@/types/invitation';
import { THEME_REGISTRY } from '@/lib/themes/registry';

export const TOTAL_THEMES = THEME_REGISTRY.length;

export const TIER_RANK: Record<PlanTier, number> = {
  free: 0,
  classic: 1,
  royal: 2,
  concierge: 3,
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
    tagline: 'Timeless essentials to start creating',
    upgradeTagline: 'Starter edition with Zari mark',
    demoSlug: 'pearl-crescent-envelope',
    features: [
      'Starter themes & self-serve builder',
      'Wax, toran & palm-fan openings',
      'Up to 2 events & 3 photos',
      'Countdown, Maps, Calendar & 50 RSVPs',
      'Subtle "Crafted with Zari" mark',
    ],
    upgradeHighlights: [],
  },
  {
    id: 'classic',
    name: 'Classic',
    tagline: 'Watermark-free with personal touches',
    upgradeTagline: 'Watermark removed & personalized sharing',
    demoSlug: 'marigold-courtyard',
    features: [
      `Watermark-free · All ${TOTAL_THEMES} themes`,
      'Personalized ?to= guest greeting',
      'Elder-friendly One-Tap Blessings',
      'Dress code fabric color swatches',
      '5 events, 10 photos, 3 AI credits & 6-mo validity',
    ],
    upgradeHighlights: [
      'Removes "Crafted with Zari" watermark',
      `All ${TOTAL_THEMES} themes & ceremonial openings`,
      '?to= Guest Greeting + One-Tap Blessings',
      'Up to 5 events · 10 photos · 3 AI credits · CSV export',
      '6-month live link validity',
    ],
  },
  {
    id: 'royal',
    name: 'Royal',
    tagline: 'Top self-serve tier · full interactive suite',
    upgradeTagline: 'Top self-serve interactive luxury suite',
    demoSlug: 'rajputana-jharokha',
    features: [
      'Everything in Classic',
      'Day-to-Night slider & touch sparkles',
      'Scratch-to-Reveal gold foil card',
      'Blessings Wall & Song Request',
      'Unlimited events, 20 photos, 10 AI credits & 1-yr validity',
    ],
    upgradeHighlights: [
      'Everything in Classic (top self-serve tier)',
      'Day-to-Night slider & Scratch-to-Reveal',
      'Blessings Wall & Song Requests',
      'Unlimited events · 20 photos · 10 AI credits',
      '1-year live link validity',
    ],
  },
  {
    id: 'concierge',
    name: 'Concierge Bundle',
    tagline: 'Done-For-You by Zari Studio',
    upgradeTagline: 'Done-For-You styling & Concierge Studio Editions',
    demoSlug: 'courtyard-lantern-atelier',
    features: [
      '44 base + 6 Concierge Studio Editions = 50 templates',
      'First draft typically within 24h after brief confirmation',
      '2 consolidated feedback rounds · Ops-managed pause while awaiting host reply',
      'Voice Welcome Note, Custom Monogram & External Photo Album',
      'Refundable prior to first content pass · 1-year validity',
    ],
    upgradeHighlights: [
      '44 base + 6 Concierge Studio Editions = 50 templates',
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
