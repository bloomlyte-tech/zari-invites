'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { Crown, Sparkles } from 'lucide-react';
import { THEME_REGISTRY, type TemplateTier, type ThemeConfig } from '@/lib/themes/registry';
import { DEFAULT_PORTAL_UI_CONFIG, type PortalUiConfig } from '@/lib/config/uiConfig';
import { ShimmerButton } from '@/components/ui/ShimmerButton';
import { TemplateCardPreview } from '@/components/themes/TemplateCardPreview';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { SHOWCASE_DEMO_BY_THEME_ID } from '@/lib/demos/showcase-demos';
import type { TranslationKey } from '@/lib/i18n';

type AestheticFilterId =
  | 'all'
  | 'heritage-arch'
  | 'botanical-floral'
  | 'silk-velvet'
  | 'minimal-modern'
  | 'coastal-garden'
  | 'festive-royal';

const AESTHETIC_TABS: Array<{ id: AestheticFilterId; labelKey: TranslationKey }> = [
  { id: 'all', labelKey: 'filterAll' },
  { id: 'heritage-arch', labelKey: 'filterHeritageArch' },
  { id: 'botanical-floral', labelKey: 'filterBotanicalFloral' },
  { id: 'silk-velvet', labelKey: 'filterSilkVelvet' },
  { id: 'minimal-modern', labelKey: 'filterMinimalModern' },
  { id: 'coastal-garden', labelKey: 'filterCoastalGarden' },
  { id: 'festive-royal', labelKey: 'filterFestiveRoyal' },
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

interface LandingGalleryProps {
  galleryConfig?: PortalUiConfig['gallery'];
  ctaConfig?: PortalUiConfig['cta'];
}

export function LandingGallery({
  galleryConfig = DEFAULT_PORTAL_UI_CONFIG.gallery,
  ctaConfig = DEFAULT_PORTAL_UI_CONFIG.cta,
}: LandingGalleryProps) {
  const { t } = useLanguage();
  const [filter, setFilter] = useState<AestheticFilterId>('all');
  const [tierFilter, setTierFilter] = useState<'all' | TemplateTier>('all');
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

  const filtered = useMemo(
    () =>
      THEME_REGISTRY.filter((tItem) => {
        const tierOk = tierFilter === 'all' || tItem.requiredTier === tierFilter;
        const aestheticOk = filter === 'all' || getAestheticTags(tItem).includes(filter);
        return tierOk && aestheticOk;
      }),
    [filter, tierFilter]
  );

  const shown = filtered.slice(0, visibleCount);
  const hasMore = filtered.length > visibleCount;

  const tierLabel = (tier: TemplateTier): string =>
    tier === 'signature' ? t('tierSignature') : tier === 'concierge' ? t('tierConcierge') : t('tierRoyal');

  return (
    <section id="themes" className="mx-auto w-full max-w-6xl px-3.5 pb-16 pt-4 sm:px-8">
      <div className="mb-5 flex flex-col items-center gap-1.5 text-center">
        <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#C8A24A]">
          {t('curatedCollection')}
        </p>
        <h2 className="font-serif text-2xl font-medium text-[#FAF6F0] sm:text-4xl">
          {t('craftedForEveryAesthetic')}
        </h2>
      </div>

      {/* Single Clean Horizontal Scrollable Aesthetic Filter Row */}
      <div
        role="tablist"
        dir="ltr"
        aria-label={t('craftedForEveryAesthetic')}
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
              className="relative min-h-[44px] shrink-0 touch-manipulation whitespace-nowrap rounded-full px-4 text-[11px] font-medium tracking-[0.06em] transition-colors"
              style={{ color: active ? '#F2D88F' : 'rgba(250, 246, 240, 0.68)' }}
            >
              {active && (
                <motion.span
                  layoutId="aesthetic-tab-pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="absolute inset-0 -z-0 rounded-full border border-[#C8A24A]/70 bg-[#181714]"
                />
              )}
              <span className="relative z-10">{t(f.labelKey)}</span>
            </button>
          );
        })}
      </div>

      {/* Consistent Capitalized Tier Filter Pills */}
      <div className="mb-6 flex items-center justify-center gap-1.5">
        {(THEME_REGISTRY.some((item) => item.requiredTier === 'concierge')
          ? (['all', 'signature', 'royal', 'concierge'] as const)
          : (['all', 'signature', 'royal'] as const)
        ).map((tier) => {
          const active = tierFilter === tier;
          const label = tier === 'all' ? t('filterAll') : tierLabel(tier);
          return (
            <button
              key={tier}
              type="button"
              onClick={() => {
                setTierFilter(tier);
                setVisibleCount(INITIAL_VISIBLE);
              }}
              className="min-h-[38px] touch-manipulation rounded-full border px-3.5 text-[10px] font-medium tracking-[0.08em] transition-colors"
              style={{
                borderColor: active ? '#C8A24A' : 'rgba(200, 162, 74, 0.28)',
                backgroundColor: active ? '#C8A24A' : 'transparent',
                color: active ? '#0B0B0C' : 'rgba(250, 246, 240, 0.72)',
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Compact 2-Column Mobile Grid -> 3/4 Col Desktop */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
        {shown.map((theme) => {
          const demoSlug = SHOWCASE_DEMO_BY_THEME_ID[theme.id]?.slug ?? theme.id;
          const glowClass =
            theme.requiredTier === 'concierge'
              ? 'zari-glow-concierge'
              : theme.requiredTier === 'royal'
                ? 'zari-glow-royal'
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

                {/* Solid opaque Matte Obsidian caption bar — guaranteed WCAG AA+ contrast on light ivory cards (BUG-10) */}
                <div className="border-t border-[#C8A24A]/20 bg-[#111113] px-2.5 py-2.5 text-start text-[#FAF6F0]">
                  <p className="truncate text-[9px] font-medium uppercase tracking-[0.14em] text-[#F2D88F]">
                    {theme.motifLabel}
                  </p>
                  <h3 className="mt-0.5 line-clamp-2 font-serif text-sm font-medium leading-snug text-[#FAF6F0] sm:text-base">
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
                  {t('useDesign')}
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
            {t('viewMoreDesigns')}
          </button>
        </div>
      )}
    </section>
  );
}
