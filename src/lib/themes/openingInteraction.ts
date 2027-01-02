import type { OpeningStyle } from '@/types/invitation';
import type { Dictionary } from '@/lib/i18n';

export type OpeningInteraction = 'tap' | 'hold' | 'pull' | 'slide';

/**
 * Single source of truth driving BOTH gesture handling and visible hint text (BUG-21 #10).
 */
export const OPENING_INTERACTION_MAP: Record<OpeningStyle, OpeningInteraction> = {
  'wax-envelope': 'hold',
  'bifold-doors': 'slide',
  'velvet-curtains': 'slide',
  'lotus-bloom': 'tap',
  'royal-scroll': 'pull',
  'kolam-trace': 'tap',
  'veil-lift': 'pull',
  'celestial-eclipse': 'hold',
  'palm-fan': 'tap',
  'diya-ignition': 'tap',
  'jaali-shadow-sweep': 'hold',
  'sarovar-ripple': 'tap',
  'toran-pull': 'pull',
  'latkan-ribbon-untie': 'pull',
  'ogee-folio': 'hold',
  'blow-reveal': 'slide',
  'seam-glow-envelope': 'hold',
  'golden-cord-pull': 'pull',
};

export function getOpeningInteraction(style: OpeningStyle): OpeningInteraction {
  return OPENING_INTERACTION_MAP[style] ?? 'tap';
}

export function getOpeningHintLabel(
  interaction: OpeningInteraction,
  dict: Dictionary
): string {
  switch (interaction) {
    case 'hold':
      return dict.hintHoldToOpen || 'Hold or tap to open';
    case 'pull':
      return dict.hintPullToOpen || 'Pull down or tap to open';
    case 'slide':
      return dict.hintSlideToOpen || 'Slide apart or tap to open';
    case 'tap':
    default:
      return dict.hintTapToOpen || 'Tap to open';
  }
}

const RTL_SCRIPT_REGEX = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;

/**
 * True when text contains Arabic or Urdu Unicode script so sacred headers
 * and verses always render with `dir="rtl"` regardless of template surface.
 */
export function containsRtlScript(text?: string): boolean {
  if (!text) return false;
  return RTL_SCRIPT_REGEX.test(text);
}
