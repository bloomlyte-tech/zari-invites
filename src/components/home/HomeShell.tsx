'use client';

import { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { type TranslationKey } from '@/lib/i18n';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { DEFAULT_PORTAL_UI_CONFIG, type PortalUiConfig } from '@/lib/config/uiConfig';
import { PortalHeader } from '@/components/ui/PortalHeader';
import { ZariBrandMark } from '@/components/ui/ZariBrandMark';
import { ShimmerButton } from '@/components/ui/ShimmerButton';
import { LandingGallery } from '@/components/home/LandingGallery';
import { SHOWCASE_DEMOS } from '@/lib/demos/showcase-demos';
import { THEME_REGISTRY } from '@/lib/themes/registry';

interface HomeShellProps {
  uiConfig?: PortalUiConfig;
}

const TAGLINE_KEYS: readonly TranslationKey[] = [
  'tagline1',
  'tagline2',
  'tagline3',
  'tagline4',
  'tagline5',
  'tagline6',
  'tagline7',
  'tagline8',
  'tagline9',
  'tagline10',
];

const TAGLINE_STORAGE_KEY = 'zari_tagline_idx';
let cachedVisitTaglineIdx: number | null = null;

function subscribeNoop() {
  return () => {};
}

function getVisitTaglineIndex(): number {
  if (cachedVisitTaglineIdx !== null) return cachedVisitTaglineIdx;
  try {
    const raw = window.localStorage.getItem(TAGLINE_STORAGE_KEY);
    const prev = raw !== null ? Number.parseInt(raw, 10) : -1;
    const next = Number.isFinite(prev) && prev >= 0 ? (prev + 1) % TAGLINE_KEYS.length : 0;
    window.localStorage.setItem(TAGLINE_STORAGE_KEY, String(next));
    cachedVisitTaglineIdx = next;
    return next;
  } catch {
    cachedVisitTaglineIdx = 0;
    return 0;
  }
}

export function HomeShell({ uiConfig = DEFAULT_PORTAL_UI_CONFIG }: HomeShellProps) {
  const { dict, dir, t } = useLanguage();
  const { brand, cta, hero, gallery } = uiConfig;
  const taglineIdx = useSyncExternalStore(subscribeNoop, getVisitTaglineIndex, () => 0);

  const lookupLabel = (key: string): string => {
    const k = key as TranslationKey;
    return k in dict ? dict[k] : key;
  };

  return (
    <div
      dir="ltr"
      className="min-h-[100dvh] bg-[#0B0B0C] text-[#FAF6F0]"
    >
      <PortalHeader uiConfig={uiConfig} />

      {/* Above-the-fold Luxury Hero — burgundy plaque flows directly into rotating tagline */}
      <section className="relative flex flex-col items-center justify-center px-5 pb-10 pt-10 text-center sm:pt-14">
        <div className="flex w-full max-w-2xl flex-col items-center gap-4">
          <ZariBrandMark brand={brand} variant="hero" />

          <h1
            dir={dir}
            className="flex min-h-[3.2em] items-center justify-center font-serif text-3xl font-medium leading-[1.15] tracking-wide text-[#FAF6F0] transition-opacity duration-500 sm:min-h-[2.4em] sm:text-5xl"
          >
            {t(TAGLINE_KEYS[taglineIdx])}
          </h1>

          <p dir={dir} className="max-w-xl text-sm leading-relaxed text-[#FAF6F0]/72">
            {t('heroSubtitle').replace(/\b\d+\b/, String(THEME_REGISTRY.length))}
          </p>

          <nav
            aria-label="Primary actions"
            className="flex flex-wrap items-center justify-center gap-2.5 pt-1"
          >
            {hero.actions.map((action) =>
              action.variant === 'obsidian-shimmer' ? (
                <ShimmerButton key={action.id} href={action.href} cta={cta}>
                  {lookupLabel(action.labelKey)}
                </ShimmerButton>
              ) : (
                <a
                  key={action.id}
                  href={action.href}
                  className="zari-btn-secondary inline-flex min-h-[44px] items-center justify-center rounded-full border px-5 text-[11px] font-medium uppercase tracking-[0.16em] transition-transform duration-150 active:scale-[0.98]"
                >
                  {lookupLabel(action.labelKey)}
                </a>
              )
            )}
          </nav>
        </div>
      </section>

      {/* Compact "Try a Live Demo" Strip (aesthetic city labels — religion-free) */}
      <section aria-label="Try a live demo" className="mx-auto w-full max-w-6xl px-4 pb-4 sm:px-8">
        <div className="mb-2.5 text-center">
          <span
            className="text-[10px] font-semibold uppercase tracking-[0.24em]"
            style={{ color: 'var(--portal-accent)' }}
          >
            {lookupLabel('tryLiveDemo')}
          </span>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:justify-center">
          {SHOWCASE_DEMOS.map((demo) => (
            <Link
              key={demo.slug}
              href={`/demo/${demo.slug}`}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-[#C8A24A]/40 bg-[#141311] px-4 text-[11px] font-medium text-[#FAF6F0] transition-colors hover:border-[#F2D88F]"
            >
              <span className="text-[#C8A24A]">{demo.city}</span>
              <span className="opacity-40">·</span>
              <span>{demo.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Compact 2-Column Aesthetic Gallery */}
      <LandingGallery galleryConfig={gallery} ctaConfig={cta} />

      <footer
        className="border-t px-6 py-8 text-center text-[10px] uppercase tracking-[0.2em]"
        style={{ borderColor: 'var(--portal-border)', color: 'var(--portal-ink-muted)' }}
      >
        {brand.parentCompany} · zari.bloomlite.com · {brand.instagramHandle}
      </footer>
    </div>
  );
}
