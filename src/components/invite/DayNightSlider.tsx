'use client';

import { useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import type { Dictionary } from '@/lib/i18n';

interface DayNightSliderProps {
  accent: string;
  ink: string;
  dict: Dictionary;
}

export function DayNightSlider({ accent, ink, dict }: DayNightSliderProps) {
  const [value, setValue] = useState(35); // 0 = day, 100 = night
  const nightRatio = value / 100;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.18em]">
        <span className="inline-flex items-center gap-1.5" style={{ color: ink }}>
          <Sun className="h-3.5 w-3.5" style={{ color: accent }} aria-hidden="true" />
          {dict.dayView}
        </span>
        <span className="opacity-70" style={{ color: ink }}>
          {dict.dayToNight}
        </span>
        <span className="inline-flex items-center gap-1.5" style={{ color: ink }}>
          {dict.nightView}
          <Moon className="h-3.5 w-3.5" style={{ color: accent }} aria-hidden="true" />
        </span>
      </div>

      <div
        className="relative h-36 w-full overflow-hidden rounded-xl border"
        style={{ borderColor: accent }}
      >
        {/* Daylight sky base */}
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(180deg, #F6E2B8 0%, #E7B980 58%, #6D442B 100%)',
          }}
        />
        {/* Night lantern sky overlay driven purely by opacity */}
        <div
          className="absolute inset-0 transition-opacity duration-150"
          style={{
            opacity: nightRatio,
            background: 'linear-gradient(180deg, #071921 0%, #0E2F3A 52%, #1C271E 100%)',
          }}
        >
          {[
            [18, 22], [32, 14], [52, 26], [70, 16], [84, 28], [41, 34], [64, 38],
          ].map(([cx, cy], idx) => (
            <span
              key={idx}
              className="absolute h-1 w-1 rounded-full bg-[#FFF4C4]"
              style={{ left: `${cx}%`, top: `${cy}%`, opacity: 0.55 + (idx % 3) * 0.15 }}
            />
          ))}
        </div>

        {/* Palace silhouette + lanterns */}
        <svg viewBox="0 0 360 120" className="absolute inset-x-0 bottom-0 h-24 w-full" aria-hidden="true">
          <path
            d="M0 120 L0 82 L40 82 L40 60 C40 48 64 48 64 60 L64 82 L110 82 L110 52 C110 34 150 22 180 12 C210 22 250 34 250 52 L250 82 L296 82 L296 60 C296 48 320 48 320 60 L320 82 L360 82 L360 120 Z"
            fill="#1A120E"
            opacity="0.88"
          />
          {[140, 180, 220].map((cx) => (
            <circle
              key={cx}
              cx={cx}
              cy={cx === 180 ? 58 : 74}
              r={cx === 180 ? 10 : 7}
              fill="#F7D57A"
              opacity={0.18 + nightRatio * 0.78}
            />
          ))}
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
