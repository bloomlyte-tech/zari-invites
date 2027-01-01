'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import type { ThemePalette } from '@/lib/themes/registry';
import { getDictionary, type Dictionary } from '@/lib/i18n';

interface VoiceWelcomePlayerProps {
  url?: string;
  palette?: ThemePalette;
  dict?: Dictionary;
  transcript?: string;
}

const WAVEFORM_BARS = [45, 80, 58, 95, 62, 85, 50];

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * Concierge Tier — Sleek Matte Obsidian & Antique Gold Voice Note Player.
 * Never auto-plays (respects browser autoplay policies & guest quiet time).
 */
export function VoiceWelcomePlayer({ url, palette, dict, transcript }: VoiceWelcomePlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);

  useEffect(() => {
    const el = audioRef.current;
    return () => {
      if (el) el.pause();
    };
  }, []);

  if (!url) return null;
  const labels = dict ?? getDictionary('en');

  const accent = palette?.accent ?? '#C8A24A';

  function handleToggle() {
    const el = audioRef.current;
    if (!el || error) return;
    if (playing) {
      el.pause();
      setPlaying(false);
      return;
    }
    el.play()
      .then(() => setPlaying(true))
      .catch(() => {
        setPlaying(false);
        setError(true);
      });
  }

  return (
    <div dir="ltr" className="flex flex-col items-center gap-1 pb-2">
      <audio
        ref={audioRef}
        src={url}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => {
          setPlaying(false);
          setCurrentTime(0);
        }}
        onError={() => {
          setPlaying(false);
          setError(true);
        }}
      />

      {error ? (
        <div
          className="flex w-full max-w-[300px] flex-col items-center gap-1.5 rounded-xl border px-4 py-2.5 text-center font-sans text-[11px]"
          style={{ borderColor: accent, opacity: 0.85, backgroundColor: 'rgba(11,11,12,0.55)', color: '#D6CFC0' }}
        >
          <span>{labels.audioNoteUnavailable}</span>
          {Boolean(transcript?.trim()) && (
            <>
              <button
                type="button"
                onClick={() => setShowTranscript((v) => !v)}
                className="text-[10px] font-medium uppercase tracking-[0.14em] underline underline-offset-4"
                style={{ color: accent }}
              >
                {showTranscript ? labels.hideTranscript : labels.readTranscript}
              </button>
              {showTranscript && (
                <p className="mt-1 text-start text-xs leading-relaxed text-[#F5EFE4]">{transcript?.trim()}</p>
              )}
            </>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={handleToggle}
          aria-label={playing ? labels.voiceWelcomePlaying : labels.listenToHostsNote}
          className="group inline-flex min-h-[44px] max-w-full touch-manipulation items-center gap-2.5 rounded-full border bg-[#0B0B0C]/92 px-3.5 py-2 text-[#FAF6F0] shadow-lg backdrop-blur-md transition-all hover:border-[#F2D88F]"
          style={{ borderColor: accent }}
        >
        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#0B0B0C] transition-transform group-active:scale-95"
          style={{ backgroundColor: accent }}
        >
          {playing ? (
            <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          ) : (
            <Play className="ml-0.5 h-3.5 w-3.5 fill-current" aria-hidden="true" />
          )}
        </span>

        <span className="truncate font-sans text-[11px] font-medium tracking-[0.04em] text-[#F2D88F]">
          {error
            ? labels.voiceWelcomePlay
            : playing
              ? labels.voiceWelcomePlaying
              : labels.listenToHostsNote}
        </span>

        {/* Animated mini waveform bars */}
        <span className="flex h-4 shrink-0 items-center gap-[2px]" aria-hidden="true">
          {WAVEFORM_BARS.map((heightPct, idx) => (
            <span
              key={idx}
              className={`w-[2px] rounded-full transition-all duration-300 ${
                playing ? 'animate-pulse' : 'opacity-45'
              }`}
              style={{
                height: playing ? `${Math.max(30, heightPct)}%` : `${Math.round(heightPct * 0.45)}%`,
                backgroundColor: accent,
                animationDelay: `${idx * 110}ms`,
                animationDuration: `${620 + idx * 75}ms`,
              }}
            />
          ))}
        </span>

          <span className="shrink-0 font-sans text-[10px] tabular-nums text-[#FAF6F0]/70">
            {playing || currentTime > 0
              ? `${formatSeconds(currentTime)}${duration > 0 ? ` / ${formatSeconds(duration)}` : ''}`
              : duration > 0
                ? formatSeconds(duration)
                : '0:00'}
          </span>
        </button>
      )}
    </div>
  );
}
