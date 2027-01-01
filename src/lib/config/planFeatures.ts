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
 * combined with global feature flags from `config/app_settings` (CR-47).
 */
export function getPlanCapabilities(
  planTier: PlanTier | null,
  appSettings: AppSettings = DEFAULT_APP_SETTINGS
): PlanCapabilities {
  const effectiveTier: PlanTier = planTier ?? 'royal';
  const rank = TIER_RANK[effectiveTier] ?? 0;
  const flags = appSettings.featureFlags;
  const isConcierge = rank >= TIER_RANK.concierge;

  return {
    planTier,
    watermarkEnabled: false,
    allOpenings: true,
    personalizedGreeting: true,
    oneTapBlessings: true,
    dressCodeSwatches: true,
    dayNightSlider: flags.dayToNightEnabled,
    scratchCard: flags.scratchRevealEnabled,
    blessingsWall: flags.blessingsWallEnabled,
    songRequest: true,
    ambientMusic: true,
    storyTimeline: isConcierge,
    travelConcierge: isConcierge,
    voiceWelcome: isConcierge,
  };
}
