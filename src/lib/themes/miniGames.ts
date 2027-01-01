export type MiniGameKind =
  | 'jaali-gate-lock'
  | 'lantern-ignite'
  | 'crest-snap-puzzle'
  | 'golden-petals-catch'
  | 'brass-polish-reveal'
  | 'quick-trivia-reveal';

export interface MiniGameConfig {
  kind: MiniGameKind;
  unlocksLabel: string;
}

/**
 * CR-35: Opt-in 5–12 second mini-game mapping strictly for the 6 new templates
 * (3 Royal, 2 Classic, 1 Free). Zero global leak to the existing 38 templates.
 */
export const MINI_GAME_MAP: Record<string, MiniGameConfig> = {
  // ── 3 Royal ─────────────────────────────────────────────────────────────────
  'mehrab-e-noor': {
    kind: 'jaali-gate-lock',
    unlocksLabel: 'Venue, City & Mini-Map',
  },
  'deepam-courtyard': {
    kind: 'lantern-ignite',
    unlocksLabel: 'Evening Celebration Schedule',
  },
  'gilded-cipher': {
    kind: 'crest-snap-puzzle',
    unlocksLabel: 'Main Ceremony Date & Countdown',
  },

  // ── 2 Classic ───────────────────────────────────────────────────────────────
  'atelier-vows': {
    kind: 'golden-petals-catch',
    unlocksLabel: 'Secret Blessing & Dinner Hint',
  },
  'brass-heirloom': {
    kind: 'brass-polish-reveal',
    unlocksLabel: 'Engraved Date & Monogram',
  },

  // ── 1 Free ──────────────────────────────────────────────────────────────────
  'our-story-spark': {
    kind: 'quick-trivia-reveal',
    unlocksLabel: 'Date & Story Highlight',
  },
};

export function getMiniGameConfig(themeId?: string): MiniGameConfig | null {
  if (!themeId) return null;
  return MINI_GAME_MAP[themeId] ?? null;
}

export function isTriviaTheme(themeId?: string): boolean {
  return getMiniGameConfig(themeId)?.kind === 'quick-trivia-reveal';
}
