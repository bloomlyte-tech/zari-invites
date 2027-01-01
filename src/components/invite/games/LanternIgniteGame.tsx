'use client';

import { useEffect, useRef, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { MiniGameShell } from './MiniGameShell';
import type { MiniGameBaseProps } from './types';

const LANTERNS = ['I', 'II', 'III', 'IV'] as const;

/**
 * CR-35 Mini-Game 2 (Royal / Hindu):
 * 4 hanging brass lanterns/diyas; tapping each ignites it with a warm amber radial glow.
 * Lighting all 4 unlocks the Evening Celebration schedule (Reception / Sangeet / Muhurtham).
 */
export function LanternIgniteGame(props: MiniGameBaseProps) {
  const { slug, subEvents, palette, dict, prefersReduced, formatDate, onUnlock } = props;
  const [lit, setLit] = useState<[boolean, boolean, boolean, boolean]>([false, false, false, false]);
  const unlockTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (unlockTimerRef.current !== null) window.clearTimeout(unlockTimerRef.current);
    };
  }, []);

  const litCount = lit.filter(Boolean).length;

  const ignite = (index: 0 | 1 | 2 | 3, unlock: () => void) => {
    if (lit[index]) return;
    const next: [boolean, boolean, boolean, boolean] = [...lit] as [boolean, boolean, boolean, boolean];
    next[index] = true;
    setLit(next);
    if (next.every(Boolean)) {
      if (unlockTimerRef.current !== null) window.clearTimeout(unlockTimerRef.current);
      unlockTimerRef.current = window.setTimeout(() => unlock(), 420);
    }
  };

  const unlockedContent = (
    <div className="space-y-2.5">
      {subEvents.map((ev) => (
        <div
          key={ev.id}
          className="rounded-xl border p-3"
          style={{ borderColor: palette.accentSoft, backgroundColor: palette.surface }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-serif text-base font-medium" style={{ color: palette.ink }}>
                {ev.title}
              </p>
              <p className="mt-0.5 text-xs" style={{ color: palette.inkMuted }}>
                {ev.venueName}
              </p>
            </div>
            <span
              className="inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium"
              style={{ borderColor: palette.accentSoft, color: palette.accent }}
            >
              <CalendarDays className="h-3 w-3" aria-hidden="true" />
              {ev.startTime}
            </span>
          </div>
          <p className="mt-1.5 text-[11px]" style={{ color: palette.inkMuted }}>
            {formatDate(ev.dateIso)}
          </p>
        </div>
      ))}
    </div>
  );

  return (
    <MiniGameShell
      slug={slug}
      title={dict.events}
      hint={`${dict.tapToLightFour} (${litCount}/4)`}
      palette={palette}
      dict={dict}
      prefersReduced={prefersReduced}
      unlockedContent={unlockedContent}
      onUnlock={onUnlock}
    >
      {({ unlock }) => (
        <div
          className="relative overflow-hidden rounded-xl border px-3 py-6"
          style={{
            borderColor: palette.accentSoft,
            background: `radial-gradient(circle at 50% 45%, rgba(245,179,66,${(litCount * 0.14).toFixed(2)}), rgba(20,10,8,0.86))`,
            transition: 'background 450ms ease',
          }}
        >
          <div className="grid grid-cols-4 gap-2">
            {LANTERNS.map((num, i) => {
              const idx = i as 0 | 1 | 2 | 3;
              const isLit = lit[idx];
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => ignite(idx, unlock)}
                  aria-label={`Lantern ${i + 1}${isLit ? ' lit' : ''}`}
                  className="group flex min-h-[112px] touch-manipulation flex-col items-center justify-start pt-1 focus:outline-none"
                >
                  <span className="block h-5 w-px bg-[#C8A24A]/50" />
                  <svg viewBox="0 0 48 64" className="h-16 w-12 overflow-visible" aria-hidden="true">
                    {isLit && (
                      <circle cx="24" cy="34" r="26" fill="rgba(245,179,66,0.28)" />
                    )}
                    <path
                      d="M18 14 L30 14 L34 26 L30 48 L18 48 L14 26 Z"
                      fill={isLit ? 'rgba(255,214,120,0.85)' : 'rgba(60,40,32,0.75)'}
                      stroke={isLit ? '#F2D88F' : '#8F6B24'}
                      strokeWidth="1.6"
                    />
                    <path
                      d="M24 22 C20 29, 20 35, 24 40 C28 35, 28 29, 24 22 Z"
                      fill={isLit ? '#FFFDF8' : 'rgba(200,162,74,0.28)'}
                      style={{
                        transform: isLit ? 'scale(1.12)' : 'scale(0.8)',
                        transformOrigin: '24px 32px',
                        transition: 'transform 300ms ease, fill 300ms ease',
                      }}
                    />
                    <rect x="20" y="48" width="8" height="4" rx="1" fill="#C8A24A" />
                  </svg>
                  <span className="mt-1 text-[9px] uppercase tracking-[0.14em] text-[#F2D88F]/80">
                    {isLit ? '✦' : num}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </MiniGameShell>
  );
}
