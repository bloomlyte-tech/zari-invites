/**
 * CR-42B: Hidden rich search keywords for all 44 templates.
 * Public aesthetic filter pills stay religion-free; the /themes search bar
 * matches title, subtitle, aesthetic tags, and these accurate cultural/style/
 * city/ritual/mini-game keywords.
 */
export const TEMPLATE_SEARCH_TAGS: Record<string, string[]> = {
  // ── HINDU ───────────────────────────────────────────────────────────────────
  'marigold-courtyard': [
    'hindu', 'shaadi', 'wedding', 'haldi', 'mehendi', 'sangeet', 'marigold', 'genda',
    'courtyard', 'yellow', 'toran', 'tassel', 'pull', 'festive', 'jaipur', 'udaipur', 'scratch',
  ],
  'rajputana-jharokha': [
    'hindu', 'shaadi', 'wedding', 'pheras', 'royal', 'rajasthani', 'udaipur', 'jaipur',
    'jodhpur', 'palace', 'jharokha', 'arch', 'doors', 'bifold', 'carved', 'red', 'gold', 'scratch',
  ],
  'kanjeevaram-temple-silk': [
    'hindu', 'wedding', 'muhurtham', 'south indian', 'tamil', 'telugu', 'kannada',
    'chennai', 'kanchipuram', 'kanjeevaram', 'silk', 'temple', 'scroll', 'maroon', 'gold', 'zari',
  ],
  'banarasi-brocade-lotus': [
    'hindu', 'shaadi', 'wedding', 'varanasi', 'banarasi', 'brocade', 'silk', 'lotus',
    'bloom', 'pheras', 'crimson', 'gold', 'royal', 'vivah',
  ],
  'sandalwood-minimal-vows': [
    'hindu', 'wedding', 'intimate', 'minimal', 'sandalwood', 'mysuru', 'ivory', 'ribbon',
    'latkan', 'untie', 'vows', 'pheras', 'modern', 'bengaluru',
  ],
  'deepam-courtyard': [
    'hindu', 'wedding', 'muhurtham', 'south indian', 'deepam', 'diya', 'lamp', 'flame',
    'lantern', 'ignite', 'mini game', 'game', 'festive', 'royal', 'courtyard', 'chennai', 'madurai',
  ],

  // ── ISLAMIC ─────────────────────────────────────────────────────────────────
  'pearl-crescent-envelope': [
    'muslim', 'islamic', 'nikah', 'walima', 'urdu', 'shaadi', 'wedding', 'pearl',
    'crescent', 'envelope', 'wax seal', 'minimal', 'ivory', 'modern', 'dubai',
  ],
  'mughal-jaali': [
    'muslim', 'islamic', 'nikah', 'walima', 'urdu', 'shaadi', 'wedding', 'mughal',
    'jaali', 'lattice', 'emerald', 'green', 'gold', 'lantern', 'shadow', 'lucknow', 'delhi', 'hyderabad',
  ],
  'royal-dakhni-velvet': [
    'muslim', 'islamic', 'nikah', 'walima', 'urdu', 'shaadi', 'wedding', 'hyderabad',
    'deccan', 'dakhni', 'velvet', 'burgundy', 'maroon', 'royal', 'eclipse', 'crescent', 'wax seal',
  ],
  'andalusian-courtyard-tile': [
    'muslim', 'islamic', 'nikah', 'walima', 'urdu', 'wedding', 'andalusian', 'moorish',
    'tile', 'arch', 'doors', 'bifold', 'courtyard', 'emerald', 'teal', 'morocco',
  ],
  'botanical-minimal-nikah': [
    'muslim', 'islamic', 'nikah', 'walima', 'urdu', 'wedding', 'minimal', 'botanical',
    'floral', 'sage', 'veil', 'lift', 'ivory', 'modern', 'scratch',
  ],
  'noor-e-deccan-pavilion': [
    'muslim', 'islamic', 'nikah', 'walima', 'urdu', 'shaadi', 'wedding', 'hyderabad',
    'deccan', 'noor', 'pavilion', 'dusk', 'arch', 'ogee', 'folio', 'royal', 'lantern', 'tassel',
  ],
  'gulbahar-velvet-seal': [
    'muslim', 'islamic', 'nikah', 'walima', 'urdu', 'shaadi', 'wedding', 'awadhi',
    'lucknow', 'hyderabad', 'deccan', 'velvet', 'burgundy', 'oxblood', 'wax seal', 'glow', 'envelope', 'royal',
  ],
  'mehrab-e-noor': [
    'muslim', 'islamic', 'nikah', 'walima', 'urdu', 'shaadi', 'wedding', 'mehrab',
    'jaali', 'arch', 'lock', 'puzzle', 'mini game', 'game', 'royal', 'lantern', 'shadow', 'heritage',
  ],

  // ── CHRISTIAN ───────────────────────────────────────────────────────────────
  'goan-heritage-villa': [
    'christian', 'church', 'wedding', 'goa', 'goan', 'coastal', 'villa', 'heritage',
    'wax seal', 'envelope', 'tropical', 'bougainvillea', 'vintage', 'reception',
  ],
  'cathedral-stained-glass': [
    'christian', 'church', 'cathedral', 'gospel', 'holy matrimony', 'wedding', 'arch',
    'stained glass', 'doors', 'bifold', 'royal', 'classic', 'kerala', 'mumbai', 'london',
  ],
  'ivory-lace-pearl': [
    'christian', 'church', 'wedding', 'bridal', 'ivory', 'lace', 'pearl', 'veil', 'lift',
    'heirloom', 'minimal', 'elegant', 'reception', 'scratch',
  ],
  'candlelight-linen-editorial': [
    'christian', 'church', 'wedding', 'gospel', 'evening', 'vows', 'candlelight', 'linen',
    'editorial', 'diya', 'flame', 'warm', 'minimal', 'modern',
  ],
  'coastal-pearl-vows': [
    'christian', 'church', 'wedding', 'seaside', 'coastal', 'beach', 'goa', 'kerala',
    'pearl', 'palm', 'fan', 'vows', 'modern', 'minimal',
  ],
  'atelier-vows': [
    'christian', 'church', 'wedding', 'vows', 'floral', 'botanical', 'atelier', 'petals',
    'catch', 'mini game', 'game', 'wax seal', 'envelope', 'garden',
  ],

  // ── SIKH ────────────────────────────────────────────────────────────────────
  'kesari-floral-envelope': [
    'sikh', 'anand karaj', 'roka', 'punjabi', 'wedding', 'shaadi', 'kesari', 'saffron',
    'floral', 'envelope', 'wax seal', 'amritsar', 'chandigarh',
  ],
  'golden-phulkari': [
    'sikh', 'anand karaj', 'punjabi', 'shaadi', 'wedding', 'phulkari', 'silk', 'curtains',
    'velvet', 'royal', 'gold', 'amritsar', 'patiala', 'festive', 'scratch',
  ],
  'darbar-marble-arch': [
    'sikh', 'anand karaj', 'punjabi', 'wedding', 'shaadi', 'marble', 'arch', 'sarovar',
    'ripple', 'dawn', 'amritsar', 'royal', 'gold', 'ivory', 'water',
  ],
  'patiala-saffron-paisley': [
    'sikh', 'anand karaj', 'punjabi', 'wedding', 'shaadi', 'patiala', 'saffron', 'paisley',
    'silk', 'ribbon', 'latkan', 'tassel', 'untie', 'festive',
  ],
  'modern-kora-silk': [
    'sikh', 'anand karaj', 'punjabi', 'wedding', 'intimate', 'modern', 'kora', 'silk',
    'minimal', 'ivory', 'palm', 'fan', 'chandigarh',
  ],

  // ── JAIN & BUDDHIST ─────────────────────────────────────────────────────────
  'serene-stupa-envelope': [
    'buddhist', 'jain', 'wedding', 'peace', 'blessing', 'stupa', 'serene', 'minimal',
    'palm', 'fan', 'envelope', 'ivory', 'gold', 'zen',
  ],
  'sandalwood-sanctuary': [
    'jain', 'hastmilap', 'wedding', 'sandalwood', 'sanctuary', 'arch', 'doors', 'bifold',
    'ivory', 'minimal', 'heritage', 'ahmedabad', 'rajasthan',
  ],
  'dilwara-lotus': [
    'jain', 'buddhist', 'hastmilap', 'wedding', 'dilwara', 'marble', 'lotus', 'kolam',
    'mandala', 'trace', 'mount abu', 'udaipur', 'ivory', 'heritage',
  ],
  'shwetambar-ivory-filigree': [
    'jain', 'shwetambar', 'hastmilap', 'wedding', 'ivory', 'filigree', 'minimal', 'pure',
    'wax seal', 'envelope', 'ahmedabad', 'mumbai',
  ],
  'zen-paper-gold': [
    'buddhist', 'zen', 'wedding', 'minimal', 'paper', 'gold', 'sarovar', 'ripple',
    'serene', 'japanese', 'kyoto', 'calm',
  ],

  // ── MODERN / SECULAR ────────────────────────────────────────────────────────
  'minimal-editorial': [
    'modern', 'secular', 'wedding', 'minimal', 'editorial', 'global', 'pan-indian',
    'ivory', 'wax seal', 'envelope', 'clean', 'engagement', 'reception', 'birthday',
  ],
  'botanical-garden-bloom': [
    'modern', 'secular', 'wedding', 'garden', 'botanical', 'floral', 'bloom', 'lotus',
    'sage', 'green', 'outdoor', 'reception', 'engagement', 'brunch',
  ],
  'midnight-starlight': [
    'modern', 'secular', 'wedding', 'midnight', 'starlight', 'black tie', 'gala', 'cocktail',
    'reception', 'eclipse', 'night', 'navy', 'gold', 'dark',
  ],
  'obsidian-gold-soiree': [
    'modern', 'secular', 'wedding', 'obsidian', 'black', 'gold', 'soiree', 'cocktail',
    'reception', 'gala', 'velvet', 'curtains', 'dark', 'luxury',
  ],
  'art-deco-gatsby-brass': [
    'modern', 'secular', 'wedding', 'art deco', 'gatsby', 'brass', 'gold', 'roaring twenties',
    'cocktail', 'doors', 'bifold', 'geometric', 'vintage', 'mumbai', 'scratch',
  ],
  'amalfi-botanical-watercolor': [
    'modern', 'secular', 'wedding', 'amalfi', 'italy', 'mediterranean', 'coastal', 'villa',
    'watercolor', 'botanical', 'floral', 'veil', 'lift', 'destination', 'outdoor',
  ],
  'kyoto-washi-ink': [
    'modern', 'secular', 'wedding', 'kyoto', 'japan', 'washi', 'ink', 'kintsugi', 'minimal',
    'kolam', 'trace', 'artistic', 'gold', 'calm',
  ],
  'desert-terracotta-arch': [
    'modern', 'secular', 'wedding', 'desert', 'terracotta', 'arch', 'destination', 'boho',
    'jaisalmer', 'dubai', 'toran', 'tassel', 'pull', 'rust', 'sunset',
  ],
  'parisian-monogram-letterpress': [
    'modern', 'secular', 'wedding', 'parisian', 'paris', 'monogram', 'letterpress', 'atelier',
    'minimal', 'ivory', 'palm', 'fan', 'couture', 'reception', 'classic',
  ],
  'champagne-silk-ribbon': [
    'modern', 'secular', 'wedding', 'champagne', 'silk', 'ribbon', 'latkan', 'tassel',
    'untie', 'ivory', 'gold', 'engagement', 'anniversary', 'minimal',
  ],
  'velvet-noir-soiree': [
    'modern', 'secular', 'wedding', 'velvet', 'noir', 'black', 'burgundy', 'gold', 'midnight',
    'couture', 'gala', 'cocktail', 'blow', 'reveal', 'royal', 'luxury',
  ],
  'gilded-cipher': [
    'modern', 'secular', 'wedding', 'gilded', 'cipher', 'silk', 'velvet', 'curtains',
    'puzzle', 'crest', 'mini game', 'game', 'royal', 'gold', 'soiree',
  ],
  'brass-heirloom': [
    'modern', 'secular', 'wedding', 'brass', 'heirloom', 'minimal', 'editorial', 'polish',
    'rub', 'scratch', 'mini game', 'game', 'wax seal', 'envelope', 'classic',
  ],
  'our-story-spark': [
    'modern', 'secular', 'wedding', 'story', 'trivia', 'quiz', 'mini game', 'game',
    'minimal', 'modern', 'wax seal', 'envelope', 'engagement', 'free', 'fun',
  ],

  // ── CONCIERGE STUDIO EDITIONS (CR-44a) ──────────────────────────────────────
  'courtyard-lantern-atelier': [
    'islamic', 'muslim', 'nikah', 'walima', 'mashrabiya', 'mughal courtyard',
    'lantern atelier', 'emerald', 'concierge',
  ],
  'grand-premiere-gala': [
    'movie', 'cinema inspired', 'film', 'gala', 'grand premiere', 'retro',
    'secular only', 'no religious content', 'concierge',
  ],
  'story-reel-premiere': [
    'story', 'reel', 'chapters', 'cinema inspired', 'modern', 'gala',
    'secular only', 'no religious content', 'concierge',
  ],
  'monograph-spread-folio': [
    'book', 'flipbook', 'monograph', 'editorial', 'magazine', 'christian',
    'catholic', 'minimal', 'secular only', 'concierge',
  ],
  'destination-passport-pass': [
    'destination', 'passport', 'boarding pass', 'travel', 'modern',
    'secular only', 'concierge',
  ],
  'vinyl-voice-postcard': [
    'audio', 'voice note', 'vinyl', 'music', 'postcard', 'vintage',
    'modern', 'secular only', 'concierge',
  ],
};

export function getTemplateSearchTags(themeId: string): string[] {
  return TEMPLATE_SEARCH_TAGS[themeId] ?? [];
}
