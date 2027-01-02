import type { ThemeConfig } from '@/lib/themes/registry';
import {
  resolveEnvelopeOverride,
  resolveWaxSealOverride,
} from './stationerySwatches';

export interface EnvelopeThemeTokens {
  paperBg: string;
  pocketBg: string;
  pocketFoldBg: string;
  linerBg: string;
  foilColor: string;
  sealColor: string;
  sealAccent: string;
  cardBg: string;
  cardInk: string;
  cardMuted: string;
  cardAccent: string;
  isDarkPaper: boolean;
}

/**
 * CR-54b / BUG-28: Bespoke theme-matched dyed cardstock, pocket & silk liner tokens.
 * Zero shared beige cotton-paper photo overlay so every envelope unmistakably
 * reflects its own theme palette with crisp contrast.
 */
export function getEnvelopeThemeTokens(
  theme: ThemeConfig,
  overrides?: { waxSealColor?: string | null; envelopeColor?: string | null }
): EnvelopeThemeTokens {
  const { id, palette } = theme;
  let tokens: EnvelopeThemeTokens;

  if (id === 'gulbahar-velvet-seal') {
    tokens = {
      paperBg: '#3B0D19',
      pocketBg: '#300A14',
      pocketFoldBg: '#46101F',
      linerBg: 'linear-gradient(155deg, #E7C97B 0%, #C8A24A 48%, #8F6B24 100%)',
      foilColor: '#F2D88F',
      sealColor: '#6E1F2E',
      sealAccent: '#F2D88F',
      cardBg: '#FAF3E9',
      cardInk: '#3A0C18',
      cardMuted: '#6D434D',
      cardAccent: '#C8A24A',
      isDarkPaper: true,
    };
  } else if (id === 'goan-heritage-villa') {
    tokens = {
      paperBg: '#E6EEF5',
      pocketBg: '#D5E2EE',
      pocketFoldBg: '#F0F5FA',
      linerBg: 'linear-gradient(155deg, #C97B63 0%, #4E6F8E 52%, #1E3F63 100%)',
      foilColor: '#1E3F63',
      sealColor: '#1E3F63',
      sealAccent: '#F2D88F',
      cardBg: '#FFFDF9',
      cardInk: '#1A2D42',
      cardMuted: '#4C6478',
      cardAccent: '#2B547E',
      isDarkPaper: false,
    };
  } else if (id === 'kesari-floral-envelope') {
    tokens = {
      paperBg: '#F7DFAB',
      pocketBg: '#EFCF8E',
      pocketFoldBg: '#FBEBC4',
      linerBg: 'linear-gradient(155deg, #D95E26 0%, #A93B17 55%, #73200B 100%)',
      foilColor: '#9E5A10',
      sealColor: '#9E2F14',
      sealAccent: '#FDE6B1',
      cardBg: '#FFFDF6',
      cardInk: '#38200E',
      cardMuted: '#734B22',
      cardAccent: '#C48A22',
      isDarkPaper: false,
    };
  } else if (id === 'pearl-crescent-envelope') {
    tokens = {
      paperBg: '#FAF8F3',
      pocketBg: '#EFEBE1',
      pocketFoldBg: '#FFFFFF',
      linerBg: 'linear-gradient(155deg, #1F5B4B 0%, #133E33 58%, #0A251E 100%)',
      foilColor: '#B5903B',
      sealColor: '#1A4D3E',
      sealAccent: '#F2D88F',
      cardBg: '#FFFDF9',
      cardInk: '#152B25',
      cardMuted: '#4A635A',
      cardAccent: '#9A7622',
      isDarkPaper: false,
    };
  } else if (id === 'shwetambar-ivory-filigree') {
    tokens = {
      paperBg: '#F8F4EC',
      pocketBg: '#EBE3D3',
      pocketFoldBg: '#FCF9F3',
      linerBg: 'linear-gradient(155deg, #C8A559 0%, #9E7C36 58%, #6D531E 100%)',
      foilColor: '#9E7C36',
      sealColor: '#8B6823',
      sealAccent: '#FBF1D4',
      cardBg: '#FFFDF8',
      cardInk: '#2E261B',
      cardMuted: '#6A5B47',
      cardAccent: '#A68335',
      isDarkPaper: false,
    };
  } else if (id === 'atelier-vows') {
    tokens = {
      paperBg: '#E7EDE5',
      pocketBg: '#D8E2D5',
      pocketFoldBg: '#F2F6F1',
      linerBg: 'linear-gradient(155deg, #526B56 0%, #344738 58%, #1E2B21 100%)',
      foilColor: '#4A614E',
      sealColor: '#3A5340',
      sealAccent: '#F2E7CF',
      cardBg: '#FFFDF9',
      cardInk: '#223025',
      cardMuted: '#546657',
      cardAccent: '#6C806B',
      isDarkPaper: false,
    };
  } else if (id === 'brass-heirloom') {
    tokens = {
      paperBg: '#281F18',
      pocketBg: '#1E1711',
      pocketFoldBg: '#32271F',
      linerBg: 'linear-gradient(155deg, #E2BE68 0%, #B48A34 55%, #75561A 100%)',
      foilColor: '#DFB962',
      sealColor: '#A67C2E',
      sealAccent: '#FFF3D1',
      cardBg: '#FAF5EB',
      cardInk: '#281F18',
      cardMuted: '#68543F',
      cardAccent: '#9F7726',
      isDarkPaper: true,
    };
  } else if (id === 'minimal-editorial') {
    tokens = {
      paperBg: '#EFEBE2',
      pocketBg: '#E2DDD1',
      pocketFoldBg: '#F7F4EE',
      linerBg: 'linear-gradient(155deg, #36332F 0%, #22201D 60%, #141311 100%)',
      foilColor: '#7A6849',
      sealColor: '#2B2824',
      sealAccent: '#E7D5AC',
      cardBg: '#FFFEFC',
      cardInk: '#1E1B18',
      cardMuted: '#5C554C',
      cardAccent: '#8F7643',
      isDarkPaper: false,
    };
  } else if (id === 'our-story-spark' || palette.isDarkCard) {
    tokens = {
      paperBg: palette.doorPrimary,
      pocketBg: palette.doorSecondary,
      pocketFoldBg: palette.surfaceAlt,
      linerBg: `linear-gradient(155deg, ${palette.accent} 0%, ${palette.doorPrimary} 100%)`,
      foilColor: palette.accent,
      sealColor: palette.sealBg,
      sealAccent: '#F2D88F',
      cardBg: palette.surface,
      cardInk: palette.ink,
      cardMuted: palette.inkMuted,
      cardAccent: palette.accent,
      isDarkPaper: true,
    };
  } else {
    tokens = {
      paperBg: palette.surfaceAlt,
      pocketBg: palette.surface,
      pocketFoldBg: palette.surfaceAlt,
      linerBg: `linear-gradient(155deg, ${palette.doorPrimary} 0%, ${palette.doorSecondary} 100%)`,
      foilColor: palette.accent,
      sealColor: palette.sealBg,
      sealAccent: '#F2D88F',
      cardBg: palette.surface,
      cardInk: palette.ink,
      cardMuted: palette.inkMuted,
      cardAccent: palette.accent,
      isDarkPaper: false,
    };
  }

  const envOverride = resolveEnvelopeOverride(overrides?.envelopeColor);
  const sealOverride = resolveWaxSealOverride(overrides?.waxSealColor);

  return {
    ...tokens,
    ...(envOverride ?? {}),
    ...(sealOverride ? { sealColor: sealOverride.color, sealAccent: sealOverride.accent } : {}),
  };
}
