import type { AppSettings, PlanTier } from '@/types/invitation';
import { DEFAULT_APP_SETTINGS } from '@/lib/config/defaultSettings';
import { TIER_RANK } from '@/lib/config/pricingPlans';

export interface PlanCapabilities {
  planTier: PlanTier | null;
  watermarkEnabled: boolean;
  allOpenings: boolean;
  personalizedGreeting: boolean;
  oneTapBlessings: boolean;
  dressCodeSwatches: boolean;
  dayNightSlider: boolean;
  scratchCard: boolean;
  blessingsWall: boolean;
  songRequest: boolean;
  ambientMusic: boolean;
  storyTimeline: boolean;
  travelConcierge: boolean;
  voiceWelcome: boolean;
}

/**
 * Computes authoritative UI/feature capabilities for an invitation tier
 * (`null` = unpublished draft preview with full Royal interactive experience)
 * combined with global feature flags from `config/app_settings` (CR-48).
 */
export function getPlanCapabilities(
  planTier: PlanTier | null,
  appSettings: AppSettings = DEFAULT_APP_SETTINGS
): PlanCapabilities {
  const effectiveTier: PlanTier = planTier ?? 'royal';
  const rank = TIER_RANK[effectiveTier] ?? 0;
  const flags = appSettings.featureFlags;
  const isSignaturePublished = planTier === 'signature';
  const isRoyalPlus = rank >= TIER_RANK.royal;
  const isConcierge = rank >= TIER_RANK.concierge;

  return {
    planTier,
    watermarkEnabled: isSignaturePublished,
    allOpenings: isRoyalPlus,
    personalizedGreeting: isRoyalPlus,
    oneTapBlessings: isRoyalPlus,
    dressCodeSwatches: isRoyalPlus,
    dayNightSlider: isRoyalPlus && flags.dayToNightEnabled,
    scratchCard: isRoyalPlus && flags.scratchRevealEnabled,
    blessingsWall: isRoyalPlus && flags.blessingsWallEnabled,
    songRequest: isRoyalPlus,
    ambientMusic: isRoyalPlus,
    storyTimeline: isConcierge,
    travelConcierge: isConcierge,
    voiceWelcome: isConcierge,
  };
}
