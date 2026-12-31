import type { OpeningStyle, ReligionCategory, SacredHeader } from '@/types/invitation';

export interface ThemePalette {
  backdrop: string;      // Outer desktop viewport frame
  surface: string;       // Primary invitation card paper
  surfaceAlt: string;    // Secondary panel (RSVP/tabs)
  ink: string;           // Primary body text
  inkMuted: string;      // Secondary metadata text
  accent: string;        // Primary metallic/theme accent
  accentSoft: string;    // Translucent border / subtle tint
  doorPrimary: string;   // Opening ritual panel/envelope/curtain primary
  doorSecondary: string; // Opening ritual panel trim/shadow
  sealBg: string;        // Wax seal / bloom core color
  isDarkCard: boolean;   // Helps controls adapt contrast
}

export interface ThemeArtAssets {
  doorsImage?: string;
  curtainsImage?: string;
  backdropImage?: string;
  paperTexture?: string;
  waxSealImage?: string;
}

export interface ThemeConfig {
  id: string;
  name: string;
  subtitle: string;
  tradition: ReligionCategory;
  defaultOpening: OpeningStyle;
  defaultSacredHeader: SacredHeader;
  rtlReady: boolean;
  confettiPreset: 'gold-ivory' | 'royal-burgundy' | 'emerald-gold' | 'minimal';
  confettiColors: string[];
  motifLabel: string;
  palette: ThemePalette;
  dayNightSupported: boolean;
  ornamentStyle: 'jharokha' | 'jaali' | 'cathedral' | 'phulkari' | 'lotus' | 'editorial';
  artAssets: ThemeArtAssets;
}

