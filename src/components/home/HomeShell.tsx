'use client';

import Link from 'next/link';
import { type TranslationKey } from '@/lib/i18n';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { DEFAULT_PORTAL_UI_CONFIG, type PortalUiConfig } from '@/lib/config/uiConfig';
import { THEME_REGISTRY } from '@/lib/themes/registry';
import { PortalHeader } from '@/components/ui/PortalHeader';
import { ZariBrandMark } from '@/components/ui/ZariBrandMark';
import { ShimmerButton } from '@/components/ui/ShimmerButton';
import { LandingGallery } from '@/components/home/LandingGallery';
import { SHOWCASE_DEMOS } from '@/lib/demos/showcase-demos';

interface HomeShellProps {
  uiConfig?: PortalUiConfig;
}

export function HomeShell({ uiConfig = DEFAULT_PORTAL_UI_CONFIG }: HomeShellProps) {
  const { lang: locale, setLang: setLocale, dict, dir } = useLanguage();
  const { brand, cta, hero, gallery } = uiConfig;

  const lookupLabel = (key: string): string => {
    const k = key as TranslationKey;
    return k in dict ? dict[k] : key;
  };

  // Ensure hero subtitle always reflects the live catalog count
  const heroSubtitle = hero.subtitle.includes('18 illustrated')
    ? `${THEME_REGISTRY.length} handcrafted interactive editions with tactile opening rituals, RTL multi-script & instant WhatsApp sharing.`
    : hero.subtitle;

  return (
    <div
      dir={dir}
      className="min-h-[100dvh] bg-[#0B0B0C] text-[#FAF6F0]"
    >
      <PortalHeader uiConfig={uiConfig} locale={locale} onLocaleChange={setLocale} />

      {/* Above-the-fold Luxury Hero */}
      <section className="relative flex flex-col items-center justify-center px-5 pb-10 pt-10 text-center sm:pt-14">
        <div className="flex w-full max-w-2xl flex-col items-center gap-5">
          <ZariBrandMark brand={brand} variant="hero" />

          <p
            className="text-[11px] font-medium uppercase tracking-[0.26em]"
            style={{ color: 'var(--portal-accent)' }}
          >
            {hero.eyebrow}
          </p>

          <h1 className="font-serif text-3xl font-medium tracking-wide text-[#FAF6F0] sm:text-5xl">
            {lookupLabel(hero.headlineKey)}
          </h1>

          {heroSubtitle && (
            <p className="max-w-xl text-sm leading-relaxed text-[#FAF6F0]/72">
              {heroSubtitle}
            </p>
          )}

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
