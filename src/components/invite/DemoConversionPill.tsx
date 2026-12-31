'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Globe, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { SUPPORTED_LOCALES, type LocaleCode } from '@/lib/i18n';

interface DemoConversionPillProps {
  templateId: string;
  soundEnabled: boolean;
  onToggleSound: () => void;
  locale: LocaleCode;
  onLocaleChange: (next: LocaleCode) => void;
}

/**
 * Clean, single-row, non-overlapping bottom bar for `/demo/[slug]` (BUG-04):
 * [← Themes] [Sound] [Lang] [Use Design] with safe-area-inset-bottom.
 */
export function DemoConversionPill({
  templateId,
  soundEnabled,
  onToggleSound,
  locale,
  onLocaleChange,
}: DemoConversionPillProps) {
  const [langOpen, setLangOpen] = useState(false);

  return (
    <div
      dir="ltr"
      className="fixed inset-x-0 bottom-0 z-40 px-2.5 pt-2"
      style={{ paddingBottom: 'max(0.65rem, env(safe-area-inset-bottom))' }}
    >
      <div className="relative mx-auto flex max-w-[430px] items-center justify-between gap-1.5 rounded-2xl border border-[#C8A24A]/55 bg-[#0B0B0C]/94 p-1.5 text-[#FAF6F0] shadow-2xl backdrop-blur-md">
        {langOpen && (
          <div
            dir="ltr"
            className="absolute bottom-[calc(100%+8px)] left-1/2 grid w-56 -translate-x-1/2 grid-cols-2 gap-1 rounded-2xl border border-[#C8A24A]/55 bg-[#121110]/96 p-2 shadow-2xl backdrop-blur-md"
          >
            {SUPPORTED_LOCALES.map((loc) => (
              <button
                key={loc.code}
                type="button"
                dir="ltr"
                lang={loc.code}
                onClick={() => {
                  onLocaleChange(loc.code);
                  setLangOpen(false);
                }}
                className={`min-h-[40px] rounded-xl px-2 text-xs font-medium transition-colors ${
                  locale === loc.code
                    ? 'bg-[#C8A24A] font-semibold text-[#0B0B0C]'
                    : 'text-[#FAF6F0] hover:bg-[#C8A24A]/18'
                }`}
              >
                {loc.nativeName}
              </button>
            ))}
          </div>
        )}

        <Link
          href="/templates"
          className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl px-2.5 text-[10px] font-medium uppercase tracking-[0.1em] text-[#F2D88F] hover:bg-[#C8A24A]/15"
        >
          <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Themes</span>
        </Link>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute chime' : 'Enable chime'}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#F2D88F] hover:bg-[#C8A24A]/15"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setLangOpen((p) => !p)}
            aria-label="Change language"
            className="inline-flex h-11 shrink-0 items-center gap-1 rounded-xl px-2.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#F2D88F] hover:bg-[#C8A24A]/15"
          >
            <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{locale.toUpperCase()}</span>
          </button>
        </div>

        <Link
          href={`/create?template=${templateId}&theme=${templateId}`}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl bg-[#C8A24A] px-3.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#0B0B0C] transition-opacity hover:opacity-95"
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Use Design</span>
        </Link>
      </div>
    </div>
  );
}
