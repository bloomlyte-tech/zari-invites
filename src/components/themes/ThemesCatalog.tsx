'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Bookmark, Crown, Search, Sparkles, X } from 'lucide-react';
import { THEME_REGISTRY, type TemplateTier, type ThemeConfig } from '@/lib/themes/registry';
import { getTemplateSearchTags } from '@/lib/themes/searchTags';
import { DEFAULT_PORTAL_UI_CONFIG, type PortalUiConfig } from '@/lib/config/uiConfig';
import { ShimmerButton } from '@/components/ui/ShimmerButton';
import { ZariSelect } from '@/components/ui/ZariSelect';
import { TemplateCardPreview } from '@/components/themes/TemplateCardPreview';
import { TemplateBookmarkButton } from '@/components/themes/TemplateBookmarkButton';
import { TemplateLikeButton } from '@/components/themes/TemplateLikeButton';
import { useTemplateLikes } from '@/components/themes/TemplateLikeContext';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { usePortalTheme } from '@/components/providers/ThemeProvider';
import { SHOWCASE_DEMO_BY_THEME_ID } from '@/lib/demos/showcase-demos';
import type { TranslationKey } from '@/lib/i18n';

export type AestheticFilterId =
  | 'all'
  | 'heritage-arch'
  | 'botanical-floral'
  | 'silk-velvet'
  | 'minimal-modern'
  | 'coastal-garden'
  | 'studio-editions';

type SortMode = 'featured' | 'newest' | 'ritual';

const STUDIO_EDITION_IDS = new Set([
  'courtyard-lantern-atelier',
  'grand-premiere-gala',
  'story-reel-premiere',
  'monograph-spread-folio',
  'destination-passport-pass',
  'vinyl-voice-postcard',
]);

// CR-51b: No duplicate `All` chip in vibe row (All lives in Tier segmented bar above)
const STYLE_CHIPS: Array<{ id: Exclude<AestheticFilterId, 'all'>; labelKey?: TranslationKey; label?: string }> = [
  { id: 'studio-editions', label: 'Studio Editions' },
  { id: 'heritage-arch', labelKey: 'filterHeritageArch' },
  { id: 'botanical-floral', labelKey: 'filterBotanicalFloral' },
  { id: 'silk-velvet', labelKey: 'filterSilkVelvet' },
  { id: 'minimal-modern', labelKey: 'filterMinimalModern' },
  { id: 'coastal-garden', labelKey: 'filterCoastalGarden' },
];

const HAS_CONCIERGE_TEMPLATES = THEME_REGISTRY.some((t) => t.requiredTier === 'concierge');
const VALID_STYLES = new Set<string>(['all', ...STYLE_CHIPS.map((c) => c.id)]);
const VALID_TIERS = new Set<string>(
  HAS_CONCIERGE_TEMPLATES ? ['all', 'signature', 'royal', 'concierge'] : ['all', 'signature', 'royal']
);
const VALID_SORTS = new Set<string>(['featured', 'newest', 'ritual']);

function getAestheticTags(theme: ThemeConfig): AestheticFilterId[] {
  const tags = new Set<AestheticFilterId>();
  const hay = `${theme.id} ${theme.name} ${theme.subtitle} ${theme.motifLabel}`.toLowerCase();

  if (STUDIO_EDITION_IDS.has(theme.id)) {
    tags.add('studio-editions');
  }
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
  if (tags.size === 0) tags.add('minimal-modern');
  return Array.from(tags);
}

function getRitualKeywords(opening: string): string {
  return opening.replace(/-/g, ' ');
}

