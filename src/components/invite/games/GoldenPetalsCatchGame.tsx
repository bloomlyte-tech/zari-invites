'use client';

import { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { MiniGameShell } from './MiniGameShell';
import type { MiniGameBaseProps } from './types';

const PETALS = [
  { id: 0, left: '12%', top: '18%', rotate: '-18deg' },
  { id: 1, left: '42%', top: '12%', rotate: '24deg' },
  { id: 2, left: '72%', top: '20%', rotate: '-32deg' },
  { id: 3, left: '22%', top: '56%', rotate: '14deg' },
  { id: 4, left: '54%', top: '52%', rotate: '-26deg' },
  { id: 5, left: '78%', top: '58%', rotate: '35deg' },
] as const;

/**
 * CR-35 Mini-Game 4 (Classic / Christian Botanical):
 * 6 gently drifting golden/olive petals; tapping any 3 bursts them into gold dust.
 * Unlocks Secret Blessing / Reception Dinner Hint.
 */
export function GoldenPetalsCatchGame(props: MiniGameBaseProps) {
  const { slug, secretHint, primaryEvent, palette, dict, prefersReduced, onUnlock } = props;
  const [caught, setCaught] = useState<number[]>([]);
  const unlockTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (unlockTimerRef.current !== null) window.clearTimeout(unlockTimerRef.current);
    };
  }, []);

  const catchPetal = (id: number, unlock: () => void) => {
    if (caught.includes(id)) return;
    const next = [...caught, id];
    setCaught(next);
    if (next.length >= 3) {
      if (unlockTimerRef.current !== null) window.clearTimeout(unlockTimerRef.current);
      unlockTimerRef.current = window.setTimeout(() => unlock(), 360);
    }
  };

  const unlockedContent = (
    <div
      className="rounded-xl border px-4 py-4 text-center"
      style={{ borderColor: palette.accentSoft, backgroundColor: palette.surface }}
    >
      <Sparkles className="mx-auto h-4 w-4" style={{ color: palette.accent }} aria-hidden="true" />
      <p className="mt-2 font-serif text-base italic leading-relaxed" style={{ color: palette.ink }}>
        {secretHint ||
          'Candlelit garden dinner & sparkling toast follow immediately beneath the olive terrace.'}
      </p>
      {primaryEvent?.dressCode && (
        <p className="mt-2 text-[11px] uppercase tracking-[0.14em]" style={{ color: palette.inkMuted }}>
          {dict.dressCode}: {primaryEvent.dressCode}
        </p>
      )}
    </div>
  );

  return (
    <MiniGameShell
      slug={slug}
      title={dict.blessingsWall}
      hint={`${dict.catchThreePetals} (${Math.min(caught.length, 3)}/3)`}
      palette={palette}
      dict={dict}
      prefersReduced={prefersReduced}
      unlockedContent={unlockedContent}
      onUnlock={onUnlock}
    >
      {({ unlock }) => (
        <div
          className="relative h-44 w-full overflow-hidden rounded-xl border"
          style={{ borderColor: palette.accentSoft, backgroundColor: palette.surface }}
        >
          {PETALS.map((p) => {
            const isCaught = caught.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                disabled={isCaught}
                onClick={() => catchPetal(p.id, unlock)}
                aria-label={`Golden petal ${p.id + 1}`}
                className="absolute flex h-12 w-12 touch-manipulation items-center justify-center rounded-full transition-all duration-300"
                style={{
                  left: p.left,
                  top: p.top,
                  transform: `rotate(${p.rotate}) scale(${isCaught ? 0.2 : 1})`,
                  opacity: isCaught ? 0 : 1,
                }}
              >
                <svg viewBox="0 0 36 36" className="h-9 w-9 drop-shadow-sm" aria-hidden="true">
                  <path
                    d="M18 3 C28 11, 29 25, 18 33 C7 25, 8 11, 18 3 Z"
                    fill={palette.accent}
                    fillOpacity="0.86"
                  />
                  <line x1="18" y1="6" x2="18" y2="30" stroke="#FFFDF8" strokeOpacity="0.55" strokeWidth="1" />
                </svg>
              </button>
            );
          })}
        </div>
      )}
    </MiniGameShell>
  );
}
