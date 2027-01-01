'use client';

import Link from 'next/link';
import { DEFAULT_PORTAL_UI_CONFIG, type PortalUiConfig } from '@/lib/config/uiConfig';
import type { LocaleCode } from '@/lib/i18n';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { ZariBrandMark } from '@/components/ui/ZariBrandMark';
import { AccountMenu } from '@/components/auth/AccountMenu';
import { PortalThemeToggle, usePortalTheme } from '@/components/providers/ThemeProvider';

interface PortalHeaderProps {
  uiConfig?: PortalUiConfig;
  locale?: LocaleCode;
  onLocaleChange?: (next: LocaleCode) => void;
  showNavLinks?: boolean;
}

/**
 * Single-row theme-aware sticky header (CR-42A):
 * Left: [Burgundy Logo + ZARI] · Right: [Sun/Moon] + [EN] + [Sign In / Avatar].
 */
export function PortalHeader({
  uiConfig = DEFAULT_PORTAL_UI_CONFIG,
  locale,
  onLocaleChange,
  showNavLinks = true,
}: PortalHeaderProps) {
  const { brand, header } = uiConfig;
  const { theme } = usePortalTheme();

  return (
    <header
      dir="ltr"
      className={`${header.sticky ? 'sticky top-0 z-30' : 'relative z-20'} border-b px-3.5 py-2.5 backdrop-blur-md transition-colors sm:px-8`}
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor:
          theme === 'light'
            ? 'rgba(250, 247, 242, 0.90)'
            : 'rgba(11, 11, 12, 0.88)',
      }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2">
        <Link href="/" className="inline-flex min-h-[44px] shrink-0 items-center gap-2">
          <ZariBrandMark brand={brand} variant="compact" />
          <span
            className="font-serif text-lg font-medium tracking-[0.24em]"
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
                className="text-[11px] font-medium uppercase tracking-[0.18em] transition-colors hover:opacity-100"
                style={{ color: 'var(--text-secondary)' }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <PortalThemeToggle />
          {header.showLanguageSwitcher && (
            <LanguageSwitcher
              value={locale}
              onChange={onLocaleChange}
              tone={theme}
            />
          )}
          <AccountMenu />
        </div>
      </div>
    </header>
  );
}
