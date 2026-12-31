'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { Crown, Eye, Sparkles } from 'lucide-react';
import { THEME_REGISTRY, type TemplateTier, type ThemeConfig } from '@/lib/themes/registry';
import { DEFAULT_PORTAL_UI_CONFIG, type PortalUiConfig } from '@/lib/config/uiConfig';
import { ShimmerButton } from '@/components/ui/ShimmerButton';
import { SHOWCASE_DEMO_BY_THEME_ID } from '@/lib/demos/showcase-demos';

type FilterId =
  | 'all'
  | 'hindu'
  | 'islamic'
  | 'christian'
  | 'sikh'
  | 'jain-buddhist'
  | 'milestones';

function TierBadge({ tier }: { tier: TemplateTier }) {
  if (tier === 'royal') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#C8A24A] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] shadow">
        <Crown className="h-2.5 w-2.5" aria-hidden="true" />
        Royal
      </span>
    );
  }
  if (tier === 'classic') {
    return (
      <span className="inline-flex items-center rounded-full border border-[#F2D88F]/70 bg-[#0B0B0C]/75 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#F2D88F] backdrop-blur-sm">
        Classic
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-white/40 bg-black/55 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#FAF6F0] backdrop-blur-sm">
      Free
    </span>
  );
}

function matchesFilter(theme: ThemeConfig, filter: FilterId): boolean {
  if (filter === 'all') return true;
  if (filter === 'jain-buddhist') return theme.tradition === 'jain' || theme.tradition === 'buddhist';
  if (filter === 'milestones') return theme.tradition === 'secular';
  return theme.tradition === filter;
}

function getPreviewImage(theme: ThemeConfig): string | undefined {
  return (
    theme.artAssets.doorsImage ??
    theme.artAssets.curtainsImage ??
    theme.artAssets.backdropImage ??
    theme.artAssets.paperTexture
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
  const activeTabs = galleryConfig.cultureTabs.filter((t) => t.enabled);
  const [filter, setFilter] = useState<FilterId>(activeTabs[0]?.id ?? 'all');
  const [tierFilter, setTierFilter] = useState<'all' | TemplateTier>('all');
  const filtered = THEME_REGISTRY.filter(
    (t) => matchesFilter(t, filter) && (tierFilter === 'all' || t.requiredTier === tierFilter)
  );

  const aspectClass =
    galleryConfig.cardAspect === '9/16'
      ? 'aspect-[9/14]'
      : galleryConfig.cardAspect === '3/4'
        ? 'aspect-[3/4]'
        : 'aspect-[9/12]';

  return (
    <section id="themes" className="mx-auto w-full max-w-6xl px-5 pb-20 pt-6 sm:px-8">
      <div className="mb-6 flex flex-col items-center gap-2 text-center">
        <p
          className="text-[11px] font-medium uppercase tracking-[0.24em]"
          style={{ color: 'var(--portal-accent)' }}
        >
          Curated Collection
        </p>
        <h2 className="font-serif text-3xl font-medium sm:text-4xl">
          Crafted for Every Tradition
        </h2>
      </div>

      {/* Animated motion layoutId culture filter tabs */}
      <div
        role="tablist"
        aria-label="Filter themes by culture"
        className="mb-4 flex gap-2 overflow-x-auto pb-2 sm:justify-center"
      >
        {activeTabs.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(f.id)}
              className="relative min-h-[44px] shrink-0 touch-manipulation rounded-full px-5 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors"
              style={{
                color: active ? '#FAF6F0' : 'var(--portal-ink-muted)',
              }}
            >
              {active && (
                <motion.span
                  layoutId="culture-tab-pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="absolute inset-0 -z-0 rounded-full border"
                  style={{
                    backgroundColor: '#0B0B0C',
                    borderColor: 'rgba(200, 162, 74, 0.72)',
                  }}
                />
              )}
              <span className="relative z-10">{f.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tier filter pills + live count */}
      <div className="mb-8 flex flex-wrap items-center justify-center gap-2">
        {(['all', 'free', 'classic', 'royal'] as const).map((tier) => {
          const active = tierFilter === tier;
          return (
            <button
              key={tier}
              type="button"
              onClick={() => setTierFilter(tier)}
              className="min-h-[44px] touch-manipulation rounded-full border px-4 text-[10px] font-medium uppercase tracking-[0.14em] transition-colors"
              style={{
                borderColor: active ? '#C8A24A' : 'var(--portal-border)',
                backgroundColor: active ? '#C8A24A' : 'transparent',
                color: active ? '#0B0B0C' : 'var(--portal-ink-muted)',
              }}
            >
              {tier === 'all' ? `All Tiers (${THEME_REGISTRY.length})` : tier}
            </button>
          );
        })}
        <span className="ms-2 text-[11px] tabular-nums" style={{ color: 'var(--portal-ink-muted)' }}>
          Showing {filtered.length}
        </span>
      </div>

      {/* Elevated 9:16 illustrated theme cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((theme) => {
          const preview = getPreviewImage(theme);
          const demoSlug = SHOWCASE_DEMO_BY_THEME_ID[theme.id]?.slug ?? theme.id;
          return (
            <article
              key={theme.id}
              className="group flex flex-col overflow-hidden rounded-2xl border shadow-sm transition-transform duration-300 hover:-translate-y-1"
              style={{
                borderColor: 'var(--portal-border)',
                backgroundColor: 'var(--portal-surface)',
              }}
            >
              <Link
                href={`/demo/${demoSlug}`}
                className={`relative block ${aspectClass} w-full overflow-hidden`}
                style={{ backgroundColor: theme.palette.doorPrimary }}
              >
                {preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={preview}
                    alt={`${theme.name} preview`}
                    loading="lazy"
                    className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                      !theme.artAssets.doorsImage &&
                      !theme.artAssets.curtainsImage &&
                      !theme.artAssets.backdropImage
                        ? 'opacity-35 mix-blend-soft-light'
                        : ''
                    }`}
                  />
                ) : (
                  <div className="h-full w-full" style={{ backgroundColor: theme.palette.surface }} />
                )}

                {galleryConfig.showTierBadges && (
                  <div className="absolute end-3 top-3 z-10">
                    <TierBadge tier={theme.requiredTier} />
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 text-start text-[#FAF6F0]">
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#F2D88F]">
                    {theme.motifLabel}
                  </p>
                  <h3 className="font-serif text-2xl font-medium">{theme.name}</h3>
                </div>
              </Link>

              <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                <p className="text-xs leading-relaxed" style={{ color: 'var(--portal-ink-muted)' }}>
                  {theme.subtitle}
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={`/demo/${demoSlug}`}
                    className="zari-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border px-3 text-[10px] font-medium uppercase tracking-[0.14em]"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Live Demo
                  </Link>
                  <ShimmerButton
                    href={`/create?theme=${theme.id}`}
                    cta={ctaConfig}
                    className="px-3 text-[10px]"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Use Theme
                  </ShimmerButton>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
