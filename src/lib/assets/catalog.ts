export type AssetCategory =
  | 'papers'
  | 'seals'
  | 'florals'
  | 'frames'
  | 'scenes'
  | 'tiles-borders';

export type TraditionSafety =
  | 'all'
  | 'hindu'
  | 'islamic'
  | 'christian'
  | 'sikh'
  | 'jain-buddhist';

export interface LibraryAsset {
  id: string;
  category: AssetCategory;
  path: string;
  width: number;
  height: number;
  format: 'webp' | 'png' | 'svg';
  sizeKb: number;
  traditionSafe: TraditionSafety;
  description: string;
  reusableAcross: string[];
}

/**
 * Zari Composable Visual Asset Catalog.
 *
 * RULE: Always inspect this catalog and reuse existing verified library assets
 * BEFORE invoking image generation for any new template.
 */
export const ASSET_CATALOG: readonly LibraryAsset[] = [
  // ── Papers & Textures ──────────────────────────────────────────────────────
  {
    id: 'paper-cotton-archival',
    category: 'papers',
    path: '/assets/library/papers/cotton-paper.webp',
    width: 900,
    height: 1600,
    format: 'webp',
    sizeKb: 70,
    traditionSafe: 'all',
    description: 'Fine warm archival handmade cotton rag paper with subtle embossed botanical relief.',
    reusableAcross: ['all-themes', 'envelopes', 'scrolls', 'stationery'],
  },

  // ── Seals & Fasteners ──────────────────────────────────────────────────────
  {
    id: 'seal-wax-gold-botanical',
    category: 'seals',
    path: '/assets/library/seals/wax-seal.png',
    width: 320,
    height: 320,
    format: 'png',
    sizeKb: 34,
    traditionSafe: 'all',
    description: '3D sculpted antique gold metallic wax seal stamp with organic rim and botanical ring (transparent PNG).',
    reusableAcross: ['wax-envelope', 'latkan-ribbon-untie', 'bifold-doors', 'velvet-curtains'],
  },

  // ── Florals & Liners (Indexed from existing /themes/ plates) ───────────────
  {
    id: 'floral-marigold-courtyard',
    category: 'florals',
    path: '/themes/marigold-courtyard/liner.webp',
    width: 756,
    height: 1344,
    format: 'webp',
    sizeKb: 102,
    traditionSafe: 'hindu',
    description: 'Watercolor yellow/orange marigold blooms, mango leaves, and ivory courtyard frame.',
    reusableAcross: ['marigold-courtyard', 'haldi-mehendi', 'pind-sarson-courtyard'],
  },
  {
    id: 'floral-botanical-alabaster',
    category: 'florals',
    path: '/themes/minimal-editorial/liner.webp',
    width: 900,
    height: 1600,
    format: 'webp',
    sizeKb: 35,
    traditionSafe: 'all',
    description: 'Delicate white botanical leaves, pearl sheen, and subtle gold-leaf flecks on alabaster silk.',
    reusableAcross: ['minimal-editorial', 'botanical-garden-bloom', 'ivory-lace-pearl', 'chateau-toile'],
  },

  // ── Architectural Frames & Curtains (Indexed from existing /themes/ plates) ─
  {
    id: 'frame-rajputana-doors',
    category: 'frames',
    path: '/themes/rajputana-jharokha/doors.webp',
    width: 900,
    height: 1600,
    format: 'webp',
    sizeKb: 165,
    traditionSafe: 'hindu',
    description: 'Symmetrical Rajasthani carved sandstone & antique gold palace double doors with marigold toran.',
    reusableAcross: ['rajputana-jharokha'],
  },
  {
    id: 'frame-mughal-jaali-doors',
    category: 'frames',
    path: '/themes/mughal-jaali/doors.webp',
    width: 900,
    height: 1600,
    format: 'webp',
    sizeKb: 161,
    traditionSafe: 'islamic',
    description: 'Symmetrical emerald & burnished gold geometric jaali shutters with amber backlight and fanoos lanterns.',
    reusableAcross: ['mughal-jaali', 'attar-mist-courtyard'],
  },
  {
    id: 'frame-cathedral-doors',
    category: 'frames',
    path: '/themes/cathedral-stained-glass/doors.webp',
    width: 900,
    height: 1600,
    format: 'webp',
    sizeKb: 137,
    traditionSafe: 'christian',
    description: 'Symmetrical ivory carved cathedral estate doors framed by white roses, olive branches, and stained glass.',
    reusableAcross: ['cathedral-stained-glass', 'candlelit-choir'],
  },
  {
    id: 'frame-phulkari-curtains',
    category: 'frames',
    path: '/themes/golden-phulkari/curtains.webp',
    width: 900,
    height: 1600,
    format: 'webp',
    sizeKb: 162,
    traditionSafe: 'sikh',
    description: 'Symmetrical deep-navy & saffron velvet curtains with golden Phulkari vertical borders and silk tassels.',
    reusableAcross: ['golden-phulkari', 'pind-sarson-courtyard'],
  },

  // ── Scenes & Backdrops (Indexed from existing /themes/ plates) ─────────────
  {
    id: 'scene-dilwara-marble-arch',
    category: 'scenes',
    path: '/themes/dilwara-lotus/backdrop.webp',
    width: 900,
    height: 1600,
    format: 'webp',
    sizeKb: 126,
    traditionSafe: 'jain-buddhist',
    description: 'Hand-painted marble sanctuary arch with sculpted ivory & sandalwood lotus medallions.',
    reusableAcross: ['dilwara-lotus', 'marble-quietude', 'darbar-marble-arch'],
  },
] as const;

export const ASSET_BY_ID: Record<string, LibraryAsset> = Object.fromEntries(
  ASSET_CATALOG.map((asset) => [asset.id, asset])
);

export function getAssetsByCategory(category: AssetCategory): LibraryAsset[] {
  return ASSET_CATALOG.filter((asset) => asset.category === category);
}

export function getAssetsForTradition(tradition: TraditionSafety): LibraryAsset[] {
  return ASSET_CATALOG.filter(
    (asset) => asset.traditionSafe === 'all' || asset.traditionSafe === tradition
  );
}
