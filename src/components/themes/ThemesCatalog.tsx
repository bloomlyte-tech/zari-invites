'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Crown, Heart, Search, Sparkles, X } from 'lucide-react';
import { THEME_REGISTRY, type TemplateTier, type ThemeConfig } from '@/lib/themes/registry';
import { getTemplateSearchTags } from '@/lib/themes/searchTags';
import { DEFAULT_PORTAL_UI_CONFIG, type PortalUiConfig } from '@/lib/config/uiConfig';
import { ShimmerButton } from '@/components/ui/ShimmerButton';
import { ZariSelect } from '@/components/ui/ZariSelect';
import { TemplateCardPreview } from '@/components/themes/TemplateCardPreview';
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
const HAS_CONCIERGE_TEMPLATES = THEME_REGISTRY.some((t) => t.requiredTier === 'concierge');
const VALID_TIERS = new Set<string>(
  HAS_CONCIERGE_TEMPLATES ? ['all', 'signature', 'royal', 'concierge'] : ['all', 'signature', 'royal']
);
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
  const { likedIds } = useTemplateLikes();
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
      if (savedOnly && !likedIds.has(theme.id)) return false;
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
  }, [query, styleFilter, tierFilter, sortMode, savedOnly, likedIds]);

  const tierLabel = (tier: TemplateTier): string =>
    tier === 'signature'
      ? t('tierSignature')
      : tier === 'concierge'
        ? t('tierConcierge')
        : t('tierRoyal');

  return (
    <div dir="ltr" className="w-full pb-16">
      {/* Intro Heading */}
      <section className="mx-auto max-w-6xl px-4 pb-4 pt-6 text-center sm:px-8 sm:pt-8">
        <p className="text-[10px] font-medium uppercase tracking-[0.24em]" style={{ color: 'var(--accent-gold)' }}>
          {t('curatedCollection')}
        </p>
        <h1 className="mt-1 font-serif text-3xl font-medium sm:text-5xl" style={{ color: 'var(--text-primary)' }}>
          {t('craftedForEveryAesthetic')}
        </h1>
      </section>

      {/* Sticky Compact Filter, Search & Sort Bar (BUG-24 #1: z-40 + solid opaque bg) */}
      <div
        className="sticky top-[65px] z-40 border-y px-4 py-3 transition-colors sm:px-8"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: portalTheme === 'light' ? '#FAF7F2' : '#0B0B0C',
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-2.5">
          {/* Row 1: Search + Live Count + Sort */}
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative flex min-w-[190px] flex-1 items-center">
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
                className="min-h-[42px] w-full rounded-full border pe-8 ps-9 text-xs focus:outline-none"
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
                  className="absolute end-2.5 inline-flex h-6 w-6 items-center justify-center rounded-full opacity-70 hover:opacity-100"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </label>

            <span
              className="shrink-0 rounded-full border px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] tabular-nums"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--portal-accent-strong)',
              }}
            >
              {results.length} {t('editionsLabel')}
            </span>

            <div className="w-[152px] shrink-0">
              <ZariSelect
                compact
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

          {/* Active Search Match Pill (CR-42B) */}
          {query.trim().length > 0 && (
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  syncUrl({ q: '' });
                }}
                className="inline-flex min-h-[28px] items-center gap-1.5 rounded-full border px-3 text-[10px] font-medium"
                style={{
                  borderColor: 'var(--accent-gold)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--portal-accent-strong)',
                }}
              >
                <span>
                  {results.length} {t('matchesForLabel')} &lsquo;{query.trim()}&rsquo;
                </span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Row 2: Aesthetic Filter Pills (strictly religion-free) */}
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
                    borderColor: active ? 'var(--accent-gold)' : 'var(--border-subtle)',
                    backgroundColor: active ? 'var(--bg-surface)' : 'transparent',
                    color: active ? 'var(--portal-accent-strong)' : 'var(--text-secondary)',
                  }}
                >
                  {t(tab.labelKey)}
                </button>
              );
            })}
          </div>

          {/* Row 3: Tier Filter Pills + ♥ Saved Pill (CR-50: hide empty Concierge pill when 0 templates) */}
          <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {(HAS_CONCIERGE_TEMPLATES
              ? (['all', 'signature', 'royal', 'concierge'] as const)
              : (['all', 'signature', 'royal'] as const)
            ).map((tier) => {
              const active = !savedOnly && tierFilter === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => {
                    setSavedOnly(false);
                    setTierFilter(tier);
                    syncUrl({ tier });
                  }}
                  className="min-h-[34px] shrink-0 touch-manipulation rounded-full border px-3.5 text-[10px] font-medium tracking-[0.08em] transition-colors"
                  style={{
                    borderColor: active ? 'var(--accent-gold)' : 'var(--border-subtle)',
                    backgroundColor: active ? 'var(--accent-gold)' : 'transparent',
                    color: active ? (portalTheme === 'light' ? '#FAF7F2' : '#0B0B0C') : 'var(--text-secondary)',
                  }}
                >
                  {tier === 'all' ? t('filterAll') : tierLabel(tier)}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setSavedOnly((p) => !p)}
              className="inline-flex min-h-[34px] shrink-0 touch-manipulation items-center gap-1 rounded-full border px-3.5 text-[10px] font-medium tracking-[0.08em] transition-colors"
              style={{
                borderColor: savedOnly ? 'rgba(232,121,149,0.75)' : 'var(--border-subtle)',
                backgroundColor: savedOnly ? 'rgba(232,121,149,0.16)' : 'transparent',
                color: savedOnly ? (portalTheme === 'light' ? '#9F1239' : '#FECDD3') : 'var(--text-secondary)',
              }}
            >
              <Heart className={`h-3 w-3 ${savedOnly ? 'fill-current' : ''}`} aria-hidden="true" />
              <span>
                {t('savedLabel')}
                {likedIds.size > 0 ? ` (${likedIds.size})` : ''}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Results Grid (2-col mobile / 3–4 col desktop) */}
      <section className="mx-auto max-w-6xl px-3.5 pt-6 sm:px-8">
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
                ? 'Tap the heart on any edition to save your favorites here.'
                : 'Try clearing your search or choosing another aesthetic filter.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSavedOnly(false);
                setStyleFilter('all');
                setTierFilter('all');
                setQuery('');
                setSortMode('featured');
                syncUrl({ style: 'all', tier: 'all', q: '', sort: 'featured' });
              }}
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

                    {/* Top-left glowing Heart like button (CR-42C, scoped to card via relative isolate) */}
                    <div className="absolute start-2 top-2 z-10">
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
