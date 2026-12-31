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
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const pillClasses =
    tone === 'dark'
      ? 'border-[#C8A24A]/50 bg-[#0B0B0C]/85 text-[#F2D88F] hover:border-[#F2D88F]'
      : 'border-[#8F6B24]/35 bg-[#FAF6F0]/90 text-[#3A2B12] hover:border-[#8F6B24]';

  const menuClasses =
    tone === 'dark'
      ? 'border-[#C8A24A]/55 bg-[#121110] text-[#FAF6F0]'
      : 'border-[#855E14]/45 bg-[#FFFDF8] text-[#1A1512]';

  return (
    <div ref={ref} dir="ltr" className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select invitation language"
        className={`inline-flex min-h-[44px] touch-manipulation items-center gap-1.5 rounded-full border px-3 text-[11px] font-medium uppercase tracking-[0.12em] backdrop-blur-sm transition-colors ${pillClasses}`}
      >
        <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{meta.shortLabel}</span>
      </button>

      {open && (
        <ul
          role="listbox"
          dir="ltr"
          className={`absolute end-0 top-[calc(100%+6px)] z-50 w-52 overflow-hidden rounded-xl border p-1 shadow-2xl ${menuClasses}`}
        >
          {SUPPORTED_LOCALES.map((loc) => {
            const selected = loc.code === active;
            const rowClasses =
              tone === 'dark'
                ? selected
                  ? 'bg-[#C8A24A] font-semibold text-[#0B0B0C]'
                  : 'text-[#FAF6F0] hover:bg-[#C8A24A]/18'
                : selected
                  ? 'bg-[#0B0B0C] font-semibold text-[#F2D88F]'
                  : 'text-[#1A1512] hover:bg-[#855E14]/12';
            const codeClasses =
              tone === 'dark'
                ? selected
                  ? 'text-[#0B0B0C]/80'
                  : 'text-[#F2D88F]/80'
                : selected
                  ? 'text-[#FAF6F0]/80'
                  : 'text-[#5C410D]';
            const checkClasses = tone === 'dark' ? 'text-[#0B0B0C]' : 'text-[#F2D88F]';
            return (
              <li key={loc.code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  dir="ltr"
                  onClick={() => {
                    setLang(loc.code);
                    if (onChange) onChange(loc.code);
                    setOpen(false);
                  }}
                  className={`flex min-h-[44px] w-full touch-manipulation items-center justify-between gap-2 rounded-lg px-3 text-left text-sm transition-colors ${rowClasses}`}
                >
                  <span lang={loc.code} className="truncate leading-relaxed">
                    {loc.nativeName}
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5">
                    <span className={`text-[10px] font-semibold uppercase tracking-[0.12em] ${codeClasses}`}>
                      {loc.code.toUpperCase()}
                    </span>
                    {selected && <Check className={`h-3.5 w-3.5 ${checkClasses}`} aria-hidden="true" />}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
