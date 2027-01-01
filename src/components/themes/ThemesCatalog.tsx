'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Crown, Search, Sparkles, X } from 'lucide-react';
import { THEME_REGISTRY, type TemplateTier, type ThemeConfig } from '@/lib/themes/registry';
import { DEFAULT_PORTAL_UI_CONFIG, type PortalUiConfig } from '@/lib/config/uiConfig';
import { ShimmerButton } from '@/components/ui/ShimmerButton';
import { ZariSelect } from '@/components/ui/ZariSelect';
import { TemplateCardPreview } from '@/components/themes/TemplateCardPreview';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { SHOWCASE_DEMO_BY_THEME_ID } from '@/lib/demos/showcase-demos';
import type { TranslationKey } from '@/lib/i18n';

export type AestheticFilterId =
  | 'all'
  | 'heritage-arch'
  | 'botanical-floral'
  | 'silk-velvet'
  | 'minimal-modern'
  | 'coastal-garden'
  | 'festive-royal';

type SortMode = 'featured' | 'newest' | 'ritual';

const AESTHETIC_TABS: Array<{ id: AestheticFilterId; labelKey: TranslationKey }> = [
  { id: 'all', labelKey: 'filterAll' },
  { id: 'heritage-arch', labelKey: 'filterHeritageArch' },
  { id: 'botanical-floral', labelKey: 'filterBotanicalFloral' },
  { id: 'silk-velvet', labelKey: 'filterSilkVelvet' },
  { id: 'minimal-modern', labelKey: 'filterMinimalModern' },
  { id: 'coastal-garden', labelKey: 'filterCoastalGarden' },
  { id: 'festive-royal', labelKey: 'filterFestiveRoyal' },
];

const VALID_STYLES = new Set<string>(AESTHETIC_TABS.map((t) => t.id));
const VALID_TIERS = new Set<string>(['all', 'free', 'classic', 'royal']);
const VALID_SORTS = new Set<string>(['featured', 'newest', 'ritual']);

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

function getRitualKeywords(opening: string): string {
  return opening.replace(/-/g, ' ');
}

function TierBadge({ tier, label }: { tier: TemplateTier; label: string }) {
  if (tier === 'royal') {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#C8A24A] px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.12em] text-[#0B0B0C] shadow">
        <Crown className="h-2.5 w-2.5" aria-hidden="true" />
        {label}
      </span>
    );
  }
  if (tier === 'classic') {
    return (
      <span className="inline-flex items-center rounded-full border border-[#F2D88F]/70 bg-[#0B0B0C]/85 px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.12em] text-[#F2D88F] backdrop-blur-sm">
        {label}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-white/40 bg-black/65 px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.12em] text-[#FAF6F0] backdrop-blur-sm">
      {label}
    </span>
  );
}

interface ThemesCatalogProps {
  galleryConfig?: PortalUiConfig['gallery'];
  ctaConfig?: PortalUiConfig['cta'];
}

