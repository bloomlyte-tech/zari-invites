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
      className="border-t border-[#C8A24A]/25 bg-[#0B0B0C] px-5 pb-8 pt-12 text-[#FAF6F0] sm:px-8"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 md:gap-8">
        {/* Col 1: Brand & Contact */}
        <div className="col-span-2 flex flex-col gap-3 sm:col-span-1">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <ZariBrandMark variant="compact" />
            <span className="font-serif text-lg font-medium tracking-[0.24em] text-[#F2D88F]">
              ZARI
            </span>
          </Link>
          <p className="text-xs leading-relaxed text-[#FAF6F0]/72">{ENTITY_CREDIT}</p>
          <div className="flex flex-col gap-2 pt-1 text-xs text-[#FAF6F0]/75">
            <a
              href="mailto:support@zari.bloomlite.com"
              className="inline-flex items-center gap-2 transition-colors hover:text-[#F2D88F]"
            >
              <Mail className="h-3.5 w-3.5 shrink-0 text-[#C8A24A]" aria-hidden="true" />
              <span className="break-all">support@zari.bloomlite.com</span>
            </a>
            <a
              href="https://instagram.com/zari_invites"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 transition-colors hover:text-[#F2D88F]"
            >
              <Instagram className="h-3.5 w-3.5 shrink-0 text-[#C8A24A]" aria-hidden="true" />
              <span>@zari_invites</span>
            </a>
          </div>
        </div>

        {/* Col 2: Explore & Support */}
        <div className="flex flex-col gap-2.5">
          <h3 className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C8A24A]">
            {t('footerExplore')}
          </h3>
          <ul className="flex flex-col gap-2 text-xs text-[#FAF6F0]/75">
            <li><Link href="/themes" className="hover:text-[#F2D88F]">{t('footerThemes')}</Link></li>
            <li><Link href="/demo" className="hover:text-[#F2D88F]">{t('footerLiveDemos')}</Link></li>
            <li><Link href="/plans" className="hover:text-[#F2D88F]">{t('footerPricing')}</Link></li>
            <li><Link href="/create" className="hover:text-[#F2D88F]">{t('createInvitation')}</Link></li>
            <li><Link href="/concierge" className="hover:text-[#F2D88F]">{t('footerConcierge')}</Link></li>
            <li>
              <a
                href="mailto:support@zari.bloomlite.com?subject=Zari%20Support"
                className="inline-flex items-center gap-1.5 hover:text-[#F2D88F]"
              >
                <MessageCircle className="h-3 w-3 text-[#C8A24A]" aria-hidden="true" />
                <span>{t('footerSupport')}</span>
              </a>
            </li>
          </ul>
        </div>

        {/* Col 3: Legal & Policies */}
        <div className="flex flex-col gap-2.5">
          <h3 className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C8A24A]">
            {t('footerLegal')}
          </h3>
          <ul className="flex flex-col gap-2 text-xs text-[#FAF6F0]/75">
            <li><Link href="/legal/terms" className="hover:text-[#F2D88F]">{t('legalTerms')}</Link></li>
            <li><Link href="/legal/privacy" className="hover:text-[#F2D88F]">{t('legalPrivacy')}</Link></li>
            <li><Link href="/legal/refunds" className="hover:text-[#F2D88F]">{t('legalRefunds')}</Link></li>
            <li><Link href="/legal/cookies" className="hover:text-[#F2D88F]">{t('legalCookies')}</Link></li>
            <li><Link href="/legal/copyright" className="hover:text-[#F2D88F]">{t('legalCopyright')}</Link></li>
          </ul>
        </div>

        {/* Col 4: Compliance & Locale */}
        <div className="col-span-2 flex flex-col gap-2.5 sm:col-span-1">
          <h3 className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C8A24A]">
            {t('footerCompliance')}
          </h3>
          <ul className="flex flex-col gap-2 text-xs text-[#FAF6F0]/75">
            <li><Link href="/legal/data-rights" className="hover:text-[#F2D88F]">{t('legalDataRights')}</Link></li>
            <li><Link href="/legal/accessibility" className="hover:text-[#F2D88F]">{t('legalAccessibility')}</Link></li>
            <li>
              <button
                type="button"
                onClick={() => setCookieModalOpen(true)}
                className="inline-flex items-center gap-1.5 text-start hover:text-[#F2D88F]"
              >
                <Cookie className="h-3.5 w-3.5 text-[#C8A24A]" aria-hidden="true" />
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
                  className={`min-h-[30px] rounded-full border px-2 text-[9px] font-semibold uppercase tracking-[0.1em] transition-colors ${
                    active
                      ? 'border-[#C8A24A] bg-[#C8A24A] text-[#0B0B0C]'
                      : 'border-[#C8A24A]/25 text-[#FAF6F0]/70 hover:border-[#C8A24A]/60'
                  }`}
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
                  className={`min-h-[30px] rounded-full border px-2 text-[9px] font-semibold uppercase tracking-[0.1em] transition-colors ${
                    active
                      ? 'border-[#F2D88F]/70 bg-[#1A1815] text-[#F2D88F]'
                      : 'border-white/15 text-[#FAF6F0]/65 hover:border-[#C8A24A]/50'
                  }`}
                >
                  {cur}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Legal Micro-Bar */}
      <div className="mx-auto mt-10 flex max-w-6xl flex-col items-center justify-between gap-2 border-t border-[#C8A24A]/18 pt-6 text-center text-[10px] tracking-[0.12em] text-[#FAF6F0]/55 sm:flex-row sm:text-start">
        <p>© 2026 Bloomlite Technologies. All rights reserved.</p>
        <p className="font-serif text-xs italic tracking-[0.06em] text-[#C8A24A]/85">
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
