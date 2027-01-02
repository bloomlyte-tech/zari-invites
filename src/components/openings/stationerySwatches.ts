export interface SwatchOption<T extends string> {
  value: T;
  label: string;
  /** Contrast-safe embossed monogram / foil accent color for wax seals */
  accent?: string;
  /** Coordinated envelope paper, pocket, fold, foil & dark-surface tokens */
  envelope?: {
    paperBg: string;
    pocketBg: string;
    pocketFoldBg: string;
    foilColor: string;
    isDarkPaper: boolean;
  };
}

export const WAX_SEAL_HEX_LIST = [
  '#5C1423',
  '#B08A3A',
  '#184235',
  '#1B2A4A',
  '#9E4B4B',
  '#1C1C1E',
] as const;

export type WaxSealColor = (typeof WAX_SEAL_HEX_LIST)[number];

export const ENVELOPE_HEX_LIST = [
  '#F7F1E5',
  '#EADBC4',
  '#3B0D19',
  '#DCE3D8',
  '#EAD7D4',
  '#1D222B',
] as const;

export type EnvelopeColor = (typeof ENVELOPE_HEX_LIST)[number];

export const WAX_SEAL_SWATCHES: readonly SwatchOption<WaxSealColor>[] = [
  { value: '#5C1423', label: 'Deep Burgundy', accent: '#F2D88F' },
  { value: '#B08A3A', label: 'Antique Gold', accent: '#201506' },
  { value: '#184235', label: 'Forest Emerald', accent: '#F2D88F' },
  { value: '#1B2A4A', label: 'Royal Navy', accent: '#F2D88F' },
  { value: '#9E4B4B', label: 'Rose Terracotta', accent: '#FBF0D9' },
  { value: '#1C1C1E', label: 'Midnight Obsidian', accent: '#F2D88F' },
] as const;

export const ENVELOPE_COLOR_SWATCHES: readonly SwatchOption<EnvelopeColor>[] = [
  {
    value: '#F7F1E5',
    label: 'Warm Ivory',
    envelope: {
      paperBg: '#F7F1E5',
      pocketBg: '#EAE1CF',
      pocketFoldBg: '#FCF8F0',
      foilColor: '#9A7622',
      isDarkPaper: false,
    },
  },
  {
    value: '#EADBC4',
    label: 'Champagne Sand',
    envelope: {
      paperBg: '#EADBC4',
      pocketBg: '#DBCAAD',
      pocketFoldBg: '#F3E7D4',
      foilColor: '#8A651E',
      isDarkPaper: false,
    },
  },
  {
    value: '#3B0D19',
    label: 'Deep Burgundy',
    envelope: {
      paperBg: '#3B0D19',
      pocketBg: '#2D0912',
      pocketFoldBg: '#491221',
      foilColor: '#F2D88F',
      isDarkPaper: true,
    },
  },
  {
    value: '#DCE3D8',
    label: 'Sage Mist',
    envelope: {
      paperBg: '#DCE3D8',
      pocketBg: '#CBD4C6',
      pocketFoldBg: '#E9EEE6',
      foilColor: '#455A44',
      isDarkPaper: false,
    },
  },
  {
    value: '#EAD7D4',
    label: 'Dusty Rose',
    envelope: {
      paperBg: '#EAD7D4',
      pocketBg: '#DAC2BE',
      pocketFoldBg: '#F4E5E3',
      foilColor: '#7E4C4E',
      isDarkPaper: false,
    },
  },
  {
    value: '#1D222B',
    label: 'Midnight Slate',
    envelope: {
      paperBg: '#1D222B',
      pocketBg: '#151921',
      pocketFoldBg: '#262D39',
      foilColor: '#E7C97B',
      isDarkPaper: true,
    },
  },
] as const;

export function resolveWaxSealOverride(raw?: string | null): { color: WaxSealColor; accent: string } | null {
  if (!raw) return null;
  const match = WAX_SEAL_SWATCHES.find((s) => s.value.toLowerCase() === raw.trim().toLowerCase());
  if (!match || !match.accent) return null;
  return { color: match.value, accent: match.accent };
}

export function resolveEnvelopeOverride(raw?: string | null) {
  if (!raw) return null;
  const match = ENVELOPE_COLOR_SWATCHES.find((s) => s.value.toLowerCase() === raw.trim().toLowerCase());
  return match?.envelope ?? null;
}
