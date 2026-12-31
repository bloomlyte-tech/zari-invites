'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Crown, Eye, Sparkles } from 'lucide-react';
import { THEME_REGISTRY, type TemplateTier, type ThemeConfig } from '@/lib/themes/registry';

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

type FilterId =
  | 'all'
  | 'hindu'
  | 'islamic'
  | 'christian'
  | 'sikh'
  | 'jain-buddhist'
  | 'milestones';

const FILTERS: Array<{ id: FilterId; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'hindu', label: 'Hindu' },
  { id: 'islamic', label: 'Islamic' },
  { id: 'christian', label: 'Christian' },
  { id: 'sikh', label: 'Sikh' },
  { id: 'jain-buddhist', label: 'Jain & Buddhist' },
  { id: 'milestones', label: 'Milestones' },
];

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

export function LandingGallery() {
  const [filter, setFilter] = useState<FilterId>('all');
  const filtered = THEME_REGISTRY.filter((t) => matchesFilter(t, filter));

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

      {/* Horizontal scrollable culture filter pills */}
      <div
        role="tablist"
        aria-label="Filter themes by culture"
        className="mb-8 flex gap-2 overflow-x-auto pb-2 sm:justify-center"
      >
        {FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(f.id)}
              className={`min-h-[44px] shrink-0 touch-manipulation rounded-full border px-5 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
                active ? 'zari-btn-primary' : 'zari-btn-secondary'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Mobile-aspect illustrated theme cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((theme) => {
          const preview = getPreviewImage(theme);
          return (
            <article
              key={theme.id}
              className="flex flex-col overflow-hidden rounded-2xl border shadow-sm transition-transform duration-300 hover:-translate-y-1"
              style={{
                borderColor: 'var(--portal-border)',
                backgroundColor: 'var(--portal-surface)',
              }}
            >
              <Link href={`/demo/${theme.id}`} className="relative block aspect-[9/12] w-full overflow-hidden" style={{ backgroundColor: theme.palette.doorPrimary }}>
                {preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={preview}
                    alt={`${theme.name} preview`}
                    loading="lazy"
                    className={`h-full w-full object-cover transition-transform duration-500 hover:scale-105 ${
                      !theme.artAssets.doorsImage && !theme.artAssets.curtainsImage && !theme.artAssets.backdropImage
                        ? 'opacity-35 mix-blend-soft-light'
                        : ''
                    }`}
                  />
                ) : (
                  <div className="h-full w-full" style={{ backgroundColor: theme.palette.surface }} />
                )}
                <div className="absolute end-3 top-3 z-10">
                  <TierBadge tier={theme.requiredTier} />
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-4 text-start text-[#FAF6F0]">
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
                    href={`/demo/${theme.id}`}
                    className="zari-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border px-3 text-[10px] font-medium uppercase tracking-[0.14em]"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Live Demo
                  </Link>
                  <Link
                    href={`/create?theme=${theme.id}`}
                    className="zari-btn-primary inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border px-3 text-[10px] font-medium uppercase tracking-[0.14em]"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Use Theme
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