function TierBadge({ tier, label }: { tier: TemplateTier; label: string }) {
  if (tier === 'concierge') {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full border border-[#C8A24A] bg-[#3B0D19] px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.12em] text-[#F2D88F] shadow">
        <Crown className="h-2.5 w-2.5" aria-hidden="true" />
        {label}
      </span>
    );
  }
  if (tier === 'royal') {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#C8A24A] px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.12em] text-[#0B0B0C] shadow">
        <Crown className="h-2.5 w-2.5" aria-hidden="true" />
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
  const { theme: portalTheme } = usePortalTheme();
  const isLight = portalTheme === 'light';
  const { savedIds } = useTemplateLikes();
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
  const [savedOnly, setSavedOnly] = useState(false);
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
      if (savedOnly && !savedIds.has(theme.id)) return false;
      if (tierFilter !== 'all' && theme.requiredTier !== tierFilter) return false;
      const aestheticTags = getAestheticTags(theme);
      if (styleFilter !== 'all' && !aestheticTags.includes(styleFilter)) return false;
      if (!needle) return true;
      const richTags = theme.searchTags ?? getTemplateSearchTags(theme.id);
      const hay = [
        theme.id,
        theme.name,
        theme.subtitle,
        theme.motifLabel,
        theme.requiredTier,
        theme.defaultOpening,
        getRitualKeywords(theme.defaultOpening),
        aestheticTags.join(' '),
        richTags.join(' '),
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
  }, [query, styleFilter, tierFilter, sortMode, savedOnly, savedIds]);

  const hasActiveFilter =
    savedOnly || tierFilter !== 'all' || styleFilter !== 'all' || query.trim().length > 0;

  const resetAll = () => {
    setSavedOnly(false);
    setStyleFilter('all');
    setTierFilter('all');
    setQuery('');
    setSortMode('featured');
    syncUrl({ style: 'all', tier: 'all', q: '', sort: 'featured' });
  };

  const tierLabel = (tier: TemplateTier): string =>
    tier === 'signature'
      ? t('tierSignature')
      : tier === 'concierge'
        ? t('tierConcierge')
        : t('tierRoyal');

  const tierOptions: Array<'all' | TemplateTier> = HAS_CONCIERGE_TEMPLATES
    ? ['all', 'signature', 'royal', 'concierge']
    : ['all', 'signature', 'royal'];

  return (
    <div dir="ltr" className="w-full overflow-x-clip pb-16">
      {/* Compact Title Row with inline count pill (CR-51b) */}
      <section className="mx-auto flex max-w-6xl items-center justify-center gap-2.5 px-4 pb-3 pt-4 text-center sm:px-8 sm:pt-6">
        <h1 className="font-serif text-2xl font-medium sm:text-4xl" style={{ color: 'var(--text-primary)' }}>
          {t('craftedForEveryAesthetic')}
        </h1>
        <span
          className="inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums"
          style={{
            borderColor: 'var(--accent-gold)',
            backgroundColor: isLight ? 'rgba(200,162,74,0.12)' : 'rgba(200,162,74,0.1)',
            color: 'var(--portal-accent-strong)',
          }}
        >
          {results.length}
        </span>
      </section>

      {/* Sticky Compact 3-Row Filter Bar (BUG-24 z-40 opaque backdrop preserved) */}
      <div
        className="sticky top-[65px] z-40 border-y px-3.5 py-2.5 transition-colors sm:px-8"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: isLight ? '#FAF7F2' : '#0B0B0C',
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-2">
          {/* Row 1: Search + Compact Sort on ONE single row */}
          <div className="flex items-center gap-2">
            <label className="relative flex min-w-0 flex-1 items-center">
              <Search
                className="pointer-events-none absolute start-3 h-3.5 w-3.5"
                style={{ color: 'var(--accent-gold)' }}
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
                className="min-h-[38px] w-full rounded-full border pe-8 ps-9 text-xs focus:outline-none"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setQuery('');
                    syncUrl({ q: '' });
                  }}
                  className="absolute end-2 inline-flex h-6 w-6 items-center justify-center rounded-full opacity-70 hover:opacity-100"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </label>

            <div className="w-[106px] shrink-0 sm:w-[132px]">
              <ZariSelect
                compact
                align="right"
                tone={portalTheme}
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

          {/* Row 2: Unified Glass Tier Segmented Bar (All | Signature | Royal | ♥ Saved) */}
          <div
            role="tablist"
            aria-label="Filter by plan tier"
            className="flex items-center gap-1 rounded-full border p-0.5 backdrop-blur-md"
            style={{
              borderColor: isLight ? 'rgba(154,118,34,0.28)' : 'rgba(200,162,74,0.25)',
              backgroundColor: isLight ? 'rgba(255,253,249,0.75)' : 'rgba(255,255,255,0.03)',
            }}
          >
            {tierOptions.map((tier) => {
              const active = !savedOnly && tierFilter === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSavedOnly(false);
                    setTierFilter(tier);
                    syncUrl({ tier });
                  }}
                  className="min-h-[32px] flex-1 touch-manipulation whitespace-nowrap rounded-full px-2 text-[10px] font-semibold tracking-[0.04em] transition-all"
                  style={
                    active
                      ? {
                          backgroundColor: isLight ? '#1E1815' : '#C8A24A',
                          color: isLight ? '#FAF7F2' : '#0B0B0C',
                        }
                      : { color: 'var(--text-secondary)' }
                  }
                >
                  {tier === 'all' ? t('filterAll') : tierLabel(tier)}
                </button>
              );
            })}

            <button
              type="button"
              role="tab"
              aria-selected={savedOnly}
              onClick={() => setSavedOnly((p) => !p)}
              className="inline-flex min-h-[32px] shrink-0 touch-manipulation items-center justify-center gap-1 rounded-full px-2.5 text-[10px] font-semibold tracking-[0.04em] transition-all"
              style={
                savedOnly
                  ? {
                      backgroundColor: 'rgba(200,162,74,0.22)',
                      color: isLight ? '#6E5010' : '#F2D88F',
                    }
                  : { color: 'var(--text-secondary)' }
              }
            >
              <Bookmark className={`h-3 w-3 ${savedOnly ? 'fill-current' : ''}`} aria-hidden="true" />
              <span className="tabular-nums">
                {t('savedLabel')}
                {savedIds.size > 0 ? ` (${savedIds.size})` : ''}
              </span>
            </button>
          </div>

          {/* Row 3: Scrollable Vibe / Style Chips (zero duplicate `All`; tap active to toggle off) */}
          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-label="Filter by aesthetic style"
          >
            {STYLE_CHIPS.map((chip) => {
              const active = styleFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    const next: AestheticFilterId = active ? 'all' : chip.id;
                    setStyleFilter(next);
                    syncUrl({ style: next });
                  }}
                  className="min-h-[30px] shrink-0 touch-manipulation whitespace-nowrap rounded-full border px-3 text-[10px] font-medium tracking-[0.05em] transition-colors"
                  style={{
                    borderColor: active ? 'var(--accent-gold)' : 'var(--border-subtle)',
                    backgroundColor: active
                      ? isLight
                        ? 'rgba(200,162,74,0.16)'
                        : 'rgba(200,162,74,0.18)'
                      : 'transparent',
                    color: active ? 'var(--portal-accent-strong)' : 'var(--text-secondary)',
                  }}
                >
                  {chip.label ?? (chip.labelKey ? t(chip.labelKey) : chip.id)}
                </button>
              );
            })}

            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex min-h-[30px] shrink-0 touch-manipulation items-center gap-1 rounded-full border px-2.5 text-[10px] font-semibold"
                style={{
                  borderColor: 'var(--accent-gold)',
                  color: 'var(--portal-accent-strong)',
                }}
              >
                <X className="h-3 w-3" aria-hidden="true" />
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Grid (2-col mobile / 3–4 col desktop) */}
      <section className="mx-auto max-w-6xl px-3.5 pt-5 sm:px-8">
        {results.length === 0 ? (
          <div
            className="flex flex-col items-center gap-3 rounded-2xl border px-6 py-14 text-center"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            <p className="font-serif text-2xl" style={{ color: 'var(--text-primary)' }}>
              {savedOnly ? 'No saved designs yet' : 'No matching editions found'}
            </p>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {savedOnly
                ? 'Tap the bookmark on any edition to save your favorites here.'
                : 'Try clearing your search or choosing another aesthetic filter.'}
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="mt-1 min-h-[42px] rounded-full border px-5 text-[10px] font-semibold uppercase tracking-[0.14em]"
              style={{
                borderColor: 'var(--accent-gold)',
                color: 'var(--portal-accent-strong)',
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
            {results.map((theme) => {
              const demoSlug = SHOWCASE_DEMO_BY_THEME_ID[theme.id]?.slug ?? theme.id;
              const demoHref =
                theme.id === 'destination-passport-pass'
                  ? `/demo/${demoSlug}?to=Sharma%20Family`
                  : `/demo/${demoSlug}`;
              const glowClass =
                theme.requiredTier === 'concierge'
                  ? 'zari-glow-concierge'
                  : theme.requiredTier === 'royal'
                    ? 'zari-glow-royal'
                    : 'zari-glow-free';
              const isConciergeCard = theme.requiredTier === 'concierge';

              return (
                <article
                  key={theme.id}
                  className={`group relative isolate flex flex-col overflow-hidden rounded-2xl border transition-transform duration-300 hover:-translate-y-0.5 ${glowClass}`}
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    ...(isConciergeCard
                      ? {
                          borderColor: '#C8A24A',
                          boxShadow:
                            '0 0 0 1px rgba(200, 162, 74, 0.35), 0 10px 28px rgba(59, 13, 25, 0.45)',
                        }
                      : {}),
                  }}
                >
                  <div
                    className="relative flex flex-col overflow-hidden"
                    style={{ backgroundColor: theme.palette.doorPrimary }}
                  >
                    <Link
                      href={demoHref}
                      className="relative aspect-[3/4] w-full overflow-hidden"
                    >
                      <TemplateCardPreview theme={theme} />
                      {galleryConfig.showTierBadges && (
                        <div className="absolute end-2 top-2 z-10">
                          <TierBadge tier={theme.requiredTier} label={tierLabel(theme.requiredTier)} />
                        </div>
                      )}
                    </Link>

                    {/* Top-left Bookmark (Saved) + Heart (Like count) stack scoped via relative isolate (CR-61) */}
                    <div className="absolute start-2 top-2 z-10 flex flex-col items-start gap-1.5">
                      <TemplateBookmarkButton templateId={theme.id} templateName={theme.name} />
                      <TemplateLikeButton templateId={theme.id} templateName={theme.name} />
                    </div>

                    <Link
                      href={demoHref}
                      className="border-t px-2.5 py-2.5 text-start"
                      style={{
                        borderColor: 'var(--border-subtle)',
                        backgroundColor: 'var(--bg-elevated)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <p className="truncate text-[9px] font-medium uppercase tracking-[0.14em]" style={{ color: 'var(--accent-gold)' }}>
                        {theme.motifLabel}
                      </p>
                      <h2 className="mt-0.5 line-clamp-2 font-serif text-sm font-medium leading-snug sm:text-base" style={{ color: 'var(--text-primary)' }}>
                        {theme.name}
                      </h2>
                    </Link>
                  </div>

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
