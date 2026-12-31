'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { Volume2, VolumeX } from 'lucide-react';
import type { OpeningStyle, SacredHeader } from '@/types/invitation';
import type { ThemeConfig } from '@/lib/themes/registry';
import type { Dictionary } from '@/lib/i18n';
import { MonogramCrest } from './MonogramCrest';
import { SacredHeaderMark } from './SacredHeaderMark';

interface OpeningStageProps {
  openingStyle: OpeningStyle;
  theme: ThemeConfig;
  hostNames: string;
  greetingLine: string;
  sacredHeader: SacredHeader;
  isRtl: boolean;
  dict: Dictionary;
  isOpen: boolean;
  onOpen: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5]; // warm C major bell arpeggio
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.14;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.06, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.5);
    });
  } catch {
    // Ignore autoplay or restricted audio contexts.
  }
}

export function OpeningStage({
  openingStyle,
  theme,
  hostNames,
  greetingLine,
  sacredHeader,
  isRtl,
  dict,
  isOpen,
  onOpen,
  soundEnabled,
  onToggleSound,
}: OpeningStageProps) {
  const prefersReduced = useReducedMotion();
  const [animating, setAnimating] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const triggerOpen = useCallback(() => {
    if (animating || isOpen) return;
    if (soundEnabled) playGentleChime();

    if (prefersReduced) {
      onOpen();
      return;
    }

    setAnimating(true);
    try {
      confetti({
        particleCount: 55,
        spread: 68,
        origin: { y: 0.52 },
        colors: theme.confettiColors,
        disableForReducedMotion: true,
        scalar: 0.9,
      });
    } catch {
      // Ignore canvas-confetti errors in restricted webviews.
    }

    timerRef.current = window.setTimeout(() => {
      onOpen();
      setAnimating(false);
    }, 950);
  }, [animating, isOpen, soundEnabled, prefersReduced, theme.confettiColors, onOpen]);

  const { palette } = theme;

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key="opening-overlay"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReduced ? 0.01 : 0.45, ease: 'easeOut' }}
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
          style={{ backgroundColor: palette.backdrop }}
        >
          {/* Ambient audio chime toggle */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSound();
            }}
            aria-label={soundEnabled ? dict.soundOn : dict.soundOff}
            className="absolute end-4 top-4 z-50 inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center gap-1.5 rounded-full border px-3 text-[10px] uppercase tracking-[0.16em] backdrop-blur-sm transition-colors"
            style={{
              borderColor: palette.accentSoft,
              backgroundColor: 'rgba(11,11,12,0.55)',
              color: '#F2D88F',
            }}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            <span className="hidden sm:inline">{soundEnabled ? dict.soundOn : dict.soundOff}</span>
          </button>

          {/* Centered mobile-first opening stage */}
          <div
            className="relative flex h-[100dvh] w-full max-w-[430px] items-center justify-center overflow-hidden shadow-2xl"
            style={{
              backgroundColor: palette.surface,
              perspective: '1200px',
            }}
          >
            {/* Subtle card peek underneath while opening */}
            <div className="flex flex-col items-center justify-center gap-4 px-8 text-center">
              <SacredHeaderMark header={sacredHeader} color={palette.accent} />
              <p
                className="font-serif text-3xl font-medium"
                style={{ color: palette.ink }}
              >
                {hostNames}
              </p>
              {greetingLine && (
                <p className="text-[11px] uppercase tracking-[0.2em]" style={{ color: palette.inkMuted }}>
                  {greetingLine}
                </p>
              )}
            </div>

            {/* Ritual 1: Bi-fold carved doors (jharokha / jaali / cathedral) */}
            {openingStyle === 'bifold-doors' && (
              <>
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-y-0 start-0 w-1/2 origin-left border-e"
                  style={{
                    backgroundColor: palette.doorPrimary,
                    borderColor: palette.accent,
                    backgroundImage: `radial-gradient(circle at 80% 50%, ${palette.accentSoft} 0%, transparent 65%)`,
                  }}
                  animate={animating ? { rotateY: -102, opacity: 0.92 } : { rotateY: 0, opacity: 1 }}
                  transition={{ duration: 0.92, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div
                    className="m-4 h-[calc(100%-2rem)] rounded-t-full border opacity-60"
                    style={{ borderColor: palette.accent }}
                  />
                </motion.div>
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-y-0 end-0 w-1/2 origin-right border-s"
                  style={{
                    backgroundColor: palette.doorPrimary,
                    borderColor: palette.accent,
                    backgroundImage: `radial-gradient(circle at 20% 50%, ${palette.accentSoft} 0%, transparent 65%)`,
                  }}
                  animate={animating ? { rotateY: 102, opacity: 0.92 } : { rotateY: 0, opacity: 1 }}
                  transition={{ duration: 0.92, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div
                    className="m-4 h-[calc(100%-2rem)] rounded-t-full border opacity-60"
                    style={{ borderColor: palette.accent }}
                  />
                </motion.div>
              </>
            )}

            {/* Ritual 2: Velvet curtains parting horizontally */}
            {openingStyle === 'velvet-curtains' && (
              <>
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-y-0 start-0 w-[52%]"
                  style={{
                    background: `repeating-linear-gradient(90deg, ${palette.doorPrimary} 0px, ${palette.doorSecondary} 18px, ${palette.doorPrimary} 36px)`,
                    borderInlineEnd: `2px solid ${palette.accent}`,
                  }}
                  animate={animating ? { x: '-102%' } : { x: '0%' }}
                  transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-y-0 end-0 w-[52%]"
                  style={{
                    background: `repeating-linear-gradient(90deg, ${palette.doorSecondary} 0px, ${palette.doorPrimary} 18px, ${palette.doorSecondary} 36px)`,
                    borderInlineStart: `2px solid ${palette.accent}`,
                  }}
                  animate={animating ? { x: '102%' } : { x: '0%' }}
                  transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                />
              </>
            )}

            {/* Ritual 3: Wax-seal archival envelope */}
            {openingStyle === 'wax-envelope' && (
              <div className="absolute inset-0 overflow-hidden" style={{ backgroundColor: palette.doorPrimary }}>
                {/* Bottom pocket */}
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[62%]"
                  style={{
                    backgroundColor: palette.doorSecondary,
                    clipPath: 'polygon(0 22%, 50% 0, 100% 22%, 100% 100%, 0 100%)',
                    borderTop: `1px solid ${palette.accentSoft}`,
                  }}
                  animate={animating ? { y: '105%', opacity: 0.4 } : { y: '0%', opacity: 1 }}
                  transition={{ duration: 0.88, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
                />
                {/* Top triangular flap */}
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[54%] origin-top"
                  style={{
                    backgroundColor: palette.doorPrimary,
                    clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                    filter: 'drop-shadow(0 8px 18px rgba(0,0,0,0.18))',
                  }}
                  animate={animating ? { rotateX: 165, opacity: 0 } : { rotateX: 0, opacity: 1 }}
                  transition={{ duration: 0.82, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
            )}

            {/* Ritual 4: Layered SVG Lotus Bloom */}
            {openingStyle === 'lotus-bloom' && (
              <motion.div
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center"
                style={{ backgroundColor: palette.doorPrimary }}
                animate={animating ? { scale: 1.55, opacity: 0 } : { scale: 1, opacity: 1 }}
                transition={{ duration: 0.92, ease: [0.22, 1, 0.36, 1] }}
              >
                <svg viewBox="0 0 360 360" className="h-[340px] w-[340px]" fill="none">
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => (
                    <motion.path
                      key={deg}
                      d="M180 180 C140 130 140 70 180 34 C220 70 220 130 180 180 Z"
                      fill={palette.surface}
                      stroke={palette.accent}
                      strokeWidth="1.5"
                      opacity={idx % 2 === 0 ? 0.92 : 0.72}
                      style={{ transformOrigin: '180px 180px' }}
                      initial={{ rotate: deg, scale: 0.92 }}
                      animate={animating ? { rotate: deg + 24, scale: 1.38 } : { rotate: deg, scale: 0.96 }}
                      transition={{ duration: 0.88, ease: [0.22, 1, 0.36, 1] }}
                    />
                  ))}
                  <circle cx="180" cy="180" r="64" fill={palette.doorSecondary} stroke={palette.accent} strokeWidth="1.5" />
                </svg>
              </motion.div>
            )}

            {/* Centered tactile Tap-to-Open monogram button */}
            <motion.button
              type="button"
              onClick={triggerOpen}
              disabled={animating}
              animate={animating ? { scale: 0.72, opacity: 0 } : { scale: 1, opacity: 1 }}
              transition={{ duration: 0.38, ease: 'easeInOut' }}
              className="group relative z-20 flex min-h-[44px] touch-manipulation flex-col items-center gap-5 focus:outline-none"
            >
              <div
                className="flex h-[154px] w-[154px] items-center justify-center rounded-full shadow-2xl transition-transform duration-300 group-hover:scale-105 group-active:scale-95"
                style={{
                  backgroundColor: palette.sealBg,
                  border: `2px solid ${palette.accent}`,
                }}
              >
                <MonogramCrest
                  hostNames={hostNames}
                  accent="#F2D88F"
                  surface={palette.sealBg}
                  size={134}
                  isRtl={isRtl}
                />
              </div>

              <div className="flex flex-col items-center gap-1.5 rounded-full border px-6 py-2.5 backdrop-blur-md"
                style={{
                  backgroundColor: 'rgba(11,11,12,0.58)',
                  borderColor: 'rgba(200,162,74,0.55)',
                  color: '#FAF6F0',
                }}
              >
                <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#F2D88F]">
                  {dict.tapToOpen}
                </span>
                <span className="text-[10px] opacity-80">{dict.openingNote}</span>
              </div>
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
