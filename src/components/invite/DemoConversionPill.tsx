'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, LayoutGrid, X } from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageProvider';

interface DemoConversionPillProps {
  templateId: string;
}

/**
 * Dismissible floating Matte Obsidian & Gold conversion pill shown on live demo pages.
 * Keeps >=44px mobile tap targets and directs visitors to customize or browse all 35 templates.
 */
export function DemoConversionPill({ templateId }: DemoConversionPillProps) {
  const { t } = useLanguage();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div
      className="fixed bottom-4 left-1/2 z-40 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-1.5 rounded-full border border-[#C8A24A]/65 bg-[#0B0B0C]/92 p-1.5 text-[#FAF6F0] shadow-2xl backdrop-blur-md"
    >
      <Link
        href={`/create?template=${templateId}&theme=${templateId}`}
        className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full bg-[#C8A24A] px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-opacity hover:opacity-95"
      >
        <span>{t('customizeThisDesign')}</span>
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>

      <Link
        href="/templates"
        className="hidden min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border border-[#C8A24A]/40 px-3.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#F2D88F] sm:inline-flex"
      >
        <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{t('allTemplates')}</span>
      </Link>

      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss demo bar"
        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#CFC6B4] hover:text-[#F2D88F]"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
