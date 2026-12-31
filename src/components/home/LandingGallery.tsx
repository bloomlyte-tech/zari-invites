'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { Crown, Sparkles } from 'lucide-react';
import { THEME_REGISTRY, type TemplateTier, type ThemeConfig } from '@/lib/themes/registry';
import { ASSET_BY_ID } from '@/lib/assets/catalog';
import { DEFAULT_PORTAL_UI_CONFIG, type PortalUiConfig } from '@/lib/config/uiConfig';
import { ShimmerButton } from '@/components/ui/ShimmerButton';
import { SHOWCASE_DEMO_BY_THEME_ID } from '@/lib/demos/showcase-demos';

type AestheticFilterId =
  | 'all'
  | 'heritage-arch'
  | 'botanical-floral'
  | 'silk-velvet'
  | 'minimal-modern'
  | 'coastal-garden'
  | 'festive-royal';

const AESTHETIC_TABS: Array<{ id: AestheticFilterId; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'heritage-arch', label: 'Heritage & Arch' },
  { id: 'botanical-floral', label: 'Botanical & Floral' },
  { id: 'silk-velvet', label: 'Silk & Velvet' },
  { id: 'minimal-modern', label: 'Minimal & Modern' },
  { id: 'coastal-garden', label: 'Coastal & Garden' },
  { id: 'festive-royal', label: 'Festive & Royal' },
];

const INITIAL_VISIBLE = 10;

function getAestheticTags(theme: ThemeConfig): AestheticFilterId[] {
  const tags = new Set<AestheticFilterId>();
  const hay = `${theme.id} ${theme.name} ${theme.subtitle} ${theme.motifLabel}`.toLowerCase();

  if (/arch|jharokha|jaali|cathedral|temple|sanctuary|stupa|courtyard/.test(hay)) {
    tags.add('heritage-arch');
  }
  if (/floral|flower|marigold|lotus|botanical|rose|olive|blossom|bougainvillea/.test(hay)) {
    tags.add('botanical-floral');
  }
  if (/silk|velvet|phulkari|brocade|kanjeevaram|kora|ribbon|latkan/.test(hay)) {
    tags.add('silk-velvet');
  }
  if (/minimal|editorial|linen|washi|letterpress|pearl|obsidian|starlight|deco/.test(hay)) {
    tags.add('minimal-modern');
  }
  if (/coastal|goan|amalfi|garden|villa|terracotta|desert/.test(hay)) {
    tags.add('coastal-garden');
  }
  if (
    theme.requiredTier === 'royal' ||
    /royal|festive|soiree|gala|gold|saffron|marigold|champagne/.test(hay)
  ) {
    tags.add('festive-royal');
  }
  if (tags.size === 0) tags.add('minimal-modern');
  return Array.from(tags);
}

function TierBadge({ tier }: { tier: TemplateTier }) {
  if (tier === 'royal') {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#C8A24A] px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.12em] text-[#0B0B0C] shadow">
        <Crown className="h-2.5 w-2.5" aria-hidden="true" />
        Royal
      </span>
    );
  }
  if (tier === 'classic') {
    return (
      <span className="inline-flex items-center rounded-full border border-[#F2D88F]/70 bg-[#0B0B0C]/80 px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.12em] text-[#F2D88F] backdrop-blur-sm">
        Classic
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-white/40 bg-black/60 px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.12em] text-[#FAF6F0] backdrop-blur-sm">
      Free
    </span>
  );
}

function getHeroPlate(theme: ThemeConfig): string | undefined {
  return (
    theme.artAssets.doorsImage ??
    theme.artAssets.curtainsImage ??
    theme.artAssets.backdropImage
  );
}

