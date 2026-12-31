'use client';

import Link from 'next/link';
import { DEFAULT_PORTAL_UI_CONFIG, type PortalUiConfig } from '@/lib/config/uiConfig';
import type { LocaleCode } from '@/lib/i18n';
import { PortalThemeToggle } from '@/components/providers/ThemeProvider';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { ZariBrandMark } from '@/components/ui/ZariBrandMark';
import { AccountMenu } from '@/components/auth/AccountMenu';

interface PortalHeaderProps {
  uiConfig?: PortalUiConfig;
  locale?: LocaleCode;
  onLocaleChange?: (next: LocaleCode) => void;
  showNavLinks?: boolean;
}

/**
 * Config-driven sticky glassmorphic portal header featuring the Always-Obsidian
 * Zari medallion, hairline antique-gold bottom rule, language pill & theme toggle.
 */
export function PortalHeader({
  uiConfig = DEFAULT_PORTAL_UI_CONFIG,
  locale,
  onLocaleChange,
  showNavLinks = true,
}: PortalHeaderProps) {
  const { brand, header } = uiConfig;

  return (
    <header
      className={`${header.sticky ? 'sticky top-0 z-30' : 'relative z-20'} border-b px-4 py-3 backdrop-blur-md sm:px-8`}
      style={{
        borderColor: 'var(--portal-border)',
        backgroundColor: 'color-mix(in srgb, var(--portal-bg) 86%, transparent)',
      }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <Link href="/" className="inline-flex min-h-[44px] items-center gap-2.5">
          <ZariBrandMark brand={brand} variant="compact" />
          <span
            className="font-serif text-lg font-medium tracking-[0.22em]"
            style={{ color: 'var(--portal-accent-strong)' }}
          >
            {brand.name.toUpperCase()}
          </span>
        </Link>

        {showNavLinks && header.navItems.length > 0 && (
          <nav aria-label="Portal navigation" className="hidden items-center gap-6 md:flex">
            {header.navItems.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="text-[11px] font-medium uppercase tracking-[0.18em] transition-opacity hover:opacity-100"
                style={{ color: 'var(--portal-ink-muted)' }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-2">
          {header.showLanguageSwitcher && (
            <LanguageSwitcher
              value={locale}
              onChange={onLocaleChange}
              tone="dark"
            />
          )}
          {header.showThemeToggle && <PortalThemeToggle />}
          <AccountMenu />
        </div>
      </div>
    </header>
  );
}
