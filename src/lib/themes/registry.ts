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
];

export const THEME_MAP: Record<string, ThemeConfig> = Object.fromEntries(
  THEME_REGISTRY.map((t) => [t.id, t])
);

export function getThemeConfig(themeId?: string): ThemeConfig {
  if (themeId && themeId in THEME_MAP) return THEME_MAP[themeId];
  return THEME_MAP['minimal-editorial'];
}
