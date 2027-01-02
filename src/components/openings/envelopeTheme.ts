import type { ThemeConfig } from '@/lib/themes/registry';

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
 * CR-54b: Bespoke theme-matched envelope stock, pocket & silk liner tokens.
 * Eliminates the cloned beige envelope so every theme feels custom-printed.
 */
export function getEnvelopeThemeTokens(theme: ThemeConfig): EnvelopeThemeTokens {
  const { id, palette } = theme;

  if (id === 'gulbahar-velvet-seal') {
    return {
      paperBg: '#3B0D19',
      pocketBg: '#320A15',
      pocketFoldBg: '#46101E',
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
  }

  if (id === 'goan-heritage-villa') {
    return {
      paperBg: '#F6F2EA',
      pocketBg: '#EFE9DC',
      pocketFoldBg: '#FBF8F2',
      linerBg: 'linear-gradient(160deg, #E4D7C1 0%, #C9B79B 55%, #B09B7C 100%)',
      foilColor: '#1B365D',
      sealColor: '#1B365D',
      sealAccent: '#F2D88F',
      cardBg: '#FFFDF8',
      cardInk: '#1A2433',
      cardMuted: '#4E5D70',
      cardAccent: '#254C78',
      isDarkPaper: false,
    };
  }

  if (id === 'kesari-floral-envelope') {
    return {
      paperBg: '#FBF2E1',
      pocketBg: '#F4E6CB',
      pocketFoldBg: '#FFF8EB',
      linerBg: 'linear-gradient(160deg, #EFA83B 0%, #C87B1F 55%, #965214 100%)',
      foilColor: '#C87B1F',
      sealColor: '#A83B1C',
      sealAccent: '#FDE6B1',
      cardBg: '#FFFDF7',
      cardInk: '#38200E',
      cardMuted: '#7A512A',
      cardAccent: '#C87B1F',
      isDarkPaper: false,
    };
  }

  if (id === 'pearl-crescent-envelope') {
    return {
      paperBg: '#F7F4EC',
      pocketBg: '#EDE7D9',
      pocketFoldBg: '#FCFAF5',
      linerBg: 'linear-gradient(160deg, #1E5446 0%, #123C32 58%, #0B2620 100%)',
      foilColor: '#C8A24A',
      sealColor: '#1A4D3E',
      sealAccent: '#F2D88F',
      cardBg: '#FFFDF9',
      cardInk: '#132A24',
      cardMuted: '#486259',
      cardAccent: '#9A7622',
      isDarkPaper: false,
    };
  }

  if (id === 'our-story-spark' || palette.isDarkCard) {
    return {
      paperBg: palette.doorPrimary,
      pocketBg: palette.doorSecondary,
      pocketFoldBg: palette.surfaceAlt,
      linerBg: `linear-gradient(160deg, ${palette.accent} 0%, ${palette.doorPrimary} 100%)`,
      foilColor: palette.accent,
      sealColor: palette.sealBg,
      sealAccent: '#F2D88F',
      cardBg: palette.surface,
      cardInk: palette.ink,
      cardMuted: palette.inkMuted,
      cardAccent: palette.accent,
      isDarkPaper: true,
    };
  }

  return {
    paperBg: palette.surfaceAlt,
    pocketBg: palette.surface,
    pocketFoldBg: palette.surfaceAlt,
    linerBg: `linear-gradient(160deg, ${palette.doorPrimary} 0%, ${palette.doorSecondary} 100%)`,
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
