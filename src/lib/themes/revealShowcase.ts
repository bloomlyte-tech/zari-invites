export type DateRevealKind =
  | 'silk-bow'
  | 'astrolabe-dial'
  | 'lantern-tassel'
  | 'gold-foil-scratch'
  | 'split-flap';

export type EventsShowcaseKind = 'tint-carousel' | 'thread-spine';

export interface RevealShowcaseConfig {
  dateReveal: DateRevealKind;
  eventsMode: EventsShowcaseKind;
  showSpotlightFinale: boolean;
  showMiniRoute: boolean;
}

/**
 * CR-34: Opt-in tactile Date Reveal & Events Showcase mapping strictly for
 * 6 Royal + 4 Classic verified templates (non-uniform — zero global leak).
 */
export const REVEAL_SHOWCASE_MAP: Record<string, RevealShowcaseConfig> = {
  // ── 6 Royal Templates ───────────────────────────────────────────────────────
  'noor-e-deccan-pavilion': {
    dateReveal: 'astrolabe-dial',
    eventsMode: 'thread-spine',
    showSpotlightFinale: false,
    showMiniRoute: true,
  },
  'gulbahar-velvet-seal': {
    dateReveal: 'silk-bow',
    eventsMode: 'tint-carousel',
    showSpotlightFinale: false,
    showMiniRoute: true,
  },
  'velvet-noir-soiree': {
    dateReveal: 'split-flap',
    eventsMode: 'tint-carousel',
    showSpotlightFinale: false,
    showMiniRoute: true,
  },
  'rajputana-jharokha': {
    dateReveal: 'lantern-tassel',
    eventsMode: 'tint-carousel',
    showSpotlightFinale: false,
    showMiniRoute: true,
  },
  'cathedral-stained-glass': {
    dateReveal: 'silk-bow',
    eventsMode: 'thread-spine',
    showSpotlightFinale: false,
    showMiniRoute: true,
  },
  'golden-phulkari': {
    dateReveal: 'gold-foil-scratch',
    eventsMode: 'tint-carousel',
    showSpotlightFinale: false,
    showMiniRoute: true,
  },

  // ── 4 Classic Templates ─────────────────────────────────────────────────────
  'botanical-minimal-nikah': {
    dateReveal: 'lantern-tassel',
    eventsMode: 'thread-spine',
    showSpotlightFinale: false,
    showMiniRoute: true,
  },
  'marigold-courtyard': {
    dateReveal: 'gold-foil-scratch',
    eventsMode: 'tint-carousel',
    showSpotlightFinale: false,
    showMiniRoute: true,
  },
  'ivory-lace-pearl': {
    dateReveal: 'silk-bow',
    eventsMode: 'thread-spine',
    showSpotlightFinale: false,
    showMiniRoute: true,
  },
  'art-deco-gatsby-brass': {
    dateReveal: 'split-flap',
    eventsMode: 'tint-carousel',
    showSpotlightFinale: false,
    showMiniRoute: true,
  },

  // ── Concierge Studio Editions (CR-44a) ──────────────────────────────────────
  'courtyard-lantern-atelier': {
    dateReveal: 'lantern-tassel',
    eventsMode: 'tint-carousel',
    showSpotlightFinale: false,
    showMiniRoute: true,
  },
};

export function getRevealShowcaseConfig(themeId?: string): RevealShowcaseConfig | null {
  if (!themeId) return null;
  return REVEAL_SHOWCASE_MAP[themeId] ?? null;
}
