export type PromptTraditionId =
  | 'hindu'
  | 'islamic'
  | 'christian'
  | 'sikh'
  | 'jain'
  | 'buddhist'
  | 'modern-secular';

export type AssetSlotId =
  | 'cover-backdrop'
  | 'corner-floral'
  | 'wax-seal'
  | 'latkan-ribbon'
  | 'arch-jali-frame'
  | 'paper-texture'
  | 'section-divider';

export type ArtFinishId =
  | 'watercolor'
  | 'gold-foil-emboss'
  | 'papercraft-2-5d'
  | 'studio-macro'
  | 'botanical-etching'
  | 'velvet-textile';

export type ColorPaletteId =
  | 'obsidian-gold'
  | 'porcelain-bronze'
  | 'emerald-gold'
  | 'royal-marigold'
  | 'blush-pearl'
  | 'deep-burgundy'
  | 'ivory-sage';

export type AspectRatio = '1:1' | '3:4' | '4:3' | '9:16' | '16:9';

export interface TraditionConfig {
  id: PromptTraditionId;
  label: string;
  cliTradition: string;
  motifCues: string;
  nonFigurativeLock: boolean;
}

export interface AssetSlotConfig {
  id: AssetSlotId;
  label: string;
  libraryCategory: string;
  recommendedAspect: AspectRatio;
  framingCue: string;
}

export interface ArtFinishConfig {
  id: ArtFinishId;
  label: string;
  promptCue: string;
}

export interface ColorPaletteConfig {
  id: ColorPaletteId;
  label: string;
  swatches: [string, string, string];
  promptCue: string;
}

export interface AiAppLauncher {
  id: string;
  name: string;
  baseUrl: string;
  mode: 'clipboard' | 'query-and-clipboard';
  note: string;
}

export interface AssetPromptSelection {
  tradition: PromptTraditionId;
  slot: AssetSlotId;
  finish: ArtFinishId;
  palette: ColorPaletteId;
  aspect: AspectRatio;
  customDetail?: string;
  slug?: string;
}

export const NO_TEXT_GUARDRAIL =
  'No text, no letters, no calligraphy, no words, no watermarks, no signatures.';

export const ISLAMIC_NON_FIGURATIVE_GUARDRAIL =
  'Strictly non-figurative Islamic geometric or botanical ornamentation only; no human figures, no animals, no faces, no idols.';

export const PROMPT_TRADITIONS: readonly TraditionConfig[] = [
  {
    id: 'hindu',
    label: 'Hindu',
    cliTradition: 'hindu',
    motifCues: 'marigold blooms, mango leaves, lotus petals, carved Rajasthani sandstone arches, subtle brass diya accents',
    nonFigurativeLock: false,
  },
  {
    id: 'islamic',
    label: 'Islamic',
    cliTradition: 'islamic',
    motifCues: '8-point geometric jaali lattice, delicate arabesque scrollwork, crescent geometry, warm brass fanoos lanterns',
    nonFigurativeLock: true,
  },
  {
    id: 'christian',
    label: 'Christian',
    cliTradition: 'christian',
    motifCues: 'pointed Gothic lancet arches, white garden roses, olive branches, translucent pastel stained glass',
    nonFigurativeLock: false,
  },
  {
    id: 'sikh',
    label: 'Sikh',
    cliTradition: 'sikh',
    motifCues: 'geometric Phulkari diamond embroidery, marble archway reflections, delicate gold paisley filigree',
    nonFigurativeLock: false,
  },
  {
    id: 'jain',
    label: 'Jain',
    cliTradition: 'jain',
    motifCues: 'serene carved white marble lotus medallions, warm sandalwood inlay, symmetrical temple archway geometry',
    nonFigurativeLock: false,
  },
  {
    id: 'buddhist',
    label: 'Buddhist',
    cliTradition: 'buddhist',
    motifCues: 'sacred bodhi leaves, serene floating lotus blossoms, warm sandstone minimalism, tranquil dawn glow',
    nonFigurativeLock: false,
  },
  {
    id: 'modern-secular',
    label: 'Modern / Secular',
    cliTradition: 'secular',
    motifCues: 'refined botanical foliage, sculptural arches, heirloom editorial minimalism, delicate gold-leaf flecks',
    nonFigurativeLock: false,
  },
] as const;

