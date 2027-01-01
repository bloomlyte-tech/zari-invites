'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Cookie, Instagram, Mail, MessageCircle, X } from 'lucide-react';
import { ZariBrandMark } from '@/components/ui/ZariBrandMark';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { SUPPORTED_LOCALES, type LocaleCode } from '@/lib/i18n';
import type { CurrencyCode } from '@/types/invitation';

const CURRENCIES: CurrencyCode[] = ['INR', 'USD', 'AED', 'GBP'];
const OPTIONAL_STORAGE_KEYS = [
  'zari_tagline_idx',
  'zari_lang',
  'zari_currency',
  'zari_splash_seen',
  'zari_create_autosave_v1',
];

/**
 * Registered Business Address Placeholder — replace with verified legal entity
 * address prior to formal commercial filing.
 */
const ENTITY_CREDIT = 'A product of Bloomlite Technologies';

export function SiteFooter() {
  const { lang, setLang, t } = useLanguage();
  const [currency, setCurrency] = useState<CurrencyCode>(() => {
    if (typeof window === 'undefined') return 'INR';
    try {
      const saved = window.localStorage.getItem('zari_currency') as CurrencyCode | null;
      return saved && CURRENCIES.includes(saved) ? saved : 'INR';
    } catch {
      return 'INR';
    }
  });
  const [cookieModalOpen, setCookieModalOpen] = useState(false);
  const [clearedToast, setClearedToast] = useState(false);

  const handleCurrencyChange = (next: CurrencyCode) => {
    setCurrency(next);
    try {
      window.localStorage.setItem('zari_currency', next);
    } catch {
      // ignore storage errors
    }
  };

  const handleClearOptionalStorage = () => {
    try {
      OPTIONAL_STORAGE_KEYS.forEach((k) => window.localStorage.removeItem(k));
      window.sessionStorage.removeItem('zari_splash_seen');
    } catch {
      // ignore storage errors
    }
    setClearedToast(true);
    window.setTimeout(() => setClearedToast(false), 2600);
  };

  return (
    <footer
      dir="ltr"
      className="border-t px-5 pb-8 pt-12 transition-colors sm:px-8"
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor: 'var(--bg-canvas)',
        color: 'var(--text-primary)',
      }}
    >
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 md:gap-8">
        {/* Col 1: Brand & Contact */}
        <div className="col-span-2 flex flex-col gap-3 sm:col-span-1">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <ZariBrandMark variant="compact" />
            <span className="font-serif text-lg font-medium tracking-[0.24em]" style={{ color: 'var(--portal-accent-strong)' }}>
              ZARI
            </span>
          </Link>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{ENTITY_CREDIT}</p>
          <div className="flex flex-col gap-2 pt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <a
              href="mailto:support@zari.bloomlite.com"
              className="inline-flex items-center gap-2 transition-colors hover:opacity-80"
            >
              <Mail className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent-gold)' }} aria-hidden="true" />
              <span className="break-all">support@zari.bloomlite.com</span>
            </a>
            <a
              href="https://instagram.com/zari_invites"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 transition-colors hover:opacity-80"
            >
              <Instagram className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent-gold)' }} aria-hidden="true" />
              <span>@zari_invites</span>
            </a>
          </div>
        </div>

        {/* Col 2: Explore & Support */}
        <div className="flex flex-col gap-2.5">
          <h3 className="text-[10px] font-semibold uppercase tracking-[0.22em]" style={{ color: 'var(--accent-gold)' }}>
            {t('footerExplore')}
          </h3>
          <ul className="flex flex-col gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <li><Link href="/themes" className="hover:opacity-80">{t('footerThemes')}</Link></li>
            <li><Link href="/demo" className="hover:opacity-80">{t('footerLiveDemos')}</Link></li>
            <li><Link href="/plans" className="hover:opacity-80">{t('footerPricing')}</Link></li>
            <li><Link href="/create" className="hover:opacity-80">{t('createInvitation')}</Link></li>
            <li><Link href="/concierge" className="hover:opacity-80">{t('footerConcierge')}</Link></li>
            <li>
              <a
                href="mailto:support@zari.bloomlite.com?subject=Zari%20Support"
                className="inline-flex items-center gap-1.5 hover:opacity-80"
              >
                <MessageCircle className="h-3 w-3" style={{ color: 'var(--accent-gold)' }} aria-hidden="true" />
                <span>{t('footerSupport')}</span>
              </a>
            </li>
          </ul>
        </div>

        {/* Col 3: Legal & Policies */}
        <div className="flex flex-col gap-2.5">
          <h3 className="text-[10px] font-semibold uppercase tracking-[0.22em]" style={{ color: 'var(--accent-gold)' }}>
            {t('footerLegal')}
          </h3>
          <ul className="flex flex-col gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <li><Link href="/legal/terms" className="hover:opacity-80">{t('legalTerms')}</Link></li>
            <li><Link href="/legal/privacy" className="hover:opacity-80">{t('legalPrivacy')}</Link></li>
            <li><Link href="/legal/refunds" className="hover:opacity-80">{t('legalRefunds')}</Link></li>
            <li><Link href="/legal/cookies" className="hover:opacity-80">{t('legalCookies')}</Link></li>
            <li><Link href="/legal/copyright" className="hover:opacity-80">{t('legalCopyright')}</Link></li>
          </ul>
        </div>

        {/* Col 4: Compliance & Locale */}
        <div className="col-span-2 flex flex-col gap-2.5 sm:col-span-1">
          <h3 className="text-[10px] font-semibold uppercase tracking-[0.22em]" style={{ color: 'var(--accent-gold)' }}>
            {t('footerCompliance')}
          </h3>
          <ul className="flex flex-col gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <li><Link href="/legal/data-rights" className="hover:opacity-80">{t('legalDataRights')}</Link></li>
            <li><Link href="/legal/accessibility" className="hover:opacity-80">{t('legalAccessibility')}</Link></li>
            <li>
              <button
                type="button"
                onClick={() => setCookieModalOpen(true)}
                className="inline-flex items-center gap-1.5 text-start hover:opacity-80"
              >
                <Cookie className="h-3.5 w-3.5" style={{ color: 'var(--accent-gold)' }} aria-hidden="true" />
                <span>{t('cookiePreferences')}</span>
              </button>
            </li>
          </ul>

          {/* Compact Language Mirror */}
          <div className="flex flex-wrap gap-1 pt-2" role="group" aria-label="Footer language">
            {SUPPORTED_LOCALES.map((loc) => {
              const active = lang === loc.code;
              return (
                <button
                  key={loc.code}
                  type="button"
                  onClick={() => setLang(loc.code as LocaleCode)}
                  className="min-h-[30px] rounded-full border px-2 text-[9px] font-semibold uppercase tracking-[0.1em] transition-colors"
                  style={{
                    borderColor: active ? 'var(--accent-gold)' : 'var(--border-subtle)',
                    backgroundColor: active ? 'var(--accent-gold)' : 'transparent',
                    color: active ? '#FAF7F2' : 'var(--text-secondary)',
                  }}
                >
                  {loc.code.toUpperCase()}
                </button>
              );
            })}
          </div>

          {/* Compact Currency Mirror */}
          <div className="flex flex-wrap gap-1 pt-0.5" role="group" aria-label="Footer currency">
            {CURRENCIES.map((cur) => {
              const active = currency === cur;
              return (
                <button
                  key={cur}
                  type="button"
                  onClick={() => handleCurrencyChange(cur)}
                  className="min-h-[30px] rounded-full border px-2 text-[9px] font-semibold uppercase tracking-[0.1em] transition-colors"
                  style={{
                    borderColor: active ? 'var(--accent-gold)' : 'var(--border-subtle)',
                    backgroundColor: active ? 'var(--bg-surface)' : 'transparent',
                    color: active ? 'var(--portal-accent-strong)' : 'var(--text-secondary)',
                  }}
                >
                  {cur}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Legal Micro-Bar */}
      <div
        className="mx-auto mt-10 flex max-w-6xl flex-col items-center justify-between gap-2 border-t pt-6 text-center text-[10px] tracking-[0.12em] sm:flex-row sm:text-start"
        style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
      >
        <p>© 2026 Bloomlite Technologies. All rights reserved.</p>
        <p className="font-serif text-xs italic tracking-[0.06em]" style={{ color: 'var(--accent-gold)' }}>
          Every Celebration, Woven in Gold.
        </p>
      </div>

      {/* Lightweight Cookie Preferences Modal */}
      {cookieModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Cookie Preferences"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="relative w-full max-w-md rounded-2xl border border-[#C8A24A]/55 bg-[#121110] p-6 text-[#FAF6F0] shadow-2xl">
            <button
              type="button"
              onClick={() => setCookieModalOpen(false)}
              aria-label="Close"
              className="absolute end-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-stone-300 hover:text-[#F2D88F]"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="font-serif text-2xl font-medium text-[#F2D88F]">
              {t('cookiePreferences')}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-stone-300">
              Essential storage keeps Google Sign-In and your PWA offline screen working. Optional browser keys store your preferred language, currency, tagline index, and unsaved draft backups locally on this device only.
            </p>

            <div className="mt-4 flex flex-col gap-2 text-xs">
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0B0B0C] px-3.5 py-2.5">
                <span>Essential Auth &amp; Security</span>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-300">
                  <Check className="h-3 w-3" /> Always On
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0B0B0C] px-3.5 py-2.5">
                <span>Optional Local Preferences</span>
                <span className="text-[10px] uppercase tracking-[0.12em] text-[#C8A24A]">
                  Device Only
                </span>
              </div>
            </div>

            {clearedToast && (
              <p className="mt-3 text-xs text-emerald-300">
                Optional local preferences cleared.
              </p>
            )}

            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleClearOptionalStorage}
                className="min-h-[42px] flex-1 rounded-full border border-red-400/45 px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-red-200 hover:bg-red-500/10"
              >
                Clear Optional Data
              </button>
              <button
                type="button"
                onClick={() => setCookieModalOpen(false)}
                className="min-h-[42px] flex-1 rounded-full bg-[#C8A24A] px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0B0B0C]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
