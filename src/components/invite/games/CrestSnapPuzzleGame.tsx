'use client';

import { useEffect, useRef, useState } from 'react';
import { MiniGameShell } from './MiniGameShell';
import { extractMonogram, type MiniGameBaseProps } from './types';

const SHARDS = [
  { id: 0, label: 'Top Arch', clip: 'polygon(50% 0%, 100% 42%, 50% 50%, 0% 42%)' },
  { id: 1, label: 'Left Wing', clip: 'polygon(0% 42%, 50% 50%, 50% 100%, 12% 76%)' },
  { id: 2, label: 'Right Wing', clip: 'polygon(50% 50%, 100% 42%, 88% 76%, 50% 100%)' },
] as const;

/**
 * CR-35 Mini-Game 3 (Royal / Modern):
 * 3 magnetic gold emblem shards — tap to snap each shard into the center crest frame.
 * Unlocks Main Ceremony Date + live countdown.
 */
export function CrestSnapPuzzleGame(props: MiniGameBaseProps) {
  const {
    slug,
    hostNames,
    customMonogram,
    primaryEvent,
    palette,
    dict,
    prefersReduced,
    formatDate,
    onUnlock,
  } = props;
  const [placed, setPlaced] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [daysLeft, setDaysLeft] = useState<number | null>(null);
  const unlockTimerRef = useRef<number | null>(null);
  const monogram = extractMonogram(hostNames, customMonogram);

  useEffect(() => {
    if (!primaryEvent) return;
    const id = window.setTimeout(() => {
      const [y, m, d] = primaryEvent.dateIso.split('-').map(Number);
      if (!y || !m || !d) return;
      const target = Date.UTC(y, m - 1, d, 12, 0, 0);
      const diff = Math.max(0, Math.ceil((target - Date.now()) / 86400000));
      setDaysLeft(diff);
    }, 0);
    return () => window.clearTimeout(id);
  }, [primaryEvent]);

  useEffect(() => {
    return () => {
      if (unlockTimerRef.current !== null) window.clearTimeout(unlockTimerRef.current);
    };
  }, []);

  const placeShard = (idx: 0 | 1 | 2, unlock: () => void) => {
    if (placed[idx]) return;
    const next: [boolean, boolean, boolean] = [...placed] as [boolean, boolean, boolean];
    next[idx] = true;
    setPlaced(next);
    if (next.every(Boolean)) {
      if (unlockTimerRef.current !== null) window.clearTimeout(unlockTimerRef.current);
      unlockTimerRef.current = window.setTimeout(() => unlock(), 380);
    }
  };

  const unlockedContent = primaryEvent ? (
    <div
      className="flex flex-col items-center gap-2 rounded-xl border px-4 py-5 text-center"
      style={{ borderColor: palette.accentSoft, backgroundColor: palette.surface }}
    >
      <div
        className="flex h-16 w-16 items-center justify-center rounded-full border font-serif text-lg font-medium"
        style={{ borderColor: palette.accent, color: palette.accent }}
      >
        {monogram}
      </div>
      <p className="mt-1 font-serif text-xl font-medium" style={{ color: palette.ink }}>
        {formatDate(primaryEvent.dateIso)}
      </p>
      <p className="text-xs" style={{ color: palette.inkMuted }}>
        {primaryEvent.startTime} · {primaryEvent.venueName}
      </p>
      {daysLeft !== null && (
        <span
          className="mt-1 inline-flex rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em]"
          style={{ borderColor: palette.accentSoft, color: palette.accent }}
        >
          {daysLeft} {dict.days}
        </span>
      )}
    </div>
  ) : null;

  return (
    <MiniGameShell
      slug={slug}
      title={primaryEvent?.title ?? dict.dateLabel}
      hint={dict.tapOrDragPieces}
      palette={palette}
      dict={dict}
      prefersReduced={prefersReduced}
      unlockedContent={unlockedContent}
      onUnlock={onUnlock}
    >
      {({ unlock }) => (
        <div className="flex flex-col items-center gap-4">
          {/* Center magnetic frame */}
          <div className="relative h-32 w-32">
            <div
              className="absolute inset-0 rounded-full border border-dashed opacity-45"
              style={{ borderColor: palette.accent }}
            />
            {SHARDS.map((shard) => {
              const isPlaced = placed[shard.id];
              return (
                <div
                  key={shard.id}
                  className="absolute inset-2"
                  style={{
                    clipPath: shard.clip,
                    background: `linear-gradient(145deg, ${palette.accent}, #8F6B24)`,
                    opacity: isPlaced ? 0.92 : 0.14,
                    transform: isPlaced ? 'scale(1)' : 'scale(0.84)',
                    transition: 'opacity 320ms ease, transform 380ms cubic-bezier(0.16,1,0.3,1)',
                  }}
                />
              );
            })}
            <div className="absolute inset-0 flex items-center justify-center font-serif text-lg font-medium tracking-wide text-[#0B0B0C]">
              {placed.every(Boolean) ? monogram : ''}
            </div>
          </div>

          {/* 3 shard buttons */}
          <div className="grid w-full grid-cols-3 gap-2">
            {SHARDS.map((shard) => {
              const idx = shard.id as 0 | 1 | 2;
              const isPlaced = placed[idx];
              return (
                <button
                  key={shard.id}
                  type="button"
                  disabled={isPlaced}
                  onClick={() => placeShard(idx, unlock)}
                  className="flex min-h-[54px] touch-manipulation flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-[10px] font-medium uppercase tracking-[0.1em] transition-all"
                  style={{
                    borderColor: isPlaced ? palette.accent : palette.accentSoft,
                    backgroundColor: isPlaced ? palette.accentSoft : palette.surface,
                    color: palette.ink,
                    opacity: isPlaced ? 0.55 : 1,
                  }}
                >
                  <span
                    className="block h-5 w-5"
                    style={{
                      clipPath: shard.clip,
                      backgroundColor: palette.accent,
                    }}
                  />
                  <span>{isPlaced ? '✓' : `#${shard.id + 1}`}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </MiniGameShell>
  );
}
