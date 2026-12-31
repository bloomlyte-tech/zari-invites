'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { PortalThemeToggle } from '@/components/providers/ThemeProvider';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { getDictionary, type LocaleCode } from '@/lib/i18n';
import { LandingGallery } from '@/components/home/LandingGallery';

export function HomeShell() {
  const [locale, setLocale] = useState<LocaleCode>('en');
  const dict = getDictionary(locale);

  return (
    <div
      dir={locale === 'ur' ? 'rtl' : 'ltr'}
      className="min-h-[100dvh] transition-colors"
      style={{ backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
    >
      {/* Top Portal Bar */}
      <header
        className="sticky top-0 z-30 flex items-center justify-between border-b px-4 py-3 backdrop-blur-md sm:px-8"
        style={{
          borderColor: 'var(--portal-border)',
          backgroundColor: 'color-mix(in srgb, var(--portal-bg) 88%, transparent)',
        }}
      >
        <Link href="/" className="inline-flex min-h-[44px] items-center gap-2.5">
          <Image
            src="/brand/zari-logo-black.svg"
            alt="Zari"
            width={34}
            height={34}
            unoptimized
            className="zari-logo-for-dark h-8 w-8 rounded-md"
          />
          <Image
            src="/brand/zari-logo-light.svg"
            alt="Zari"
            width={34}
            height={34}
            unoptimized
            className="zari-logo-for-light h-8 w-8"
          />
          <span
            className="font-serif text-lg font-medium tracking-[0.2em]"
            style={{ color: 'var(--portal-accent-strong)' }}
          >
            ZARI
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <LanguageSwitcher value={locale} onChange={setLocale} tone="dark" className="hidden sm:inline-block" />
          <PortalThemeToggle />
        </div>
      </header>

      {/* Above-the-fold Luxury Hero */}
      <section className="relative flex flex-col items-center justify-center px-6 pb-12 pt-10 text-center sm:pt-14">
        <div className="flex w-full max-w-2xl flex-col items-center gap-6">
          <div className="relative flex items-center justify-center">
            <Image
              src="/brand/zari-logo-black.svg"
              alt="Zari — Bloomlite Technologies"
              width={260}
              height={260}
              priority
              unoptimized
              className="zari-logo-for-dark h-auto w-52 select-none rounded-2xl sm:w-64"
            />
            <Image
              src="/brand/zari-logo-light.svg"
              alt="Zari — Bloomlite Technologies"
              width={260}
              height={260}
              priority
              unoptimized
              className="zari-logo-for-light h-auto w-52 select-none sm:w-64"
            />
          </div>

          <h1
            className="font-serif text-2xl font-medium tracking-wide sm:text-4xl"
            style={{ color: 'var(--portal-accent-strong)' }}
          >
            Interactive Digital Invitations Crafted for Every Culture
          </h1>

          <nav
            aria-label="Primary actions"
            className="flex flex-wrap items-center justify-center gap-3 pt-1"
          >
            <a
              href="#themes"
              className="zari-btn-secondary inline-flex min-h-[44px] items-center justify-center rounded-full border px-6 text-[11px] font-medium uppercase tracking-[0.16em]"
            >
              Explore Themes
            </a>
            <Link
              href="/plans"
              className="zari-btn-secondary inline-flex min-h-[44px] items-center justify-center rounded-full border px-6 text-[11px] font-medium uppercase tracking-[0.16em]"
            >
              View Plans
            </Link>
            <Link
              href="/create"
              className="zari-btn-primary inline-flex min-h-[44px] items-center justify-center rounded-full border px-6 text-[11px] font-medium uppercase tracking-[0.16em]"
            >
              {dict.createInvitation}
            </Link>
          </nav>

          {/* Mobile language switcher */}
          <div className="sm:hidden">
            <LanguageSwitcher value={locale} onChange={setLocale} tone="dark" />
          </div>
        </div>
      </section>

      {/* Filterable Theme Gallery */}
      <LandingGallery />

      <footer
        className="border-t px-6 py-8 text-center text-[10px] uppercase tracking-[0.2em]"
        style={{ borderColor: 'var(--portal-border)', color: 'var(--portal-ink-muted)' }}
      >
        Bloomlite Technologies · zari.bloomlite.com · @zari_invites
      </footer>
    </div>
  );
}