export const PROMPT_ASSET_SLOTS: readonly AssetSlotConfig[] = [
  {
    id: 'cover-backdrop',
    label: 'Cover Backdrop',
    libraryCategory: 'scenes',
    recommendedAspect: '9:16',
    framingCue: 'symmetrical straight-on luxury stationery backdrop with calm open center breathing room for typography',
  },
  {
    id: 'corner-floral',
    label: 'Corner Floral',
    libraryCategory: 'florals',
    recommendedAspect: '1:1',
    framingCue: 'isolated botanical corner bouquet hugging one corner on a clean solid alabaster background for clean blending',
  },
  {
    id: 'wax-seal',
    label: 'Wax Seal',
    libraryCategory: 'seals',
    recommendedAspect: '1:1',
    framingCue: 'centered 3D sculpted metallic wax seal stamp with organic melted wax rim, isolated on clean flat dark studio backdrop',
  },
  {
    id: 'latkan-ribbon',
    label: 'Latkan Ribbon',
    libraryCategory: 'seals',
    recommendedAspect: '3:4',
    framingCue: 'centered hanging beaded gold tassel and draped silk ribbon knot, isolated straight-on studio lighting',
  },
  {
    id: 'arch-jali-frame',
    label: 'Arch / Jaali Frame',
    libraryCategory: 'frames',
    recommendedAspect: '9:16',
    framingCue: 'strictly front-facing orthographic symmetrical architectural double doors or arch frame with centered seam',
  },
  {
    id: 'paper-texture',
    label: 'Paper Texture',
    libraryCategory: 'papers',
    recommendedAspect: '9:16',
    framingCue: 'seamless overhead flat-lay handmade archival cotton rag paper texture with subtle fine fibers and blind-embossed borders',
  },
  {
    id: 'section-divider',
    label: 'Section Divider',
    libraryCategory: 'tiles-borders',
    recommendedAspect: '16:9',
    framingCue: 'centered slender horizontal ornamental flourish divider on a clean solid ivory background with wide side margins',
  },
] as const;

export const PROMPT_ART_FINISHES: readonly ArtFinishConfig[] = [
  {
    id: 'watercolor',
    label: 'Watercolor',
    promptCue: 'hand-painted luxury editorial watercolor illustration with soft pigment blooms and delicate fine brush detail',
  },
  {
    id: 'gold-foil-emboss',
    label: 'Gold Foil Emboss',
    promptCue: 'blind-embossed archival cotton stationery with raised antique metallic gold-foil stamping and crisp specular highlights',
  },
  {
    id: 'papercraft-2-5d',
    label: '2.5D Papercraft',
    promptCue: 'layered cut-paper 2.5D relief sculpture with soft natural ambient shadows and tactile matte cardstock edges',
  },
  {
    id: 'studio-macro',
    label: 'Studio Macro',
    promptCue: 'ultra-crisp studio macro product photography with soft diffused lighting and realistic metallic depth',
  },
  {
    id: 'botanical-etching',
    label: 'Botanical Etching',
    promptCue: 'fine vintage intaglio engraving and delicate line-art botanical etching on heirloom printmaking stock',
  },
  {
    id: 'velvet-textile',
    label: 'Velvet Textile',
    promptCue: 'rich woven silk velvet drapery with intricate metallic zari thread embroidery and soft dramatic studio lighting',
  },
] as const;

export const PROMPT_COLOR_PALETTES: readonly ColorPaletteConfig[] = [
  {
    id: 'obsidian-gold',
    label: 'Obsidian & Gold',
    swatches: ['#0B0B0C', '#C8A24A', '#F2D88F'],
    promptCue: 'matte obsidian black (#0B0B0C), burnished antique gold (#C8A24A), and champagne highlights (#F2D88F)',
  },
  {
    id: 'porcelain-bronze',
    label: 'Porcelain & Bronze',
    swatches: ['#FFFDF8', '#855E14', '#E5D8C0'],
    promptCue: 'crisp porcelain ivory (#FFFDF8), deep antique bronze (#855E14), and warm parchment borders (#E5D8C0)',
  },
  {
    id: 'emerald-gold',
    label: 'Emerald & Gold',
    swatches: ['#0B3B2E', '#DFB962', '#FAF6F0'],
    promptCue: 'royal deep emerald (#0B3B2E), warm metallic gold (#DFB962), and soft archival ivory (#FAF6F0)',
  },
  {
    id: 'royal-marigold',
    label: 'Royal Marigold',
    swatches: ['#FFFBF0', '#E67E22', '#C88A1E'],
    promptCue: 'sunlit ivory (#FFFBF0), fresh saffron marigold (#E67E22), and turmeric antique gold (#C88A1E)',
  },
  {
    id: 'blush-pearl',
    label: 'Blush & Pearl',
    swatches: ['#FDFBF7', '#9B6B73', '#E8D5D8'],
    promptCue: 'alabaster pearl (#FDFBF7), heirloom dusty rose (#9B6B73), and muted blush petals (#E8D5D8)',
  },
  {
    id: 'deep-burgundy',
    label: 'Deep Burgundy',
    swatches: ['#3B0D18', '#D8B36A', '#FAF6F0'],
    promptCue: 'rich Nizam burgundy (#3B0D18), champagne zari gold (#D8B36A), and warm cream accents (#FAF6F0)',
  },
  {
    id: 'ivory-sage',
    label: 'Ivory & Sage',
    swatches: ['#FCF8F5', '#8BA38F', '#C8A24A'],
    promptCue: 'soft linen ivory (#FCF8F5), muted eucalyptus sage (#8BA38F), and delicate brushed gold (#C8A24A)',
  },
] as const;