export const THEME_REGISTRY: ThemeConfig[] = [
  {
    id: 'rajputana-jharokha',
    name: 'Rajputana Jharokha',
    subtitle: 'Carved sandstone doors, marigold & antique gold',
    tradition: 'hindu',
    defaultOpening: 'bifold-doors',
    defaultSacredHeader: 'ganesha',
    rtlReady: false,
    confettiPreset: 'royal-burgundy',
    confettiColors: ['#C8A24A', '#D97706', '#7F1D1D', '#F2D88F', '#FAF6F0'],
    motifLabel: 'Royal Rajasthani',
    ornamentStyle: 'jharokha',
    dayNightSupported: true,
    artAssets: {
      doorsImage: '/themes/rajputana-jharokha/doors.webp',
      paperTexture: '/themes/shared/cotton-paper.webp',
      waxSealImage: '/themes/shared/wax-seal.png',
    },
    palette: {
      backdrop: '#2A0B14',
      surface: '#FAF4E8',
      surfaceAlt: '#F2E7D3',
      ink: '#34131C',
      inkMuted: '#6D3E48',
      accent: '#B8892E',
      accentSoft: 'rgba(184, 137, 46, 0.34)',
      doorPrimary: '#5D1A2B',
      doorSecondary: '#3C0E1B',
      sealBg: '#8B1E2E',
      isDarkCard: false,
    },
  },
  {
    id: 'mughal-jaali',
    name: 'Mughal Jaali',
    subtitle: 'Emerald & gold geometric lattice, RTL Urdu ready',
    tradition: 'islamic',
    defaultOpening: 'bifold-doors',
    defaultSacredHeader: 'bismillah',
    rtlReady: true,
    confettiPreset: 'emerald-gold',
    confettiColors: ['#C8A24A', '#F2D88F', '#0B3B2E', '#1F6B54', '#FAF6F0'],
    motifLabel: 'Nikah & Walima',
    ornamentStyle: 'jaali',
    dayNightSupported: true,
    artAssets: {
      doorsImage: '/themes/mughal-jaali/doors.webp',
      paperTexture: '/themes/shared/cotton-paper.webp',
      waxSealImage: '/themes/shared/wax-seal.png',
    },
    palette: {
      backdrop: '#061F18',
      surface: '#0B3B2E',
      surfaceAlt: '#104A3A',
      ink: '#FAF6F0',
      inkMuted: '#D6CFB8',
      accent: '#DFB962',
      accentSoft: 'rgba(223, 185, 98, 0.35)',
      doorPrimary: '#0B3B2E',
      doorSecondary: '#07271E',
      sealBg: '#C8A24A',
      isDarkCard: true,
    },
  },
  {
    id: 'cathedral-stained-glass',
    name: 'Cathedral Stained Glass',
    subtitle: 'Arched lancet shutters, ivory, sage & dusty rose',
    tradition: 'christian',
    defaultOpening: 'bifold-doors',
    defaultSacredHeader: 'cross',
    rtlReady: false,
    confettiPreset: 'gold-ivory',
    confettiColors: ['#C8A24A', '#A8C1B5', '#D6A8A8', '#FAF6F0', '#0F3D3E'],
    motifLabel: 'Classic Cathedral',
    ornamentStyle: 'cathedral',
    dayNightSupported: false,
    artAssets: {
      doorsImage: '/themes/cathedral-stained-glass/doors.webp',
      paperTexture: '/themes/shared/cotton-paper.webp',
      waxSealImage: '/themes/shared/wax-seal.png',
    },
    palette: {
      backdrop: '#0D2A2B',
      surface: '#FBF7F2',
      surfaceAlt: '#EFE8DF',
      ink: '#1E3533',
      inkMuted: '#536A67',
      accent: '#9C7A42',
      accentSoft: 'rgba(156, 122, 66, 0.32)',
      doorPrimary: '#1A4546',
      doorSecondary: '#0F2E2F',
      sealBg: '#9E6A6C',
      isDarkCard: false,
    },
  },
  {
    id: 'golden-phulkari',
    name: 'Golden Phulkari',
    subtitle: 'Royal kesari velvet curtains, deep navy & zari gold',
    tradition: 'sikh',
    defaultOpening: 'velvet-curtains',
    defaultSacredHeader: 'ik-onkar',
    rtlReady: false,
    confettiPreset: 'gold-ivory',
    confettiColors: ['#E6A02E', '#F2D88F', '#142447', '#C8A24A', '#FAF6F0'],
    motifLabel: 'Anand Karaj',
    ornamentStyle: 'phulkari',
    dayNightSupported: true,
    artAssets: {
      curtainsImage: '/themes/golden-phulkari/curtains.webp',
      paperTexture: '/themes/shared/cotton-paper.webp',
      waxSealImage: '/themes/shared/wax-seal.png',
    },
    palette: {
      backdrop: '#0C162C',
      surface: '#FAF5E9',
      surfaceAlt: '#F0E4CC',
      ink: '#162447',
      inkMuted: '#4A5573',
      accent: '#C48A22',
      accentSoft: 'rgba(196, 138, 34, 0.35)',
      doorPrimary: '#162447',
      doorSecondary: '#0D1730',
      sealBg: '#C97B18',
      isDarkCard: false,
    },
  },
  {
    id: 'dilwara-lotus',
    name: 'Dilwara Lotus',
    subtitle: 'Blooming marble lotus, sandalwood & serene gold',
    tradition: 'jain',
    defaultOpening: 'lotus-bloom',
    defaultSacredHeader: 'lotus',
    rtlReady: false,
    confettiPreset: 'minimal',
    confettiColors: ['#E5CFA0', '#FAF6F0', '#C8A24A', '#C8A986'],
    motifLabel: 'Jain / Buddhist',
    ornamentStyle: 'lotus',
    dayNightSupported: false,
    artAssets: {
      backdropImage: '/themes/dilwara-lotus/backdrop.webp',
      paperTexture: '/themes/shared/cotton-paper.webp',
      waxSealImage: '/themes/shared/wax-seal.png',
    },
    palette: {
      backdrop: '#362D24',
      surface: '#FCF9F3',
      surfaceAlt: '#F2EBE0',
      ink: '#3A3026',
      inkMuted: '#726252',
      accent: '#B59247',
      accentSoft: 'rgba(181, 146, 71, 0.3)',
      doorPrimary: '#EDE2D0',
      doorSecondary: '#D8C7AF',
      sealBg: '#B59247',
      isDarkCard: false,
    },
  },
  {
    id: 'minimal-editorial',
    name: 'Minimal Editorial',
    subtitle: 'Embossed wax-seal envelope, archival ivory & gold',
    tradition: 'secular',
    defaultOpening: 'wax-envelope',
    defaultSacredHeader: 'none',
    rtlReady: true,
    confettiPreset: 'minimal',
    confettiColors: ['#C8A24A', '#F2D88F', '#FAF6F0', '#8F6B24'],
    motifLabel: 'Pan-Indian / Global',
    ornamentStyle: 'editorial',
    dayNightSupported: false,
    artAssets: {
      backdropImage: '/themes/minimal-editorial/liner.webp',
      paperTexture: '/themes/shared/cotton-paper.webp',
      waxSealImage: '/themes/shared/wax-seal.png',
    },
    palette: {
      backdrop: '#1A1815',
      surface: '#FAF6F0',
      surfaceAlt: '#F0EAE0',
      ink: '#1F1B16',
      inkMuted: '#6A5F52',
      accent: '#B8913D',
      accentSoft: 'rgba(184, 145, 61, 0.28)',
      doorPrimary: '#EFE8DB',
      doorSecondary: '#DED3C0',
      sealBg: '#4A102A',
      isDarkCard: false,
    },
  },
  {
    id: 'kanjeevaram-temple-silk',
    name: 'Kanjeevaram Temple Silk',
    subtitle: 'Temple-maroon zari silk drapes, jasmine & brass-lamp glow',
    tradition: 'hindu',
    defaultOpening: 'velvet-curtains',
    defaultSacredHeader: 'ganesha',
    rtlReady: false,
    confettiPreset: 'gold-ivory',
    confettiColors: ['#D4AF37', '#F2D88F', '#4E1118', '#FAF6F0'],
    motifLabel: 'South Indian Muhurtham',
    ornamentStyle: 'phulkari',
    dayNightSupported: true,
    artAssets: {
      paperTexture: '/themes/shared/cotton-paper.webp',
      waxSealImage: '/themes/shared/wax-seal.png',
    },
    palette: {
      backdrop: '#26070B',
      surface: '#FBF5EA',
      surfaceAlt: '#F2E5CF',
      ink: '#350B11',
      inkMuted: '#6E3B42',
      accent: '#B88D22',
      accentSoft: 'rgba(212, 175, 55, 0.34)',
      doorPrimary: '#4E1118',
      doorSecondary: '#30090E',
      sealBg: '#4E1118',
      isDarkCard: false,
    },
  },
  {
    id: 'marigold-courtyard',
    name: 'Marigold Courtyard',
    subtitle: 'Watercolor marigolds, mango leaves & warm ivory cotton',
    tradition: 'hindu',
    defaultOpening: 'wax-envelope',
    defaultSacredHeader: 'lotus',
    rtlReady: false,
    confettiPreset: 'gold-ivory',
    confettiColors: ['#F4B41A', '#E67E22', '#C88A1E', '#6B8E6B', '#FFFBF0'],
    motifLabel: 'Haldi & Mehendi',
    ornamentStyle: 'editorial',
    dayNightSupported: true,
    artAssets: {
      backdropImage: '/themes/marigold-courtyard/liner.webp',
      paperTexture: '/themes/shared/cotton-paper.webp',
      waxSealImage: '/themes/shared/wax-seal.png',
    },
    palette: {
      backdrop: '#2D2414',
      surface: '#FFFBF0',
      surfaceAlt: '#F5ECDA',
      ink: '#2F2312',
      inkMuted: '#6D5836',
      accent: '#C88A1E',
      accentSoft: 'rgba(200, 138, 30, 0.32)',
      doorPrimary: '#F2E4C6',
      doorSecondary: '#DFCCA5',
      sealBg: '#C88A1E',
      isDarkCard: false,
    },
  },
  {
    id: 'royal-dakhni-velvet',
    name: 'Royal Dakhni Velvet',
    subtitle: 'Nizam burgundy velvet, geometric arabesque & champagne gold',
    tradition: 'islamic',
    defaultOpening: 'velvet-curtains',
    defaultSacredHeader: 'bismillah',
    rtlReady: true,
    confettiPreset: 'royal-burgundy',
    confettiColors: ['#D8B36A', '#F2D88F', '#3B0D18', '#FAF6F0'],
    motifLabel: 'Hyderabadi Nikah',
    ornamentStyle: 'jaali',
    dayNightSupported: true,
    artAssets: {
      paperTexture: '/themes/shared/cotton-paper.webp',
      waxSealImage: '/themes/shared/wax-seal.png',
    },
    palette: {
      backdrop: '#1B050A',
      surface: '#3B0D18',
      surfaceAlt: '#4F1422',
      ink: '#FAF6F0',
      inkMuted: '#DFCEB4',
      accent: '#D8B36A',
      accentSoft: 'rgba(216, 179, 106, 0.36)',
      doorPrimary: '#3B0D18',
      doorSecondary: '#24070E',
      sealBg: '#C8A24A',
      isDarkCard: true,
    },
  },
  {
    id: 'pearl-crescent-envelope',
    name: 'Pearl Crescent Envelope',
    subtitle: 'Pearlescent ivory silk & embossed champagne arabesque',
    tradition: 'islamic',
    defaultOpening: 'wax-envelope',
    defaultSacredHeader: 'bismillah',
    rtlReady: true,
    confettiPreset: 'gold-ivory',
    confettiColors: ['#C8A24A', '#EAE2D3', '#FAF7F2', '#9E7B2F'],
    motifLabel: 'Modern Nikah',
    ornamentStyle: 'editorial',
    dayNightSupported: false,
    artAssets: {
      paperTexture: '/themes/shared/cotton-paper.webp',
      waxSealImage: '/themes/shared/wax-seal.png',
    },
    palette: {
      backdrop: '#2A251D',
      surface: '#FAF7F2',
      surfaceAlt: '#EFE9DD',
      ink: '#262018',
      inkMuted: '#685D4C',
      accent: '#9E7B2F',
      accentSoft: 'rgba(158, 123, 47, 0.32)',
      doorPrimary: '#F0EAE0',
      doorSecondary: '#DED4C3',
      sealBg: '#9E7B2F',
      isDarkCard: false,
    },
  },
  {
    id: 'goan-heritage-villa',
    name: 'Goan Heritage Villa',
    subtitle: 'Azulejo blue tiles, terracotta & bougainvillea courtyard',
    tradition: 'christian',
    defaultOpening: 'wax-envelope',
    defaultSacredHeader: 'cross',
    rtlReady: false,
    confettiPreset: 'gold-ivory',
    confettiColors: ['#2B547E', '#C97B63', '#D96B8C', '#7C8F6E', '#FAF6EE'],
    motifLabel: 'Goan Coastal Wedding',
    ornamentStyle: 'editorial',
    dayNightSupported: true,
    artAssets: {
      paperTexture: '/themes/shared/cotton-paper.webp',
      waxSealImage: '/themes/shared/wax-seal.png',
    },
    palette: {
      backdrop: '#122436',
      surface: '#FAF6EE',
      surfaceAlt: '#EEF0F2',
      ink: '#1E3246',
      inkMuted: '#4C6478',
      accent: '#2B547E',
      accentSoft: 'rgba(43, 84, 126, 0.28)',
      doorPrimary: '#EAE5DA',
      doorSecondary: '#D4CDC0',
      sealBg: '#2B547E',
      isDarkCard: false,
    },
  },
  {
    id: 'ivory-lace-pearl',
    name: 'Ivory Lace & Pearl',
    subtitle: 'Chantilly lace drapes, pearl strands & dusty-rose florals',
    tradition: 'christian',
    defaultOpening: 'velvet-curtains',
    defaultSacredHeader: 'botanical',
    rtlReady: false,
    confettiPreset: 'minimal',
    confettiColors: ['#9B6B73', '#D4B896', '#FDFBF7', '#E8D5D8'],
    motifLabel: 'Heirloom Bridal',
    ornamentStyle: 'cathedral',
    dayNightSupported: false,
    artAssets: {
      paperTexture: '/themes/shared/cotton-paper.webp',
      waxSealImage: '/themes/shared/wax-seal.png',
    },
    palette: {
      backdrop: '#362629',
      surface: '#FDFBF7',
      surfaceAlt: '#F4ECEE',
      ink: '#3A262A',
      inkMuted: '#755A60',
      accent: '#9B6B73',
      accentSoft: 'rgba(155, 107, 115, 0.30)',
      doorPrimary: '#F0E6E8',
      doorSecondary: '#DFCFD2',
      sealBg: '#9B6B73',
      isDarkCard: false,
    },
  },
];

export const THEME_MAP: Record<string, ThemeConfig> = Object.fromEntries(
  THEME_REGISTRY.map((t) => [t.id, t])
);

export function getThemeConfig(themeId?: string): ThemeConfig {
  if (themeId && themeId in THEME_MAP) return THEME_MAP[themeId];
  return THEME_MAP['minimal-editorial'];
}
