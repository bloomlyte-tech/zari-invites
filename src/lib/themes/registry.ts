import type { OpeningStyle, ReligionCategory, SacredHeader } from '@/types/invitation';
import { EXTRA_THEMES } from './extraThemes';
import { getTemplateSearchTags } from './searchTags';
import { getOpeningInteraction, type OpeningInteraction } from './openingInteraction';

export type TemplateTier = 'signature' | 'royal' | 'concierge';
export type InnerLayoutType =
  | 'arch-sanctuary'
  | 'silk-folio'
  | 'courtyard-mosaic'
  | 'order-of-service'
  | 'editorial-gazette'
  | 'celestial-nocturne';

export interface ThemePalette {
  backdrop: string;
  surface: string;
  surfaceAlt: string;
  ink: string;
  inkMuted: string;
  accent: string;
  accentSoft: string;
  doorPrimary: string;
  doorSecondary: string;
  sealBg: string;
  isDarkCard: boolean;
}

export interface ThemeArtAssets {
  doorsImage?: string;
  curtainsImage?: string;
  backdropImage?: string;
  paperTexture?: string;
  waxSealImage?: string;
}

export type AtmosphereMode =
  | 'none'
  | 'marigold-sparks'
  | 'lantern-embers'
  | 'rose-petals'
  | 'dawn-mist'
  | 'starlight-glint';

export type HeroMode = 'framed' | 'fullbleed-parallax';
export type PocketDockStyle = 'none' | 'obsidian-pill' | 'ivory-minimal';
export type NavigationMode = 'scroll' | 'chapters';

export interface ComposableLayer {
  assetId: string;
  role: 'paper' | 'frame' | 'floral' | 'ribbon' | 'seal' | 'border' | 'scene';
  position:
    | 'full'
    | 'top-start'
    | 'top-end'
    | 'bottom-start'
    | 'bottom-end'
    | 'center'
    | 'top-edge'
    | 'bottom-edge';
  opacity: number;
  blendMode?: 'normal' | 'multiply' | 'soft-light' | 'screen';
  parallax?: number;
}

export interface ThemeExperience {
  atmosphere: AtmosphereMode;
  heroMode: HeroMode;
  innerGatefold: boolean;
  pocketDockStyle: PocketDockStyle;
  showSkipOpening: boolean;
  navigationMode?: NavigationMode;
  layers?: ComposableLayer[];
}

export interface EnvelopeArtwork {
  base: string;
  gilded: string;
  sealHex: string;
  placeholderBg?: string;
  sealCenterY?: number;
}

export interface ThemeConfig {
  id: string;
  name: string;
  subtitle: string;
  tradition: ReligionCategory;
  requiredTier: TemplateTier;
  innerLayout: InnerLayoutType;
  defaultOpening: OpeningStyle;
  openingInteraction: OpeningInteraction;
  defaultSacredHeader: SacredHeader;
  rtlReady: boolean;
  confettiPreset: 'gold-ivory' | 'royal-burgundy' | 'emerald-gold' | 'minimal';
  confettiColors: string[];
  motifLabel: string;
  palette: ThemePalette;
  dayNightSupported: boolean;
  ornamentStyle: 'jharokha' | 'jaali' | 'cathedral' | 'phulkari' | 'lotus' | 'editorial';
  artAssets: ThemeArtAssets;
  experience: ThemeExperience;
  demoCouplePhoto?: string;
  demoCouplePhotoAlt?: string;
  demoCouplePhotoPosition?: string;
  envelopeArtwork?: EnvelopeArtwork;
  searchTags?: string[];
}

export type RawThemeConfig = Omit<ThemeConfig, 'openingInteraction'> & {
  openingInteraction?: OpeningInteraction;
};

/**
 * 46-Theme Multicultural Catalog (incl. 2 Concierge Studio Editions).
 * (No CSS repeating-linear-gradient stripes anywhere; uses painted WebP textures & filigree SVG.)
 */
