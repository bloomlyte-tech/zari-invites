'use client';

import { useMemo, useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import type { SubEvent } from '@/types/invitation';
import type { Dictionary } from '@/lib/i18n';
import { formatEventClock, parseEventMinutes } from '@/lib/utils/eventDate';

interface DayNightSliderProps {
  accent: string;
  ink: string;
  dict: Dictionary;
  subEvents?: SubEvent[];
}

const STARS = [
  { x: 14, y: 18, s: 1.0 },
  { x: 26, y: 12, s: 0.7 },
  { x: 40, y: 24, s: 1.1 },
  { x: 54, y: 14, s: 0.8 },
  { x: 68, y: 22, s: 1.0 },
  { x: 82, y: 15, s: 0.75 },
  { x: 90, y: 28, s: 0.9 },
  { x: 32, y: 34, s: 0.65 },
  { x: 62, y: 36, s: 0.7 },
  { x: 76, y: 34, s: 0.85 },
];

const FAIRY_LIGHTS = [26, 62, 102, 144, 180, 218, 258, 298, 334];

export function DayNightSlider({ accent, ink, dict, subEvents = [] }: DayNightSliderProps) {
  const [value, setValue] = useState(40); // 0 = daylight, 50 = sunset, 100 = starry twilight
  const t = value / 100;
  const sunsetOpacity = Math.max(0, 1 - Math.abs(t - 0.5) * 2.2);
  const nightOpacity = Math.max(0, (t - 0.25) / 0.75);
  const glowOpacity = 0.14 + nightOpacity * 0.86;

  // Derive slider stops from actual event times & titles when available (BUG-21 #14)
  const stops = useMemo(() => {
    const valid = subEvents
      .filter((ev) => ev.title?.trim())
      .map((ev) => ({
        title: ev.title.trim(),
        timeLabel: formatEventClock(ev.startTime),
        minutes: parseEventMinutes(ev.startTime),
      }))
      .sort((a, b) => a.minutes - b.minutes);
    if (valid.length === 0) return null;
    return valid.map((ev, idx) => ({
      ...ev,
      pos: valid.length === 1 ? 50 : Math.round((idx / (valid.length - 1)) * 100),
      mood: ev.minutes < 16 * 60 ? dict.dayView : ev.minutes < 19 * 60 ? 'Sunset' : dict.nightView,
    }));
  }, [subEvents, dict.dayView, dict.nightView]);

  const activeStopIndex = useMemo(() => {
    if (!stops || stops.length === 0) return -1;
    if (stops.length === 1) return 0;
    let bestIdx = 0;
    let bestDist = Math.abs(stops[0].pos - value);
    for (let i = 1; i < stops.length; i += 1) {
      const dist = Math.abs(stops[i].pos - value);
      if (dist <= bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    return bestIdx;
  }, [stops, value]);

  const activeStop = stops && activeStopIndex >= 0 ? stops[activeStopIndex] : null;

  const startLabel = stops?.[0] ? stops[0].timeLabel : dict.dayView;
  const endLabel =
    stops && stops.length > 1 ? stops[stops.length - 1].timeLabel : dict.nightView;

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-3 text-[10px] font-medium uppercase tracking-[0.14em] leading-none">
        <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap" style={{ color: ink }}>
          <Sun className="h-3.5 w-3.5 shrink-0" style={{ color: accent }} aria-hidden="true" />
          <span className="tabular-nums">{startLabel}</span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap" style={{ color: ink }}>
          <span className="tabular-nums">{endLabel}</span>
          <Moon className="h-3.5 w-3.5 shrink-0" style={{ color: accent }} aria-hidden="true" />
        </span>
      </div>

      {activeStop && (
        <div
          className="mx-auto rounded-full border px-3 py-1 text-center font-serif text-xs italic leading-snug"
          style={{ color: accent, borderColor: `${accent}44` }}
          aria-live="polite"
        >
          <span className="whitespace-nowrap">{activeStop.timeLabel}</span> · {activeStop.title} · {activeStop.mood}
        </div>
      )}

      <div
        className="relative h-44 w-full overflow-hidden rounded-xl border shadow-inner"
        style={{ borderColor: accent }}
      >
        {/* 1. Daylight sky base */}
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(180deg, #BFE0EE 0%, #F7E8C8 56%, #E2C190 100%)',
          }}
        />

        {/* 2. Golden-hour sunset crossfade */}
        <div
          className="absolute inset-0 transition-opacity duration-150"
          style={{
            opacity: sunsetOpacity,
            background: 'linear-gradient(180deg, #3D325A 0%, #C06C54 48%, #F4B970 100%)',
          }}
        />

        {/* 3. Starry twilight sky crossfade */}
        <div
          className="absolute inset-0 transition-opacity duration-150"
          style={{
            opacity: nightOpacity,
            background: 'linear-gradient(180deg, #040F17 0%, #0D2936 52%, #1C271F 100%)',
          }}
        >
          {/* Crescent moon */}
          <svg
            width="30"
            height="30"
            viewBox="0 0 36 36"
            className="absolute end-7 top-4"
            aria-hidden="true"
            style={{ opacity: Math.max(0, (t - 0.4) * 1.67) }}
          >
            <path
              d="M24 6 A12 12 0 1 0 30 24 A9.5 9.5 0 1 1 24 6 Z"
              fill="#FFF3C4"
            />
          </svg>

          {/* Twinkling 4-point SVG stars */}
          <svg viewBox="0 0 360 90" className="absolute inset-x-0 top-0 h-24 w-full" aria-hidden="true">
            {STARS.map((st, idx) => (
              <g
                key={idx}
                transform={`translate(${st.x * 3.6} ${st.y * 2.1}) scale(${st.s})`}
                className="animate-pulse"
                style={{ animationDelay: `${idx * 0.25}s`, animationDuration: '2.6s' }}
              >
                <path d="M0 -5 Q0 0 4 0 Q0 0 0 5 Q0 0 -4 0 Q0 0 0 -5 Z" fill="#FFF7D6" />
              </g>
            ))}
          </svg>
        </div>

        {/* 4. Rising sun / setting orb */}
        <div
          aria-hidden="true"
          className="absolute h-10 w-10 rounded-full transition-transform duration-150"
          style={{
            left: '50%',
            top: '20%',
            transform: `translate(-50%, ${t * 68}px)`,
            opacity: Math.max(0, 1 - t * 1.45),
            background: 'radial-gradient(circle, #FFF8D6 0%, #F5C36B 65%, transparent 100%)',
          }}
        />

        {/* 5. Palace silhouette + draped fairy lights + glowing courtyard lanterns */}
        <svg viewBox="0 0 360 120" className="absolute inset-x-0 bottom-0 h-28 w-full" aria-hidden="true">
          <defs>
            <radialGradient id="lanternGlow">
              <stop offset="0%" stopColor="#FFF5C4" stopOpacity="1" />
              <stop offset="45%" stopColor="#F4B942" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#F4B942" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Draped fairy-light string garlands */}
          <path
            d="M0 24 Q90 52 180 28 Q270 52 360 24"
            fill="none"
            stroke="#C8A24A"
            strokeWidth="0.9"
            opacity={0.35 + glowOpacity * 0.65}
          />
          {FAIRY_LIGHTS.map((lx, i) => {
            const ly = i === 0 || i === 8 ? 29 : i === 4 ? 28 : 40;
            return (
              <g key={lx} opacity={glowOpacity}>
                <circle cx={lx} cy={ly} r="7" fill="url(#lanternGlow)" />
                <circle cx={lx} cy={ly} r="2.2" fill="#FFFBE0" />
              </g>
            );
          })}

          {/* Palace skyline silhouette */}
          <path
            d="M0 120 L0 82 L38 82 L38 60 C38 48 64 48 64 60 L64 82 L106 82 L106 54 C106 34 150 22 180 12 C210 22 254 34 254 54 L254 82 L296 82 L296 60 C296 48 322 48 322 60 L322 82 L360 82 L360 120 Z"
            fill="#140F0C"
            opacity="0.92"
          />

          {/* Glowing arched palace windows & courtyard lanterns */}
          {[51, 140, 180, 220, 309].map((cx) => {
            const isCenter = cx === 180;
            const cy = isCenter ? 60 : cx === 51 || cx === 309 ? 76 : 74;
            return (
              <g key={cx} opacity={glowOpacity}>
                <circle cx={cx} cy={cy} r={isCenter ? 22 : 14} fill="url(#lanternGlow)" />
                <rect
                  x={cx - (isCenter ? 6 : 4)}
                  y={cy - (isCenter ? 8 : 6)}
                  width={isCenter ? 12 : 8}
                  height={isCenter ? 16 : 12}
                  rx={isCenter ? 6 : 4}
                  fill="#FFE69A"
                />
              </g>
            );
          })}
        </svg>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        aria-label={dict.dayToNight}
        className="h-11 w-full cursor-pointer accent-[#C8A24A]"
      />
    </div>
  );
}
