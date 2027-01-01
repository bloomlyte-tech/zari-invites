'use client';

import { useEffect, useRef, useState } from 'react';
import { MiniGameShell } from './MiniGameShell';
import type { MiniGameBaseProps } from './types';

/**
 * CR-35 Mini-Game 6 (Free / Modern):
 * 1-tap playful question with warm feedback even if guessed wrong.
 * Unlocks Date + Couple's Story Highlight.
 */
export function QuickTriviaRevealGame(props: MiniGameBaseProps) {
  const {
    slug,
    trivia,
    storyHighlight,
    primaryEvent,
    palette,
    dict,
    prefersReduced,
    formatDate,
    onUnlock,
  } = props;
  const [selected, setSelected] = useState<number | null>(null);
  const unlockTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (unlockTimerRef.current !== null) window.clearTimeout(unlockTimerRef.current);
    };
  }, []);

  const question = trivia?.question?.trim() || dict.triviaDefaultQ;
  const options =
    trivia?.options && trivia.options.length >= 2
      ? trivia.options
      : ['At a coffee shop', 'Through close friends', 'At a wedding'];
  const correctIndex =
    typeof trivia?.correctIndex === 'number' &&
    trivia.correctIndex >= 0 &&
    trivia.correctIndex < options.length
      ? trivia.correctIndex
      : 1;

  const choose = (idx: number, unlock: () => void) => {
    setSelected(idx);
    if (unlockTimerRef.current !== null) window.clearTimeout(unlockTimerRef.current);
    unlockTimerRef.current = window.setTimeout(() => unlock(), 750);
  };

  const unlockedContent = (
    <div
      className="space-y-2 rounded-xl border px-4 py-4 text-center"
      style={{ borderColor: palette.accentSoft, backgroundColor: palette.surface }}
    >
      {selected !== null && (
        <p className="text-xs font-medium" style={{ color: palette.accent }}>
          {selected === correctIndex ? dict.triviaRight : dict.triviaWarmWrong}
        </p>
      )}
      {primaryEvent && (
        <p className="font-serif text-lg font-medium" style={{ color: palette.ink }}>
          {formatDate(primaryEvent.dateIso)} · {primaryEvent.startTime}
        </p>
      )}
      <p className="text-xs leading-relaxed" style={{ color: palette.inkMuted }}>
        {storyHighlight || 'Two paths crossed unexpectedly — and turned into our favorite adventure.'}
      </p>
    </div>
  );

  return (
    <MiniGameShell
      slug={slug}
      title={dict.ourStory}
      hint={question}
      palette={palette}
      dict={dict}
      prefersReduced={prefersReduced}
      unlockedContent={unlockedContent}
      onUnlock={onUnlock}
    >
      {({ unlock }) => (
        <div className="flex flex-col gap-2">
          {options.map((opt, idx) => {
            const picked = selected === idx;
            return (
              <button
                key={`${idx}-${opt}`}
                type="button"
                disabled={selected !== null}
                onClick={() => choose(idx, unlock)}
                className="min-h-[44px] w-full touch-manipulation rounded-full border px-4 text-xs font-medium transition-colors"
                style={{
                  borderColor: picked ? palette.accent : palette.accentSoft,
                  backgroundColor: picked ? palette.accent : palette.surface,
                  color: picked ? '#0B0B0C' : palette.ink,
                }}
              >
                {opt}
              </button>
            );
          })}
          {selected !== null && (
            <p className="pt-1 text-center text-xs" style={{ color: palette.accent }}>
              {selected === correctIndex ? dict.triviaRight : dict.triviaWarmWrong}
            </p>
          )}
        </div>
      )}
    </MiniGameShell>
  );
}
