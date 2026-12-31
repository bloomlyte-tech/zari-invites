export type AssetCategory =
  | 'papers'
  | 'seals'
  | 'ribbons'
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
  {
    id: 'papers-deckle-edge-cotton',
    category: 'papers',
    path: '/assets/library/papers/deckle-edge-cotton.webp',
    width: 768,
    height: 1344,
    format: 'webp',
    sizeKb: 44,
    traditionSafe: 'all',
    description: 'Handmade deckle-edge ivory cotton rag paper texture with organic fibers and gentle lighting.',
    reusableAcross: ['minimal-editorial', 'editorial-gazette', 'order-of-service'],
  },
  {
    id: 'papers-obsidian-embossed-linen',
    category: 'papers',
    path: '/assets/library/papers/obsidian-embossed-linen.webp',
    width: 768,
    height: 1344,
    format: 'webp',
    sizeKb: 115,
    traditionSafe: 'all',
    description: 'Deep matte obsidian black embossed linen texture with fine antique gold micro-specks.',
    reusableAcross: ['midnight-starlight', 'obsidian-stationery', 'gold-vinyl-sangeet'],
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
  {
    id: 'seals-antique-bronze-wax-seal',
    category: 'seals',
    path: '/assets/library/seals/antique-bronze-wax-seal.webp',
    width: 640,
    height: 640,
    format: 'webp',
    sizeKb: 11,
    traditionSafe: 'all',
    description: '3D sculpted antique bronze metallic wax seal stamp with minimal botanical ring.',
    reusableAcross: ['minimal-editorial', 'chateau-toile', 'wedding-gazette'],
  },
  {
    id: 'seals-saffron-gold-paisley-seal',
    category: 'seals',
    path: '/assets/library/seals/saffron-gold-paisley-seal.webp',
    width: 640,
    height: 640,
    format: 'webp',
    sizeKb: 19,
    traditionSafe: 'sikh',
    description: '3D sculpted royal saffron-gold metallic wax seal stamp with embossed paisley filigree rim.',
    reusableAcross: ['kesari-floral-envelope', 'golden-phulkari', 'anand-heritage-scroll'],
  },

  // ── Ribbons & Tassels ──────────────────────────────────────────────────────
  {
    id: 'ribbons-silk-latkan-gold',
    category: 'ribbons',
    path: '/assets/library/ribbons/silk-latkan-gold.webp',
    width: 1024,
    height: 1024,
    format: 'webp',
    sizeKb: 74,
    traditionSafe: 'all',
    description: 'Ornate gold beaded silk latkan tassel and draped ribbon tie for tactile opening rituals.',
    reusableAcross: ['mussoorie-latkan-storybook', 'latkan-ribbon-untie', 'royal-scroll'],
  },
  {
    id: 'ribbons-ivory-silk-bow',
    category: 'ribbons',
    path: '/assets/library/ribbons/ivory-silk-bow.webp',
    width: 800,
    height: 1096,
    format: 'webp',
    sizeKb: 18,
    traditionSafe: 'all',
    description: 'Heirloom ivory satin silk ribbon bow with flowing draped tails and subtle champagne sheen.',
    reusableAcross: ['ivory-lace-pearl', 'chateau-toile', 'heirloom-pressed-flower'],
  },

  // ── Florals & Liners ───────────────────────────────────────────────────────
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
  {
    id: 'florals-marigold-toran-corner',
    category: 'florals',
    path: '/assets/library/florals/marigold-toran-corner.webp',
    width: 800,
    height: 800,
    format: 'webp',
    sizeKb: 25,
    traditionSafe: 'hindu',
    description: 'Watercolor corner floral arrangement of yellow-orange marigold blooms and mango leaves on ivory.',
    reusableAcross: ['marigold-courtyard', 'rajputana-jharokha', 'haldi-mehendi'],
  },
  {
    id: 'florals-ivory-rose-olive-corner',
    category: 'florals',
    path: '/assets/library/florals/ivory-rose-olive-corner.webp',
    width: 800,
    height: 800,
    format: 'webp',
    sizeKb: 19,
    traditionSafe: 'christian',
    description: 'Watercolor corner botanical bouquet of ivory garden roses and sage olive branches.',
    reusableAcross: ['cathedral-stained-glass', 'ivory-lace-pearl', 'candlelit-choir'],
  },
  {
    id: 'florals-ivory-gold-lotus-corner',
    category: 'florals',
    path: '/assets/library/florals/ivory-gold-lotus-corner.webp',
    width: 800,
    height: 800,
    format: 'webp',
    sizeKb: 15,
    traditionSafe: 'jain-buddhist',
    description: 'Watercolor corner bouquet of serene ivory and champagne-gold lotus blossoms on alabaster marble.',
    reusableAcross: ['dilwara-lotus', 'sandalwood-sanctuary', 'marble-quietude'],
  },
  {
    id: 'florals-ivory-lace-pearl-backdrop',
    category: 'florals',
    path: '/assets/library/florals/ivory-lace-pearl-backdrop.webp',
    width: 768,
    height: 1344,
    format: 'webp',
    sizeKb: 60,
    traditionSafe: 'christian',
    description: 'Airy symmetrical ivory silk and Chantilly lace frame with dusty-rose garden roses, eucalyptus, and pearl accents.',
    reusableAcross: ['ivory-lace-pearl', 'candlelight-linen-editorial', 'coastal-pearl-vows'],
  },

  // ── Architectural Frames & Curtains ────────────────────────────────────────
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
  {
    id: 'frames-sandstone-jharokha-arch',
    category: 'frames',
    path: '/assets/library/frames/sandstone-jharokha-arch.webp',
    width: 768,
    height: 1344,
    format: 'webp',
    sizeKb: 61,
    traditionSafe: 'hindu',
    description: 'Symmetrical carved Rajasthani sandstone and antique gold scalloped jharokha arch frame.',
    reusableAcross: ['rajputana-jharokha', 'kanjeevaram-temple-silk'],
  },
  {
    id: 'frames-brass-jaali-arch',
    category: 'frames',
    path: '/assets/library/frames/brass-jaali-arch.webp',
    width: 768,
    height: 1344,
    format: 'webp',
    sizeKb: 126,
    traditionSafe: 'islamic',
    description: 'Symmetrical burnished brass 8-point geometric jaali arch frame with amber glow and emerald center.',
    reusableAcross: ['mughal-jaali', 'attar-mist-courtyard', 'al-andalus-majlis'],
  },
  {
    id: 'frames-gothic-stained-glass-rose',
    category: 'frames',
    path: '/assets/library/frames/gothic-stained-glass-rose.webp',
    width: 768,
    height: 1344,
    format: 'webp',
    sizeKb: 102,
    traditionSafe: 'christian',
    description: 'Symmetrical Gothic lancet arch frame with translucent pastel rose, sage, and gold stained glass.',
    reusableAcross: ['cathedral-stained-glass', 'candlelit-choir'],
  },
  {
    id: 'frames-kanjeevaram-temple-silk-curtains',
    category: 'frames',
    path: '/assets/library/frames/kanjeevaram-temple-silk-curtains.webp',
    width: 768,
    height: 1344,
    format: 'webp',
    sizeKb: 101,
    traditionSafe: 'hindu',
    description: 'Symmetrical temple-maroon Kanjeevaram silk curtains with antique gold zari borders, jasmine garlands, and brass lamp glow.',
    reusableAcross: ['kanjeevaram-temple-silk', 'banarasi-brocade-lotus'],
  },
  {
    id: 'frames-royal-dakhni-velvet-curtains',
    category: 'frames',
    path: '/assets/library/frames/royal-dakhni-velvet-curtains.webp',
    width: 768,
    height: 1344,
    format: 'webp',
    sizeKb: 139,
    traditionSafe: 'islamic',
    description: 'Symmetrical Nizam burgundy velvet drapes with 8-point geometric gold arabesque embroidery and tassel tie-backs (non-figurative).',
    reusableAcross: ['royal-dakhni-velvet', 'gulbahar-velvet-seal'],
  },
  {
    id: 'frames-obsidian-gold-soiree-curtains',
    category: 'frames',
    path: '/assets/library/frames/obsidian-gold-soiree-curtains.webp',
    width: 768,
    height: 1344,
    format: 'webp',
    sizeKb: 18,
    traditionSafe: 'all',
    description: 'Symmetrical matte obsidian black heavy silk curtains parted slightly revealing antique-gold champagne light glow.',
    reusableAcross: ['obsidian-gold-soiree', 'midnight-starlight'],
  },

  // ── Scenes & Backdrops ─────────────────────────────────────────────────────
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
  {
    id: 'scenes-marble-lotus-petal-arch',
    category: 'scenes',
    path: '/assets/library/scenes/marble-lotus-petal-arch.webp',
    width: 768,
    height: 1344,
    format: 'webp',
    sizeKb: 62,
    traditionSafe: 'jain-buddhist',
    description: 'Carved white marble sanctuary arch with sculpted ivory and sandalwood lotus petals in dawn light.',
    reusableAcross: ['sandalwood-sanctuary', 'dilwara-lotus', 'marble-quietude'],
  },
  {
    id: 'scenes-noor-e-deccan-pavilion-arch',
    category: 'scenes',
    path: '/assets/library/scenes/noor-e-deccan-pavilion-arch.webp',
    width: 768,
    height: 1344,
    format: 'webp',
    sizeKb: 97,
    traditionSafe: 'islamic',
    description: 'Symmetrical Deccan midnight teal pavilion with scalloped ogee arch, brass fanoos lanterns, and dusk water reflection (non-figurative).',
    reusableAcross: ['noor-e-deccan-pavilion', 'mughal-jaali'],
  },
  {
    id: 'scenes-velvet-noir-soiree-stage',
    category: 'scenes',
    path: '/assets/library/scenes/velvet-noir-soiree-stage.webp',
    width: 768,
    height: 1344,
    format: 'webp',
    sizeKb: 127,
    traditionSafe: 'all',
    description: 'Symmetrical Art Deco deep plum-obsidian proscenium arch with champagne-gold trim, garnet velvet drapes, and spotlight rays.',
    reusableAcross: ['velvet-noir-soiree', 'art-deco-gatsby-brass'],
  },

  // ── Tiles & Borders ────────────────────────────────────────────────────────
  {
    id: 'tiles-borders-emerald-gold-arabesque-corner',
    category: 'tiles-borders',
    path: '/assets/library/tiles-borders/emerald-gold-arabesque-corner.webp',
    width: 800,
    height: 800,
    format: 'webp',
    sizeKb: 63,
    traditionSafe: 'islamic',
    description: 'Deep emerald and antique gold Islamic geometric arabesque tile corner border on archival ivory.',
    reusableAcross: ['mughal-jaali', 'pearl-crescent-envelope', 'royal-dakhni-velvet'],
  },
  {
    id: 'tiles-borders-phulkari-silk-border',
    category: 'tiles-borders',
    path: '/assets/library/tiles-borders/phulkari-silk-border.webp',
    width: 1200,
    height: 686,
    format: 'webp',
    sizeKb: 138,
    traditionSafe: 'sikh',
    description: 'Horizontal Phulkari silk embroidery diamond geometric border in saffron gold, navy, and zari.',
    reusableAcross: ['golden-phulkari', 'pind-sarson-courtyard', 'kesari-floral-envelope'],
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
