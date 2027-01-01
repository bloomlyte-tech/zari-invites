'use client';

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import type { ThemePalette } from '@/lib/themes/registry';
import type { Dictionary } from '@/lib/i18n';
import { readGameUnlocked, writeGameUnlocked } from './types';

interface MiniGameShellProps {
  slug: string;
  title: string;
  hint: string;
  palette: ThemePalette;
  dict: Dictionary;
  prefersReduced: boolean;
  unlockedContent: ReactNode;
  onUnlock?: () => void;
  children: (api: { unlock: () => void }) => ReactNode;
}

const SPARKLES = [
  { x: '-42px', y: '-34px', d: '0ms' },
  { x: '44px', y: '-28px', d: '40ms' },
  { x: '-56px', y: '8px', d: '60ms' },
  { x: '58px', y: '10px', d: '90ms' },
  { x: '-20px', y: '-48px', d: '110ms' },
  { x: '22px', y: '-46px', d: '130ms' },
  { x: '-30px', y: '34px', d: '150ms' },
  { x: '34px', y: '30px', d: '170ms' },
];

export function MiniGameShell({
  slug,
  title,
  hint,
  palette,
  dict,
  prefersReduced,
  unlockedContent,
  onUnlock,
  children,
}: MiniGameShellProps) {
  const [unlocked, setUnlocked] = useState(prefersReduced);
  const [showBurst, setShowBurst] = useState(false);

  // Hydrate persisted unlock asynchronously to stay React-19 lint & SSR clean
  useEffect(() => {
    if (prefersReduced) return;
    let active = true;
    const id = window.setTimeout(() => {
      if (active && readGameUnlocked(slug)) {
        setUnlocked(true);
      }
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(id);
    };
  }, [slug, prefersReduced]);

  useEffect(() => {
    if (!showBurst) return;
    const id = window.setTimeout(() => setShowBurst(false), 950);
    return () => window.clearTimeout(id);
  }, [showBurst]);

  const unlock = () => {
    if (unlocked) return;
    setUnlocked(true);
    writeGameUnlocked(slug, true);
    if (!prefersReduced) setShowBurst(true);
    onUnlock?.();
  };

  const replay = () => {
    writeGameUnlocked(slug, false);
    setShowBurst(false);
    setUnlocked(false);
  };

  return (
    <section
      className="relative overflow-hidden rounded-2xl border px-4 py-5"
      style={{
        borderColor: palette.accentSoft,
        backgroundColor: palette.surfaceAlt,
        color: palette.ink,
      }}
    >
      {/* Subtle gold-dust reward burst on completion */}
      {showBurst && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
        >
          {SPARKLES.map((s, idx) => (
            <span
              key={idx}
              className="absolute h-1.5 w-1.5 rounded-full"
              style={
                {
                  backgroundColor: palette.accent,
                  boxShadow: `0 0 8px ${palette.accent}`,
                  animation: `zariBurst 820ms cubic-bezier(0.16,1,0.3,1) ${s.d} forwards`,
                  '--tx': s.x,
                  '--ty': s.y,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}

      <style jsx>{`
        @keyframes zariBurst {
          0% {
            transform: translate(0px, 0px) scale(0.4);
            opacity: 1;
          }
          70% {
            opacity: 0.95;
          }
          100% {
            transform: translate(var(--tx), var(--ty)) scale(0.2);
            opacity: 0;
          }
        }
      `}</style>

      {/* Header row */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p
            className="text-[10px] font-semibold uppercase tracking-[0.18em]"
            style={{ color: palette.accent }}
          >
            {unlocked ? dict.unlockedLabel : title}
          </p>
          {!unlocked && (
            <p className="mt-0.5 text-xs leading-snug" style={{ color: palette.inkMuted }}>
              {hint}
            </p>
          )}
        </div>

        {unlocked ? (
          <button
            type="button"
            onClick={replay}
            aria-label={dict.playAgain}
            title={dict.playAgain}
            className="inline-flex min-h-[36px] shrink-0 touch-manipulation items-center gap-1 rounded-full border px-2.5 text-[10px] font-medium uppercase tracking-[0.1em] transition-opacity hover:opacity-80"
            style={{ borderColor: palette.accentSoft, color: palette.inkMuted }}
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>{dict.playAgain}</span>
          </button>
        ) : (
          <Sparkles className="h-4 w-4 shrink-0 opacity-70" style={{ color: palette.accent }} aria-hidden="true" />
        )}
      </div>

      {unlocked ? (
        <div className="transition-opacity duration-300">{unlockedContent}</div>
      ) : (
        <>
          <div>{children({ unlock })}</div>
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={unlock}
              className="min-h-[36px] touch-manipulation px-3 text-[11px] font-medium tracking-[0.06em] underline-offset-4 opacity-70 transition-opacity hover:underline hover:opacity-100"
              style={{ color: palette.inkMuted }}
            >
              {dict.skipShowDetails}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
