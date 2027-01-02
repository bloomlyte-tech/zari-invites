'use client';

import { useState } from 'react';
import { Heart } from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { useTemplateLikes } from './TemplateLikeContext';

interface TemplateLikeButtonProps {
  templateId: string;
  templateName: string;
  className?: string;
}

/**
 * Compact frosted Heart like button + aggregate count badge (CR-42C).
 * Features optimistic toggle, spring scale pop (1 -> 1.32 -> 1), and rose-gold glow pulse.
 */
export function TemplateLikeButton({
  templateId,
  templateName,
  className = '',
}: TemplateLikeButtonProps) {
  const { isLiked, counts, toggleLike } = useTemplateLikes();
  const { t } = useLanguage();
  const liked = isLiked(templateId);
  const count = counts[templateId] ?? 0;
  const [popKey, setPopKey] = useState(0);

  return (
    <button
      type="button"
      aria-pressed={liked}
      aria-label={`${liked ? t('unlikeTemplate') : t('likeTemplate')}: ${templateName}`}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setPopKey((k) => k + 1);
        toggleLike(templateId);
      }}
      className={`inline-flex min-h-[36px] min-w-[36px] touch-manipulation items-center justify-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium backdrop-blur-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 ${
        liked
          ? 'zari-heart-glow border-rose-300/65 bg-[#1B0F14]/85 text-rose-200'
          : 'border-white/25 bg-black/55 text-[#FAF6F0]/90 hover:border-rose-300/55 hover:text-rose-200'
      } ${className}`}
    >
      <Heart
        key={popKey}
        className={`h-3.5 w-3.5 shrink-0 transition-colors ${
          popKey > 0 ? 'zari-heart-pop' : ''
        } ${liked ? 'fill-rose-400 text-rose-300' : 'text-current'}`}
        aria-hidden="true"
      />
      {count > 0 && <span className="tabular-nums leading-none">{count}</span>}
    </button>
  );
}
