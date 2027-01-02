'use client';

import { Bookmark } from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { useTemplateLikes } from './TemplateLikeContext';

interface TemplateBookmarkButtonProps {
  templateId: string;
  templateName: string;
  className?: string;
}

/**
 * CR-61: Compact frosted Bookmark toggle for the user's Saved list.
 * Distinct from the Heart Like button + persistent like count.
 */
export function TemplateBookmarkButton({
  templateId,
  templateName,
  className = '',
}: TemplateBookmarkButtonProps) {
  const { isSaved, toggleSaved } = useTemplateLikes();
  const { t } = useLanguage();
  const saved = isSaved(templateId);

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`${saved ? t('unsaveTemplate') : t('saveTemplate')}: ${templateName}`}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleSaved(templateId);
      }}
      className={`inline-flex h-9 w-9 touch-manipulation items-center justify-center rounded-full border backdrop-blur-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A24A] ${
        saved
          ? 'border-[#C8A24A]/75 bg-[#2B1E08]/88 text-[#F2D88F] shadow-[0_0_12px_rgba(200,162,74,0.35)]'
          : 'border-white/25 bg-black/55 text-[#FAF6F0]/90 hover:border-[#C8A24A]/65 hover:text-[#F2D88F]'
      } ${className}`}
    >
      <Bookmark
        className={`h-4 w-4 shrink-0 transition-colors ${saved ? 'fill-[#C8A24A] text-[#F2D88F]' : 'text-current'}`}
        aria-hidden="true"
      />
    </button>
  );
}