function getCardCornerAsset(theme: ThemeConfig): string | undefined {
  const layer = theme.experience.layers?.[0];
  if (layer && ASSET_BY_ID[layer.assetId]) {
    return ASSET_BY_ID[layer.assetId].path;
  }
  if (theme.tradition === 'islamic') return '/assets/library/tiles-borders/emerald-gold-arabesque-corner.webp';
  if (theme.tradition === 'sikh') return '/assets/library/tiles-borders/phulkari-silk-border.webp';
  if (theme.tradition === 'hindu') return '/assets/library/florals/marigold-toran-corner.webp';
  if (theme.tradition === 'christian') return '/assets/library/florals/ivory-rose-olive-corner.webp';
  if (theme.tradition === 'jain' || theme.tradition === 'buddhist') {
    return '/assets/library/florals/ivory-gold-lotus-corner.webp';
  }
  return '/assets/library/papers/deckle-edge-cotton.webp';
}

function getMonogram(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

interface LandingGalleryProps {
  galleryConfig?: PortalUiConfig['gallery'];
  ctaConfig?: PortalUiConfig['cta'];
}

export function LandingGallery({
  galleryConfig = DEFAULT_PORTAL_UI_CONFIG.gallery,
  ctaConfig = DEFAULT_PORTAL_UI_CONFIG.cta,
}: LandingGalleryProps) {
  const [filter, setFilter] = useState<AestheticFilterId>('all');
  const [tierFilter, setTierFilter] = useState<'all' | TemplateTier>('all');
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

  const filtered = useMemo(
    () =>
      THEME_REGISTRY.filter((t) => {
        const tierOk = tierFilter === 'all' || t.requiredTier === tierFilter;
        const aestheticOk = filter === 'all' || getAestheticTags(t).includes(filter);
        return tierOk && aestheticOk;
      }),
    [filter, tierFilter]
  );

  const shown = filtered.slice(0, visibleCount);
  const hasMore = filtered.length > visibleCount;

  return (
    <section id="themes" className="mx-auto w-full max-w-6xl px-3.5 pb-16 pt-4 sm:px-8">
      <div className="mb-5 flex flex-col items-center gap-1.5 text-center">
        <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#C8A24A]">
          Curated Collection
        </p>
        <h2 className="font-serif text-2xl font-medium text-[#FAF6F0] sm:text-4xl">
          Crafted for Every Aesthetic
        </h2>
      </div>

      {/* Single Clean Horizontal Scrollable Aesthetic Filter Row (Religion-Free) */}
      <div
        role="tablist"
        aria-label="Filter designs by aesthetic"
        className="mb-3 flex gap-1.5 overflow-x-auto pb-1.5 [scrollbar-width:none] sm:justify-center [&::-webkit-scrollbar]:hidden"
      >
        {AESTHETIC_TABS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setFilter(f.id);
                setVisibleCount(INITIAL_VISIBLE);
              }}
              className="relative min-h-[44px] shrink-0 touch-manipulation whitespace-nowrap rounded-full px-4 text-[11px] font-medium tracking-[0.08em] transition-colors"
              style={{ color: active ? '#F2D88F' : 'rgba(250, 246, 240, 0.68)' }}
            >
              {active && (
                <motion.span
                  layoutId="aesthetic-tab-pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="absolute inset-0 -z-0 rounded-full border border-[#C8A24A]/70 bg-[#181714]"
                />
              )}
              <span className="relative z-10">{f.label}</span>
            </button>
          );
        })}
      </div>

      {/* Compact Single-Row Tier Filter Pills (no duplicate count text) */}
      <div className="mb-6 flex items-center justify-center gap-1.5">
        {(['all', 'free', 'classic', 'royal'] as const).map((tier) => {
          const active = tierFilter === tier;
          return (
            <button
              key={tier}
              type="button"
              onClick={() => {
                setTierFilter(tier);
                setVisibleCount(INITIAL_VISIBLE);
              }}
              className="min-h-[38px] touch-manipulation rounded-full border px-3.5 text-[10px] font-medium uppercase tracking-[0.14em] transition-colors"
              style={{
                borderColor: active ? '#C8A24A' : 'rgba(200, 162, 74, 0.28)',
                backgroundColor: active ? '#C8A24A' : 'transparent',
                color: active ? '#0B0B0C' : 'rgba(250, 246, 240, 0.7)',
              }}
            >
              {tier === 'all' ? 'All' : tier}
            </button>
          );
        })}
      </div>

      {/* Compact 2-Column Mobile Grid -> 3/4 Col Desktop */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
        {shown.map((theme) => {
          const heroPlate = getHeroPlate(theme);
          const cornerAsset = getCardCornerAsset(theme);
          const demoSlug = SHOWCASE_DEMO_BY_THEME_ID[theme.id]?.slug ?? theme.id;

          return (
            <article
              key={theme.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#C8A24A]/25 bg-[#141311] shadow-sm transition-transform duration-300 hover:-translate-y-0.5 hover:border-[#C8A24A]/55"
            >
              <Link
                href={`/demo/${demoSlug}`}
                className="relative block aspect-[3/4] w-full overflow-hidden"
                style={{
                  background: `radial-gradient(circle at 50% 35%, ${theme.palette.surfaceAlt} 0%, ${theme.palette.doorPrimary} 100%)`,
                }}
              >
                {heroPlate ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={heroPlate}
                    alt={`${theme.name} preview`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  /* Composed miniature card preview — zero empty flat rectangles */
                  <div
                    className="relative flex h-full w-full flex-col items-center justify-center p-3 text-center"
                    style={{
                      background: `radial-gradient(circle at 50% 32%, ${theme.palette.surface} 0%, ${theme.palette.doorPrimary} 100%)`,
                    }}
                  >
                    {cornerAsset && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={cornerAsset}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
                        style={{
                          mixBlendMode: theme.palette.isDarkCard ? 'screen' : 'multiply',
                        }}
                      />
                    )}
                    <div
                      className="relative z-10 flex h-[86%] w-[86%] flex-col items-center justify-center gap-2 rounded-xl border p-2.5 backdrop-blur-[1px]"
                      style={{
                        borderColor: theme.palette.accent,
                        backgroundColor: theme.palette.isDarkCard
                          ? 'rgba(11,11,12,0.45)'
                          : 'rgba(255,253,248,0.62)',
                      }}
                    >
                      <span
                        className="flex h-10 w-10 items-center justify-center rounded-full border font-serif text-sm font-medium"
                        style={{
                          borderColor: theme.palette.accent,
                          color: theme.palette.accent,
                          backgroundColor: theme.palette.surface,
                        }}
                      >
                        {getMonogram(theme.name)}
                      </span>
                      <span
                        className="line-clamp-2 font-serif text-xs font-medium leading-tight"
                        style={{ color: theme.palette.ink }}
                      >
                        {theme.name}
                      </span>
                    </div>
                  </div>
                )}

                {galleryConfig.showTierBadges && (
                  <div className="absolute end-2 top-2 z-10">
                    <TierBadge tier={theme.requiredTier} />
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/88 via-black/48 to-transparent px-2.5 pb-2.5 pt-6 text-start text-[#FAF6F0]">
                  <p className="truncate text-[8px] font-medium uppercase tracking-[0.16em] text-[#F2D88F]">
                    {theme.motifLabel}
                  </p>
                  <h3 className="truncate font-serif text-base font-medium leading-snug sm:text-lg">
                    {theme.name}
                  </h3>
                </div>
              </Link>

              <div className="flex flex-col gap-2 p-2.5">
                <ShimmerButton
                  href={`/create?template=${theme.id}&theme=${theme.id}`}
                  cta={ctaConfig}
                  className="min-h-[40px] w-full px-2 text-[9px]"
                >
                  <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                  Use Design
                </ShimmerButton>
              </div>
            </article>
          );
        })}
      </div>

      {/* View More Designs Pagination */}
      {hasMore && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + 12)}
            className="inline-flex min-h-[44px] touch-manipulation items-center justify-center rounded-full border border-[#C8A24A]/60 bg-[#141311] px-7 text-[11px] font-medium uppercase tracking-[0.16em] text-[#F2D88F] transition-colors hover:border-[#F2D88F]"
          >
            View More Designs
          </button>
        </div>
      )}
    </section>
  );
}