export const PROMPT_ASPECT_RATIOS: readonly AspectRatio[] = [
  '1:1',
  '3:4',
  '4:3',
  '9:16',
  '16:9',
];

/**
 * Strictly allowlisted https:// AI image generator deep links.
 */
export const AI_APP_LAUNCHERS: readonly AiAppLauncher[] = [
  {
    id: 'gemini',
    name: 'Gemini',
    baseUrl: 'https://gemini.google.com/app',
    mode: 'clipboard',
    note: 'Paste prompt & generate',
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    baseUrl: 'https://chatgpt.com/?q=',
    mode: 'query-and-clipboard',
    note: 'Pre-fills prompt + copied',
  },
  {
    id: 'canva',
    name: 'Canva',
    baseUrl: 'https://www.canva.com/',
    mode: 'clipboard',
    note: 'Magic Media / layout edit',
  },
  {
    id: 'firefly',
    name: 'Adobe Firefly',
    baseUrl: 'https://firefly.adobe.com/generate/image',
    mode: 'clipboard',
    note: 'High-control vector & print',
  },
  {
    id: 'ideogram',
    name: 'Ideogram',
    baseUrl: 'https://ideogram.ai/',
    mode: 'clipboard',
    note: 'Ornamental editorial art',
  },
] as const;

export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export function buildLauncherUrl(launcher: AiAppLauncher, prompt: string): string {
  const url =
    launcher.mode === 'query-and-clipboard'
      ? `${launcher.baseUrl}${encodeURIComponent(prompt)}`
      : launcher.baseUrl;
  const parsed = new URL(url);
  if (parsed.protocol !== 'https:') {
    throw new Error(`Blocked non-HTTPS launcher URL: ${launcher.id}`);
  }
  return parsed.toString();
}

export interface CompiledPromptResult {
  prompt: string;
  guardrails: string[];
  suggestedCategory: string;
  suggestedSlug: string;
  cliTradition: string;
}

export function compileGuardedAssetPrompt(
  selection: AssetPromptSelection
): CompiledPromptResult {
  const tradition =
    PROMPT_TRADITIONS.find((t) => t.id === selection.tradition) ?? PROMPT_TRADITIONS[0];
  const slot =
    PROMPT_ASSET_SLOTS.find((s) => s.id === selection.slot) ?? PROMPT_ASSET_SLOTS[0];
  const finish =
    PROMPT_ART_FINISHES.find((f) => f.id === selection.finish) ?? PROMPT_ART_FINISHES[0];
  const palette =
    PROMPT_COLOR_PALETTES.find((p) => p.id === selection.palette) ?? PROMPT_COLOR_PALETTES[0];

  const segments: string[] = [
    `${slot.framingCue}.`,
    `Style: ${finish.promptCue}.`,
    `Cultural motifs (${tradition.label}): ${tradition.motifCues}.`,
    `Palette: ${palette.promptCue}.`,
  ];

  const detail = selection.customDetail?.trim();
  if (detail) {
    segments.push(`Specific detail: ${detail}.`);
  }

  segments.push(`Aspect ratio ${selection.aspect}.`);

  const guardrails = ['Zero AI Text'];
  segments.push(NO_TEXT_GUARDRAIL);

  if (tradition.nonFigurativeLock) {
    guardrails.push('Non-Figurative Lock');
    segments.push(ISLAMIC_NON_FIGURATIVE_GUARDRAIL);
  }

  const rawSlug =
    selection.slug && selection.slug.trim()
      ? sanitizeSlug(selection.slug)
      : sanitizeSlug(`${tradition.id}-${slot.id}-${palette.id}`);

  return {
    prompt: segments.join(' '),
    guardrails,
    suggestedCategory: slot.libraryCategory,
    suggestedSlug: rawSlug || 'custom-asset',
    cliTradition: tradition.cliTradition,
  };
}

export function buildCliCommand(
  selection: AssetPromptSelection,
  compiled: CompiledPromptResult
): string {
  const escapedPrompt = compiled.prompt
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\$/g, '\\$');

  return `npm run asset:gen -- --category ${compiled.suggestedCategory} --name ${compiled.suggestedSlug} --tradition ${compiled.cliTradition} --aspect ${selection.aspect} --prompt "${escapedPrompt}"`;
}
