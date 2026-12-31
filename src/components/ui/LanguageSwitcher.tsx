'use client';

import { useState, useRef, useEffect } from 'react';
import { Globe, Check } from 'lucide-react';
import { SUPPORTED_LOCALES, resolveLocale, type LocaleCode } from '@/lib/i18n';
import { useLanguage } from '@/components/providers/LanguageProvider';

interface LanguageSwitcherProps {
  value?: string;
  onChange?: (next: LocaleCode) => void;
  tone?: 'dark' | 'light';
  className?: string;
}

export function LanguageSwitcher({
  value,
  onChange,
  tone = 'light',
  className = '',
}: LanguageSwitcherProps) {
  const { lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const active = resolveLocale(value ?? lang);
  const meta = SUPPORTED_LOCALES.find((l) => l.code === active) ?? SUPPORTED_LOCALES[0];

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const pillClasses =
    tone === 'dark'
      ? 'border-[#C8A24A]/50 bg-[#0B0B0C]/75 text-[#F2D88F] hover:border-[#F2D88F]'
      : 'border-[#8F6B24]/35 bg-[#FAF6F0]/88 text-[#3A2B12] hover:border-[#8F6B24]';

  const menuClasses =
    tone === 'dark'
      ? 'border-[#C8A24A]/35 bg-[#121213] text-[#FAF6F0]'
      : 'border-[#C8A24A]/45 bg-[#FAF6F0] text-[#241B0E]';

  return (
    <div ref={ref} className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select invitation language"
        className={`inline-flex min-h-[44px] touch-manipulation items-center gap-2 rounded-full border px-3.5 text-[11px] font-medium uppercase tracking-[0.14em] backdrop-blur-sm transition-colors ${pillClasses}`}
      >
        <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{meta.shortLabel}</span>
      </button>

      {open && (
        <ul
          role="listbox"
          className={`absolute end-0 top-[calc(100%+6px)] z-50 w-44 overflow-hidden rounded-xl border shadow-xl ${menuClasses}`}
        >
          {SUPPORTED_LOCALES.map((loc) => {
            const selected = loc.code === active;
            return (
              <li key={loc.code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  dir={loc.dir}
                  onClick={() => {
                    setLang(loc.code);
                    if (onChange) onChange(loc.code);
                    setOpen(false);
                  }}
                  className={`flex min-h-[44px] w-full touch-manipulation items-center justify-between px-4 text-start text-sm transition-colors ${
                    selected
                      ? 'bg-[#C8A24A]/18 font-semibold text-[#C8A24A]'
                      : 'hover:bg-[#C8A24A]/10'
                  }`}
                >
                  <span>{loc.nativeName}</span>
                  {selected && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
