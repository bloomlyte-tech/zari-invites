'use client';

import { useState } from 'react';
import { getDictionary, type LocaleCode, type TranslationKey } from '@/lib/i18n';
import { DEFAULT_PORTAL_UI_CONFIG, type PortalUiConfig } from '@/lib/config/uiConfig';
import { PortalHeader } from '@/components/ui/PortalHeader';
import { ZariBrandMark } from '@/components/ui/ZariBrandMark';
import { ShimmerButton } from '@/components/ui/ShimmerButton';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { LandingGallery } from '@/components/home/LandingGallery';

interface HomeShellProps {
  uiConfig?: PortalUiConfig;
}

export function HomeShell({ uiConfig = DEFAULT_PORTAL_UI_CONFIG }: HomeShellProps) {
  const [locale, setLocale] = useState<LocaleCode>('en');
  const dict = getDictionary(locale);
  const { brand, cta, hero, gallery } = uiConfig;

  const lookupLabel = (key: string): string => {
    const k = key as TranslationKey;
    return k in dict ? dict[k] : key;
  };

  return (
    <div
      dir={locale === 'ur' ? 'rtl' : 'ltr'}
      className="min-h-[100dvh] transition-colors"
      style={{ backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
    >
      <PortalHeader uiConfig={uiConfig} locale={locale} onLocaleChange={setLocale} />

      {/* Above-the-fold Luxury Hero */}
      <section className="relative flex flex-col items-center justify-center px-6 pb-14 pt-12 text-center sm:pt-16">
        <div className="flex w-full max-w-2xl flex-col items-center gap-6">
          <ZariBrandMark brand={brand} variant="hero" />

          <p
            className="text-[11px] font-medium uppercase tracking-[0.26em]"
            style={{ color: 'var(--portal-accent)' }}
          >
            {hero.eyebrow}
          </p>

          <h1
            className="font-serif text-3xl font-medium tracking-wide sm:text-5xl"
            style={{ color: 'var(--portal-ink)' }}
          >
            {lookupLabel(hero.headlineKey)}
          </h1>

          {hero.subtitle && (
            <p
              className="max-w-xl text-sm leading-relaxed"
              style={{ color: 'var(--portal-ink-muted)' }}
            >
              {hero.subtitle}
            </p>
          )}

          <nav
            aria-label="Primary actions"
            className="flex flex-wrap items-center justify-center gap-3 pt-2"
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
                  className="zari-btn-secondary inline-flex min-h-[44px] items-center justify-center rounded-full border px-6 text-[11px] font-medium uppercase tracking-[0.16em] transition-transform duration-150 active:scale-[0.98]"
                >
                  {lookupLabel(action.labelKey)}
                </a>
              )
            )}
          </nav>

          {/* Mobile language switcher */}
          <div className="sm:hidden">
            <LanguageSwitcher value={locale} onChange={setLocale} tone="dark" />
          </div>
        </div>
      </section>

      {/* Config-driven Filterable Theme Gallery */}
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
