'use client';

import { containsRtlScript } from '@/lib/themes/openingInteraction';
import type { ResolvedVerse } from './types';

/** Crisp hairline diamond divider (never a raw <hr>) */
export function GoldDiamondDivider({ color, className = 'my-6' }: { color: string; className?: string }) {
  return (
    <div aria-hidden="true" className={`flex w-full items-center justify-center gap-3 ${className}`}>
      <span className="h-px flex-1" style={{ backgroundColor: color, opacity: 0.34 }} />
      <svg width="16" height="10" viewBox="0 0 16 10" fill="none">
        <path d="M8 0.8L13.5 5L8 9.2L2.5 5L8 0.8Z" stroke={color} strokeWidth="0.9" opacity="0.85" />
        <circle cx="8" cy="5" r="1.4" fill={color} />
      </svg>
      <span className="h-px flex-1" style={{ backgroundColor: color, opacity: 0.34 }} />
    </div>
  );
}

/** Delicate botanical hairline divider */
export function BotanicalHairlineDivider({ color, className = 'my-6' }: { color: string; className?: string }) {
  return (
    <div aria-hidden="true" className={`flex w-full items-center justify-center gap-3 ${className}`}>
      <span className="h-px flex-1" style={{ backgroundColor: color, opacity: 0.28 }} />
      <svg width="42" height="14" viewBox="0 0 42 14" fill="none">
        <path d="M2 7H15M27 7H40" stroke={color} strokeWidth="0.8" opacity="0.65" />
        <path d="M21 2C18 4.5 18 9.5 21 12C24 9.5 24 4.5 21 2Z" stroke={color} strokeWidth="0.9" />
        <path d="M21 7C17 6 14 4 12 2.5" stroke={color} strokeWidth="0.7" opacity="0.7" />
        <path d="M21 7C25 6 28 4 30 2.5" stroke={color} strokeWidth="0.7" opacity="0.7" />
      </svg>
      <span className="h-px flex-1" style={{ backgroundColor: color, opacity: 0.28 }} />
    </div>
  );
}

/** Dotted starlight constellation divider */
export function ConstellationDivider({ color, className = 'my-6' }: { color: string; className?: string }) {
  return (
    <div aria-hidden="true" className={`flex w-full items-center justify-center gap-3 ${className}`}>
      <span className="h-px flex-1 border-t border-dotted" style={{ borderColor: color, opacity: 0.45 }} />
      <svg width="24" height="14" viewBox="0 0 24 14" fill="none">
        <path d="M12 1L13.5 5.5L18 7L13.5 8.5L12 13L10.5 8.5L6 7L10.5 5.5L12 1Z" fill={color} opacity="0.9" />
        <circle cx="2" cy="7" r="1" fill={color} opacity="0.65" />
        <circle cx="22" cy="7" r="1" fill={color} opacity="0.65" />
      </svg>
      <span className="h-px flex-1 border-t border-dotted" style={{ borderColor: color, opacity: 0.45 }} />
    </div>
  );
}

/** Verified Unicode sacred or poetic verse header (zero rasterized/AI-drawn text) */
export function VerifiedVerseHeader({
  verse,
  accent,
  inkMuted,
  isRtl,
}: {
  verse: ResolvedVerse | null;
  accent: string;
  inkMuted: string;
  isRtl: boolean;
}) {
  if (!verse) return null;
  const verseRtl = Boolean(verse.isRtl || isRtl || containsRtlScript(verse.text));
  return (
    <div
      dir={verseRtl ? 'rtl' : 'ltr'}
      className="mx-auto flex max-w-[330px] flex-col items-center gap-1.5 px-2 text-center"
    >
      <p
        className={`text-sm font-medium ${verseRtl ? 'leading-[2.1] text-base' : 'italic leading-relaxed'}`}
        style={{ color: accent }}
      >
        {verse.text}
      </p>
      {verse.translation && (
        <p
          dir="ltr"
          className="font-sans text-[11px] leading-relaxed"
          style={{ color: inkMuted, opacity: 0.88 }}
        >
          {verse.translation}
        </p>
      )}
      {verse.source && (
        <span
          dir="ltr"
          className="font-sans text-[9px] uppercase tracking-[0.2em]"
          style={{ color: accent, opacity: 0.78 }}
        >
          {verse.source}
        </span>
      )}
    </div>
  );
}
