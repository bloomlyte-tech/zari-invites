import type { AppSettings, PlanTier } from '@/types/invitation';
import { DEFAULT_APP_SETTINGS } from '@/lib/config/defaultSettings';

export interface PlanCapabilities {
  planTier: PlanTier;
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

const TIER_RANK: Record<PlanTier, number> = {
  free: 0,
  classic: 1,
  royal: 2,
  concierge: 3,
};

/**
 * Computes authoritative UI/feature capabilities for a given plan tier
 * combined with global feature flags from `config/app_settings`.
 */
export function getPlanCapabilities(
  planTier: PlanTier,
  appSettings: AppSettings = DEFAULT_APP_SETTINGS
): PlanCapabilities {
  const rank = TIER_RANK[planTier] ?? 0;
  const flags = appSettings.featureFlags;
  const tierLimits = appSettings.limits[planTier] ?? DEFAULT_APP_SETTINGS.limits.free;

  return {
    planTier,
    watermarkEnabled: tierLimits.watermarkEnabled,
    allOpenings: tierLimits.allOpenings,
    personalizedGreeting: rank >= TIER_RANK.classic,
    oneTapBlessings: rank >= TIER_RANK.classic,
    dressCodeSwatches: rank >= TIER_RANK.classic,
    dayNightSlider: rank >= TIER_RANK.royal && flags.dayToNightEnabled,
    scratchCard: rank >= TIER_RANK.royal && flags.scratchRevealEnabled,
    blessingsWall: rank >= TIER_RANK.royal && flags.blessingsWallEnabled,
    songRequest: rank >= TIER_RANK.royal,
    ambientMusic: rank >= TIER_RANK.royal,
    storyTimeline: rank >= TIER_RANK.concierge,
    travelConcierge: rank >= TIER_RANK.concierge,
    voiceWelcome: rank >= TIER_RANK.concierge,
  };
}