export function ThemesCatalog({
  galleryConfig = DEFAULT_PORTAL_UI_CONFIG.gallery,
  ctaConfig = DEFAULT_PORTAL_UI_CONFIG.cta,
}: ThemesCatalogProps) {
  const { t } = useLanguage();
  const router = useRouter();
  const pathname = usePathname() ?? '/themes';
  const searchParams = useSearchParams();

  const initStyle = searchParams.get('style') ?? 'all';
  const initTier = searchParams.get('tier') ?? 'all';
  const initQuery = searchParams.get('q') ?? '';
  const initSort = searchParams.get('sort') ?? 'featured';

  const [styleFilter, setStyleFilter] = useState<AestheticFilterId>(
    VALID_STYLES.has(initStyle) ? (initStyle as AestheticFilterId) : 'all'
  );
  const [tierFilter, setTierFilter] = useState<'all' | TemplateTier>(
    VALID_TIERS.has(initTier) ? (initTier as 'all' | TemplateTier) : 'all'
  );
  const [query, setQuery] = useState(initQuery);
  const [sortMode, setSortMode] = useState<SortMode>(
    VALID_SORTS.has(initSort) ? (initSort as SortMode) : 'featured'
  );

  const syncUrl = (next: {
    style?: AestheticFilterId;
    tier?: 'all' | TemplateTier;
    q?: string;
    sort?: SortMode;
  }) => {
    const s = next.style ?? styleFilter;
    const tr = next.tier ?? tierFilter;
    const qv = (next.q ?? query).trim();
    const sm = next.sort ?? sortMode;
    const params = new URLSearchParams();
    if (s !== 'all') params.set('style', s);
    if (tr !== 'all') params.set('tier', tr);
    if (qv) params.set('q', qv);
    if (sm !== 'featured') params.set('sort', sm);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = THEME_REGISTRY.filter((theme) => {
      if (tierFilter !== 'all' && theme.requiredTier !== tierFilter) return false;
      if (styleFilter !== 'all' && !getAestheticTags(theme).includes(styleFilter)) return false;
      if (!needle) return true;
      const hay = [
        theme.id,
        theme.name,
        theme.subtitle,
        theme.motifLabel,
        theme.requiredTier,
        theme.defaultOpening,
        getRitualKeywords(theme.defaultOpening),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(needle);
    });

    if (sortMode === 'newest') return [...filtered].reverse();
    if (sortMode === 'ritual') {
      return [...filtered].sort((a, b) => a.defaultOpening.localeCompare(b.defaultOpening));
    }
    return filtered;
  }, [query, styleFilter, tierFilter, sortMode]);

  const tierLabel = (tier: TemplateTier): string =>
    tier === 'free' ? t('tierFree') : tier === 'classic' ? t('tierClassic') : t('tierRoyal');

  return (
    <div dir="ltr" className="w-full pb-16">
      {/* Intro Heading */}
      <section className="mx-auto max-w-6xl px-4 pb-4 pt-6 text-center sm:px-8 sm:pt-8">
        <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#C8A24A]">
          {t('curatedCollection')}
        </p>
        <h1 className="mt-1 font-serif text-3xl font-medium text-[#FAF6F0] sm:text-5xl">
          {t('craftedForEveryAesthetic')}
        </h1>
      </section>

      {/* Sticky Compact Filter, Search & Sort Bar */}
      <div className="sticky top-[65px] z-20 border-y border-[#C8A24A]/20 bg-[#0B0B0C]/94 px-4 py-3 backdrop-blur-md sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-2.5">
          {/* Row 1: Search + Live Count + Sort */}
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative flex min-w-[190px] flex-1 items-center">
              <Search
                className="pointer-events-none absolute start-3 h-3.5 w-3.5 text-[#C8A24A]/80"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  const v = e.target.value;
                  setQuery(v);
                  syncUrl({ q: v });
                }}
                placeholder={t('searchThemesPlaceholder')}
                className="min-h-[42px] w-full rounded-full border border-[#C8A24A]/35 bg-[#141311] pe-8 ps-9 text-xs text-[#FAF6F0] placeholder:text-[#FAF6F0]/45 focus:border-[#F2D88F] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setQuery('');
                    syncUrl({ q: '' });
                  }}
                  className="absolute end-2.5 inline-flex h-6 w-6 items-center justify-center rounded-full text-[#FAF6F0]/60 hover:text-[#F2D88F]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </label>

            <span className="shrink-0 rounded-full border border-[#C8A24A]/25 bg-[#141311] px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F2D88F] tabular-nums">
              {results.length} {t('editionsLabel')}
            </span>

            <div className="w-[152px] shrink-0">
              <ZariSelect
                compact
                value={sortMode}
                onChange={(v) => {
                  const next = v as SortMode;
                  setSortMode(next);
                  syncUrl({ sort: next });
                }}
                ariaLabel="Sort themes"
                options={[
                  { value: 'featured', label: t('sortFeatured') },
                  { value: 'newest', label: t('sortNewest') },
                  { value: 'ritual', label: t('sortRitual') },
                ]}
              />
            </div>
          </div>

          {/* Row 2: Aesthetic Filter Pills */}
          <div
            role="tablist"
            aria-label="Filter by aesthetic"
            className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {AESTHETIC_TABS.map((tab) => {
              const active = styleFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setStyleFilter(tab.id);
                    syncUrl({ style: tab.id });
                  }}
                  className="min-h-[38px] shrink-0 touch-manipulation whitespace-nowrap rounded-full border px-3.5 text-[10px] font-medium tracking-[0.06em] transition-colors"
                  style={{
                    borderColor: active ? '#C8A24A' : 'rgba(200, 162, 74, 0.26)',
                    backgroundColor: active ? '#1C1915' : 'transparent',
                    color: active ? '#F2D88F' : 'rgba(250, 246, 240, 0.7)',
                  }}
                >
                  {t(tab.labelKey)}
                </button>
              );
            })}
          </div>

          {/* Row 3: Tier Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {(['all', 'free', 'classic', 'royal'] as const).map((tier) => {
              const active = tierFilter === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => {
                    setTierFilter(tier);
                    syncUrl({ tier });
                  }}
                  className="min-h-[34px] shrink-0 touch-manipulation rounded-full border px-3.5 text-[10px] font-medium tracking-[0.08em] transition-colors"
                  style={{
                    borderColor: active ? '#C8A24A' : 'rgba(200, 162, 74, 0.22)',
                    backgroundColor: active ? '#C8A24A' : 'transparent',
                    color: active ? '#0B0B0C' : 'rgba(250, 246, 240, 0.72)',
                  }}
                >
                  {tier === 'all' ? t('filterAll') : tierLabel(tier)}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results Grid (2-col mobile / 3–4 col desktop) */}
      <section className="mx-auto max-w-6xl px-3.5 pt-6 sm:px-8">
        {results.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-[#C8A24A]/25 bg-[#141311] px-6 py-14 text-center">
            <p className="font-serif text-2xl text-[#FAF6F0]">No matching editions found</p>
            <p className="text-xs text-[#FAF6F0]/65">
              Try clearing your search or choosing another aesthetic filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setStyleFilter('all');
                setTierFilter('all');
                setQuery('');
                setSortMode('featured');
                syncUrl({ style: 'all', tier: 'all', q: '', sort: 'featured' });
              }}
              className="mt-1 min-h-[42px] rounded-full border border-[#C8A24A] px-5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F2D88F]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
            {results.map((theme) => {
              const demoSlug = SHOWCASE_DEMO_BY_THEME_ID[theme.id]?.slug ?? theme.id;
              const glowClass =
                theme.requiredTier === 'royal'
                  ? 'zari-glow-royal'
                  : theme.requiredTier === 'classic'
                    ? 'zari-glow-classic'
                    : 'zari-glow-free';

              return (
                <article
                  key={theme.id}
                  className={`group flex flex-col overflow-hidden rounded-2xl border bg-[#141311] transition-transform duration-300 hover:-translate-y-0.5 ${glowClass}`}
                >
                  <Link
                    href={`/demo/${demoSlug}`}
                    className="relative flex flex-col overflow-hidden"
                    style={{ backgroundColor: theme.palette.doorPrimary }}
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden">
                      <TemplateCardPreview theme={theme} />
                      {galleryConfig.showTierBadges && (
                        <div className="absolute end-2 top-2 z-10">
                          <TierBadge tier={theme.requiredTier} label={tierLabel(theme.requiredTier)} />
                        </div>
                      )}
                    </div>

                    <div className="border-t border-[#C8A24A]/20 bg-[#111113] px-2.5 py-2.5 text-start text-[#FAF6F0]">
                      <p className="truncate text-[9px] font-medium uppercase tracking-[0.14em] text-[#F2D88F]">
                        {theme.motifLabel}
                      </p>
                      <h2 className="mt-0.5 line-clamp-2 font-serif text-sm font-medium leading-snug text-[#FAF6F0] sm:text-base">
                        {theme.name}
                      </h2>
                    </div>
                  </Link>

                  <div className="flex flex-col gap-2 p-2.5">
                    <ShimmerButton
                      href={`/create?template=${theme.id}&theme=${theme.id}`}
                      cta={ctaConfig}
                      className="min-h-[40px] w-full px-2 text-[9px]"
                    >
                      <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                      {t('useDesign')}
                    </ShimmerButton>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