const BASE_THEME_REGISTRY: RawThemeConfig[] = [
  // ─── HINDU (3) ───────────────────────────────────────────────────────────────
  {
    id: 'marigold-courtyard',
    name: 'Marigold Courtyard',
    subtitle: 'Pullable marigold toran, mango leaves & warm ivory cotton',
    tradition: 'hindu',
    requiredTier: 'royal',
    innerLayout: 'courtyard-mosaic',
    defaultOpening: 'toran-pull',
    defaultSacredHeader: 'botanical',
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
    experience: {
      atmosphere: 'marigold-sparks',
      heroMode: 'framed',
      innerGatefold: false,
      pocketDockStyle: 'none',
      showSkipOpening: true,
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
    id: 'rajputana-jharokha',
    name: 'Rajputana Jharokha',
    subtitle: 'Carved sandstone bi-fold palace doors & antique gold',
    tradition: 'hindu',
    requiredTier: 'royal',
    innerLayout: 'arch-sanctuary',
    defaultOpening: 'bifold-doors',
    defaultSacredHeader: 'none',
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
    experience: {
      atmosphere: 'marigold-sparks',
      heroMode: 'fullbleed-parallax',
      innerGatefold: true,
      pocketDockStyle: 'obsidian-pill',
      showSkipOpening: true,
    },
    demoCouplePhoto: '/assets/demos/couples/rajputana-jharokha.webp',
    demoCouplePhotoAlt: 'Arjun and Meera royal Udaipur portrait',
    demoCouplePhotoPosition: '50% 18%',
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
    id: 'kanjeevaram-temple-silk',
    name: 'Kanjeevaram Temple Silk',
    subtitle: 'Temple-maroon zari royal scroll, jasmine & brass-lamp glow',
    tradition: 'hindu',
    requiredTier: 'royal',
    innerLayout: 'silk-folio',
    defaultOpening: 'royal-scroll',
    defaultSacredHeader: 'none',
    rtlReady: false,
    confettiPreset: 'gold-ivory',
    confettiColors: ['#D4AF37', '#F2D88F', '#4E1118', '#FAF6F0'],
    motifLabel: 'South Indian Muhurtham',
    ornamentStyle: 'phulkari',
    dayNightSupported: true,
    artAssets: {
      curtainsImage: '/assets/library/frames/kanjeevaram-temple-silk-curtains.webp',
      paperTexture: '/themes/shared/cotton-paper.webp',
      waxSealImage: '/themes/shared/wax-seal.png',
    },
    experience: {
      atmosphere: 'lantern-embers',
      heroMode: 'framed',
      innerGatefold: true,
      pocketDockStyle: 'obsidian-pill',
      showSkipOpening: true,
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

  // ─── ISLAMIC (3, RTL-Ready) ──────────────────────────────────────────────────
  {
    id: 'pearl-crescent-envelope',
    name: 'Pearl Crescent Envelope',
    subtitle: 'Pearlescent ivory silk & embossed champagne arabesque',
    tradition: 'islamic',
    requiredTier: 'signature',
    innerLayout: 'order-of-service',
    defaultOpening: 'wax-envelope',
    defaultSacredHeader: 'none',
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
    experience: {
      atmosphere: 'none',
      heroMode: 'framed',
      innerGatefold: false,
      pocketDockStyle: 'ivory-minimal',
      showSkipOpening: false,
    },
    envelopeArtwork: {
      base: '/assets/envelopes/pearl-crescent-envelope/base.webp',
      gilded: '/assets/envelopes/pearl-crescent-envelope/gilded.webp',
      sealHex: '#9E7B2F',
      placeholderBg: '#E7E5D9',
      sealCenterY: 49,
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
    id: 'mughal-jaali',
    name: 'Mughal Jaali',
    subtitle: 'Backlit emerald jaali shadow sweep, RTL Urdu ready',
    tradition: 'islamic',
    requiredTier: 'royal',
    innerLayout: 'courtyard-mosaic',
    defaultOpening: 'wax-envelope',
    defaultSacredHeader: 'none',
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
    experience: {
      atmosphere: 'lantern-embers',
      heroMode: 'fullbleed-parallax',
      innerGatefold: false,
      pocketDockStyle: 'obsidian-pill',
      showSkipOpening: true,
      navigationMode: 'chapters',
    },
    envelopeArtwork: {
      base: '/assets/envelopes/mughal-jaali/base.webp',
      gilded: '/assets/envelopes/mughal-jaali/gilded.webp',
      sealHex: '#C8A24A',
      placeholderBg: '#0F4D36',
      sealCenterY: 50,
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
    id: 'royal-dakhni-velvet',
    name: 'Royal Dakhni Velvet',
    subtitle: 'Nizam burgundy velvet curtains & champagne gold arabesque',
    tradition: 'islamic',
    requiredTier: 'royal',
    innerLayout: 'silk-folio',
    defaultOpening: 'velvet-curtains',
    defaultSacredHeader: 'none',
    rtlReady: true,
    confettiPreset: 'royal-burgundy',
    confettiColors: ['#D8B36A', '#F2D88F', '#3B0D18', '#FAF6F0'],
    motifLabel: 'Hyderabadi Nikah',
    ornamentStyle: 'jaali',
    dayNightSupported: true,
    artAssets: {
      curtainsImage: '/assets/library/frames/royal-dakhni-velvet-curtains.webp',
      paperTexture: '/themes/shared/cotton-paper.webp',
      waxSealImage: '/themes/shared/wax-seal.png',
    },
    experience: {
      atmosphere: 'starlight-glint',
      heroMode: 'fullbleed-parallax',
      innerGatefold: true,
      pocketDockStyle: 'obsidian-pill',
      showSkipOpening: true,
    },
    palette: {
      backdrop: '#1B050A',
      surface: '#3B0D18',
      surfaceAlt: '#4F1422',
      ink: '#FAF6F0',
      inkMuted: '#DFCEB4',
      accent: '#D8B36A',
      accentSoft: 'rgba(216, 179, 106, 0.36)',
      doorPrimary: '#26080F',
      doorSecondary: '#160408',
      sealBg: '#C8A24A',
      isDarkCard: true,
    },
  },

  // ─── CHRISTIAN (3) ───────────────────────────────────────────────────────────
  {
    id: 'goan-heritage-villa',
    name: 'Goan Heritage Villa',
    subtitle: 'Azulejo blue tiles, terracotta & bougainvillea courtyard',
    tradition: 'christian',
    requiredTier: 'signature',
    innerLayout: 'courtyard-mosaic',
    defaultOpening: 'wax-envelope',
    defaultSacredHeader: 'none',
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
    experience: {
      atmosphere: 'none',
      heroMode: 'framed',
      innerGatefold: false,
      pocketDockStyle: 'ivory-minimal',
      showSkipOpening: false,
    },
    envelopeArtwork: {
      base: '/assets/envelopes/goan-heritage-villa/base.webp',
      gilded: '/assets/envelopes/goan-heritage-villa/gilded.webp',
      sealHex: '#2B547E',
      placeholderBg: '#CED8E2',
      sealCenterY: 50,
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
    id: 'cathedral-stained-glass',
    name: 'Cathedral Stained Glass',
    subtitle: 'Arched lancet shutters, ivory, sage & dusty rose',
    tradition: 'christian',
    requiredTier: 'royal',
    innerLayout: 'order-of-service',
    defaultOpening: 'bifold-doors',
    defaultSacredHeader: 'none',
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
    experience: {
      atmosphere: 'dawn-mist',
      heroMode: 'fullbleed-parallax',
      innerGatefold: false,
      pocketDockStyle: 'ivory-minimal',
      showSkipOpening: true,
    },
    demoCouplePhoto: '/assets/demos/couples/cathedral-stained-glass.webp',
    demoCouplePhotoAlt: 'Clara and Daniel heritage Goa portrait',
    demoCouplePhotoPosition: '50% 18%',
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
    id: 'ivory-lace-pearl',
    name: 'Ivory Lace & Pearl',
    subtitle: 'Sheer Chantilly veil lift, pearl strands & dusty-rose florals',
    tradition: 'christian',
    requiredTier: 'royal',
    innerLayout: 'editorial-gazette',
    defaultOpening: 'veil-lift',
    defaultSacredHeader: 'botanical',
    rtlReady: false,
    confettiPreset: 'minimal',
    confettiColors: ['#9B6B73', '#D4B896', '#FDFBF7', '#E8D5D8'],
    motifLabel: 'Heirloom Bridal',
    ornamentStyle: 'cathedral',
    dayNightSupported: false,
    artAssets: {
      backdropImage: '/assets/library/florals/ivory-lace-pearl-backdrop.webp',
      paperTexture: '/themes/shared/cotton-paper.webp',
      waxSealImage: '/themes/shared/wax-seal.png',
    },
    experience: {
      atmosphere: 'rose-petals',
      heroMode: 'framed',
      innerGatefold: true,
      pocketDockStyle: 'ivory-minimal',
      showSkipOpening: true,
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

  // ─── SIKH (3) ────────────────────────────────────────────────────────────────
  {
    id: 'kesari-floral-envelope',
    name: 'Kesari Floral Envelope',
    subtitle: 'Warm saffron-ivory paper, gold paisley filigree & marigold',
    tradition: 'sikh',
    requiredTier: 'signature',
    innerLayout: 'editorial-gazette',
    defaultOpening: 'wax-envelope',
    defaultSacredHeader: 'none',
    rtlReady: false,
    confettiPreset: 'gold-ivory',
    confettiColors: ['#E6A02E', '#F2D88F', '#FAF5E9', '#C48A22'],
    motifLabel: 'Roka & Anand Karaj',
    ornamentStyle: 'editorial',
    dayNightSupported: false,
    artAssets: {
      paperTexture: '/themes/shared/cotton-paper.webp',
      waxSealImage: '/themes/shared/wax-seal.png',
    },
    experience: {
      atmosphere: 'marigold-sparks',
      heroMode: 'framed',
      innerGatefold: false,
      pocketDockStyle: 'none',
      showSkipOpening: false,
    },
    envelopeArtwork: {
      base: '/assets/envelopes/kesari-floral-envelope/base.webp',
      gilded: '/assets/envelopes/kesari-floral-envelope/gilded.webp',
      sealHex: '#B87616',
      placeholderBg: '#E3D4B9',
      sealCenterY: 50,
    },
    palette: {
      backdrop: '#2F210D',
      surface: '#FDF7EC',
      surfaceAlt: '#F5E8CE',
      ink: '#33220B',
      inkMuted: '#70552C',
      accent: '#C48A22',
      accentSoft: 'rgba(196, 138, 34, 0.32)',
      doorPrimary: '#F4E5C7',
      doorSecondary: '#E2CCA2',
      sealBg: '#B87616',
      isDarkCard: false,
    },
  },
  {
    id: 'golden-phulkari',
    name: 'Golden Phulkari',
    subtitle: 'Royal kesari velvet curtains, deep navy & zari gold',
    tradition: 'sikh',
    requiredTier: 'royal',
    innerLayout: 'silk-folio',
    defaultOpening: 'velvet-curtains',
    defaultSacredHeader: 'none',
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
    experience: {
      atmosphere: 'lantern-embers',
      heroMode: 'framed',
      innerGatefold: true,
      pocketDockStyle: 'obsidian-pill',
      showSkipOpening: true,
    },
    demoCouplePhoto: '/assets/demos/couples/golden-phulkari.webp',
    demoCouplePhotoAlt: 'Harpreet and Simran Anand Karaj portrait',
    demoCouplePhotoPosition: '50% 18%',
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
    id: 'darbar-marble-arch',
    name: 'Darbar Marble Arch',
    subtitle: 'Sarovar dawn water ripple & white marble gold glow',
    tradition: 'sikh',
    requiredTier: 'royal',
    innerLayout: 'arch-sanctuary',
    defaultOpening: 'sarovar-ripple',
    defaultSacredHeader: 'none',
    rtlReady: false,
    confettiPreset: 'gold-ivory',
    confettiColors: ['#D4AF37', '#F2D88F', '#FFFDF8', '#C8A24A'],
    motifLabel: 'Grand Anand Karaj',
    ornamentStyle: 'lotus',
    dayNightSupported: true,
    artAssets: {
      paperTexture: '/themes/shared/cotton-paper.webp',
      waxSealImage: '/themes/shared/wax-seal.png',
    },
    experience: {
      atmosphere: 'dawn-mist',
      heroMode: 'fullbleed-parallax',
      innerGatefold: false,
      pocketDockStyle: 'ivory-minimal',
      showSkipOpening: true,
    },
    palette: {
      backdrop: '#231D15',
      surface: '#FFFEFB',
      surfaceAlt: '#F4EFE4',
      ink: '#292218',
      inkMuted: '#6D5E46',
      accent: '#B58B2A',
      accentSoft: 'rgba(181, 139, 42, 0.32)',
      doorPrimary: '#EAE2D2',
      doorSecondary: '#D6C8AE',
      sealBg: '#9B751E',
      isDarkCard: false,
    },
  },

  // ─── JAIN & BUDDHIST (3) ─────────────────────────────────────────────────────
  {
    id: 'serene-stupa-envelope',
    name: 'Serene Stupa Folio',
    subtitle: 'Layered palm-fan stationery with bodhi-leaf gold borders',
    tradition: 'buddhist',
    requiredTier: 'signature',
    innerLayout: 'celestial-nocturne',
    defaultOpening: 'palm-fan',
    defaultSacredHeader: 'botanical',
    rtlReady: false,
    confettiPreset: 'minimal',
    confettiColors: ['#C8A24A', '#EAE0CE', '#6D7F68', '#FAF6F0'],
    motifLabel: 'Peace & Blessing',
    ornamentStyle: 'lotus',
    dayNightSupported: false,
    artAssets: {
      paperTexture: '/themes/shared/cotton-paper.webp',
      waxSealImage: '/themes/shared/wax-seal.png',
    },
    experience: {
      atmosphere: 'none',
      heroMode: 'framed',
      innerGatefold: false,
      pocketDockStyle: 'none',
      showSkipOpening: false,
    },
    palette: {
      backdrop: '#27241D',
      surface: '#FBF8F1',
      surfaceAlt: '#F0E9DC',
      ink: '#312A20',
      inkMuted: '#6B6050',
      accent: '#9B8042',
      accentSoft: 'rgba(155, 128, 66, 0.30)',
      doorPrimary: '#E8DFCF',
      doorSecondary: '#D4C7AF',
      sealBg: '#7E6937',
      isDarkCard: false,
    },
  },
  {
    id: 'sandalwood-sanctuary',
    name: 'Sandalwood Sanctuary',
    subtitle: 'Carved sandalwood & ivory double doors with lotus lattice',
    tradition: 'jain',
    requiredTier: 'signature',
    innerLayout: 'arch-sanctuary',
    defaultOpening: 'bifold-doors',
    defaultSacredHeader: 'botanical',
    rtlReady: false,
    confettiPreset: 'minimal',
    confettiColors: ['#C8A986', '#B59247', '#FCF9F3', '#E5CFA0'],
    motifLabel: 'Hastmilap & Sanctuary',
    ornamentStyle: 'lotus',
    dayNightSupported: false,
    artAssets: {
      paperTexture: '/themes/shared/cotton-paper.webp',
      waxSealImage: '/themes/shared/wax-seal.png',
    },
    experience: {
      atmosphere: 'dawn-mist',
      heroMode: 'framed',
      innerGatefold: true,
      pocketDockStyle: 'ivory-minimal',
      showSkipOpening: true,
    },
    palette: {
      backdrop: '#2C2117',
      surface: '#FBF7F0',
      surfaceAlt: '#EFE6D7',
      ink: '#3A2B1D',
      inkMuted: '#725C47',
      accent: '#A87F3D',
      accentSoft: 'rgba(168, 127, 61, 0.32)',
      doorPrimary: '#8C6743',
      doorSecondary: '#66482D',
      sealBg: '#9B7036',
      isDarkCard: false,
    },
  },
  {
    id: 'dilwara-lotus',
    name: 'Dilwara Lotus',
    subtitle: 'Self-tracing gold kolam mandala on serene marble ivory',
    tradition: 'jain',
    requiredTier: 'royal',
    innerLayout: 'order-of-service',
    defaultOpening: 'kolam-trace',
    defaultSacredHeader: 'botanical',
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
    experience: {
      atmosphere: 'none',
      heroMode: 'framed',
      innerGatefold: false,
      pocketDockStyle: 'ivory-minimal',
      showSkipOpening: true,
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

  // ─── MILESTONES / GLOBAL (3) ─────────────────────────────────────────────────
  {
    id: 'minimal-editorial',
    name: 'Minimal Editorial',
    subtitle: 'Embossed wax-seal envelope, archival ivory & gold',
    tradition: 'secular',
    requiredTier: 'signature',
    innerLayout: 'editorial-gazette',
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
    experience: {
      atmosphere: 'none',
      heroMode: 'framed',
      innerGatefold: false,
      pocketDockStyle: 'none',
      showSkipOpening: false,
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
    id: 'botanical-garden-bloom',
    name: 'Botanical Garden Bloom',
    subtitle: 'Blush peonies, sage eucalyptus & champagne lotus bloom',
    tradition: 'secular',
    requiredTier: 'royal',
    innerLayout: 'courtyard-mosaic',
    defaultOpening: 'lotus-bloom',
    defaultSacredHeader: 'botanical',
    rtlReady: false,
    confettiPreset: 'gold-ivory',
    confettiColors: ['#E2B5BE', '#8BA38F', '#D4AF37', '#FCF8F5'],
    motifLabel: 'Garden Soirée',
    ornamentStyle: 'lotus',
    dayNightSupported: false,
    artAssets: {
      paperTexture: '/themes/shared/cotton-paper.webp',
      waxSealImage: '/themes/shared/wax-seal.png',
    },
    experience: {
      atmosphere: 'rose-petals',
      heroMode: 'fullbleed-parallax',
      innerGatefold: false,
      pocketDockStyle: 'ivory-minimal',
      showSkipOpening: true,
    },
    palette: {
      backdrop: '#253129',
      surface: '#FCF8F5',
      surfaceAlt: '#F2ECE7',
      ink: '#28362D',
      inkMuted: '#5C6F62',
      accent: '#8BA38F',
      accentSoft: 'rgba(139, 163, 143, 0.34)',
      doorPrimary: '#E8EDE9',
      doorSecondary: '#D2DCD5',
      sealBg: '#B8848D',
      isDarkCard: false,
    },
  },
  {
    id: 'midnight-starlight',
    name: 'Midnight Starlight',
    subtitle: 'Matte obsidian celestial eclipse & Art-Deco gold constellations',
    tradition: 'secular',
    requiredTier: 'royal',
    innerLayout: 'celestial-nocturne',
    defaultOpening: 'celestial-eclipse',
    defaultSacredHeader: 'none',
    rtlReady: true,
    confettiPreset: 'gold-ivory',
    confettiColors: ['#F2D88F', '#C8A24A', '#FFFDF8', '#8F6B24'],
    motifLabel: 'Black-Tie Gala',
    ornamentStyle: 'editorial',
    dayNightSupported: true,
    artAssets: {
      paperTexture: '/assets/library/papers/obsidian-embossed-linen.webp',
      waxSealImage: '/themes/shared/wax-seal.png',
    },
    experience: {
      atmosphere: 'starlight-glint',
      heroMode: 'fullbleed-parallax',
      innerGatefold: true,
      pocketDockStyle: 'obsidian-pill',
      showSkipOpening: true,
    },
    palette: {
      backdrop: '#050506',
      surface: '#0B0B0C',
      surfaceAlt: '#151518',
      ink: '#FAF6F0',
      inkMuted: '#CFC6B4',
      accent: '#DFB962',
      accentSoft: 'rgba(223, 185, 98, 0.36)',
      doorPrimary: '#0B0B0C',
      doorSecondary: '#050506',
      sealBg: '#C8A24A',
      isDarkCard: true,
    },
  },
  ...EXTRA_THEMES,
];

export const THEME_REGISTRY: ThemeConfig[] = BASE_THEME_REGISTRY.map((t) => ({
  ...t,
  openingInteraction: t.openingInteraction ?? getOpeningInteraction(t.defaultOpening),
  searchTags: t.searchTags ?? getTemplateSearchTags(t.id),
}));

export const THEME_MAP: Record<string, ThemeConfig> = Object.fromEntries(
  THEME_REGISTRY.map((t) => [t.id, t])
);

export function getThemeConfig(themeId?: string): ThemeConfig {
  if (themeId && themeId in THEME_MAP) return THEME_MAP[themeId];
  return THEME_MAP['minimal-editorial'];
}
