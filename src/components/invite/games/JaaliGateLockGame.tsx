'use client';

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { MapPin, Navigation } from 'lucide-react';
import { MiniGameShell } from './MiniGameShell';
import { getHijriDateLabel } from '@/components/invite/reveals/types';
import type { MiniGameBaseProps } from './types';

function normalizeAngle(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function isAligned(deg: number): boolean {
  const n = normalizeAngle(deg);
  return n <= 16 || n >= 344;
}

/**
 * CR-35 Mini-Game 1 (Royal / Islamic non-figurative):
 * Rotate 3 concentric brass geometric jaali rings until alignment notches snap to 12 o'clock.
 * Unlocks Venue, City & Mini-Route Map (+ Hijri/Gregorian date toggle).
 */
export function JaaliGateLockGame(props: MiniGameBaseProps) {
  const { slug, primaryEvent, palette, dict, prefersReduced, formatDate, getDirectionsUrl, onUnlock } = props;
  const [angles, setAngles] = useState<[number, number, number]>([120, 240, 60]);
  const [showHijri, setShowHijri] = useState(false);
  const dragRef = useRef<{ ring: 0 | 1 | 2; startAngle: number; baseAngle: number } | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const unlockTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (unlockTimerRef.current !== null) window.clearTimeout(unlockTimerRef.current);
    };
  }, []);

  const hijriDate = primaryEvent ? getHijriDateLabel(primaryEvent.dateIso) : null;

  const getPointerAngle = (clientX: number, clientY: number): number => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return 0;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const checkAllAligned = (next: [number, number, number], unlock: () => void) => {
    if (isAligned(next[0]) && isAligned(next[1]) && isAligned(next[2])) {
      if (unlockTimerRef.current !== null) window.clearTimeout(unlockTimerRef.current);
      unlockTimerRef.current = window.setTimeout(() => unlock(), 280);
    }
  };

  const rotateRing = (ring: 0 | 1 | 2, delta: number, unlock: () => void) => {
    setAngles((prev) => {
      const next: [number, number, number] = [...prev] as [number, number, number];
      const raw = normalizeAngle(prev[ring] + delta);
      next[ring] = isAligned(raw) ? 0 : raw;
      checkAllAligned(next, unlock);
      return next;
    });
  };

  const handlePointerDown = (
    ring: 0 | 1 | 2,
    e: ReactPointerEvent<SVGCircleElement>
  ) => {
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore unsupported pointer capture
    }
    dragRef.current = {
      ring,
      startAngle: getPointerAngle(e.clientX, e.clientY),
      baseAngle: angles[ring],
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<SVGSVGElement>, unlock: () => void) => {
    const active = dragRef.current;
    if (!active) return;
    const cur = getPointerAngle(e.clientX, e.clientY);
    const raw = normalizeAngle(active.baseAngle + (cur - active.startAngle));
    const snapped = isAligned(raw) ? 0 : Math.round(raw);
    setAngles((prev) => {
      const next: [number, number, number] = [...prev] as [number, number, number];
      next[active.ring] = snapped;
      checkAllAligned(next, unlock);
      return next;
    });
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  const unlockedContent = primaryEvent ? (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-sm font-semibold" style={{ color: palette.ink }}>
            <MapPin className="h-4 w-4 shrink-0" style={{ color: palette.accent }} aria-hidden="true" />
            <span className="truncate">{primaryEvent.venueName}</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed" style={{ color: palette.inkMuted }}>
            {primaryEvent.address}
          </p>
        </div>

        {hijriDate && (
          <button
            type="button"
            onClick={() => setShowHijri((v) => !v)}
            className="min-h-[34px] shrink-0 touch-manipulation rounded-full border px-2.5 text-[10px] font-medium uppercase tracking-[0.1em]"
            style={{ borderColor: palette.accentSoft, color: palette.accent }}
          >
            {showHijri ? 'Gregorian' : 'Hijri'}
          </button>
        )}
      </div>

      <p className="text-xs font-medium" style={{ color: palette.accent }}>
        {showHijri && hijriDate ? hijriDate : formatDate(primaryEvent.dateIso)} · {primaryEvent.startTime}
      </p>

      {/* Stylized geometric mini-route preview */}
      <div
        className="relative h-24 w-full overflow-hidden rounded-xl border"
        style={{ borderColor: palette.accentSoft, backgroundColor: palette.surface }}
      >
        <svg viewBox="0 0 320 96" className="h-full w-full" aria-hidden="true">
          <defs>
            <pattern id={`jaali-grid-${slug}`} width="24" height="24" patternUnits="userSpaceOnUse">
              <path
                d="M12 0 L24 12 L12 24 L0 12 Z"
                fill="none"
                stroke={palette.accent}
                strokeOpacity="0.14"
                strokeWidth="0.7"
              />
            </pattern>
          </defs>
          <rect width="320" height="96" fill={`url(#jaali-grid-${slug})`} />
          <path
            d="M36 70 Q110 22, 170 52 T278 34"
            fill="none"
            stroke={palette.accent}
            strokeWidth="2"
            strokeDasharray="5 5"
          />
          <circle cx="36" cy="70" r="5" fill={palette.inkMuted} />
          <circle cx="278" cy="34" r="7" fill={palette.accent} />
          <circle cx="278" cy="34" r="12" fill="none" stroke={palette.accent} strokeOpacity="0.45" />
        </svg>
        <a
          href={getDirectionsUrl(primaryEvent)}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-2 end-2 inline-flex min-h-[34px] touch-manipulation items-center gap-1.5 rounded-full px-3 text-[10px] font-semibold uppercase tracking-[0.12em] shadow"
          style={{ backgroundColor: palette.accent, color: '#0B0B0C' }}
        >
          <Navigation className="h-3 w-3" aria-hidden="true" />
          <span>{dict.getDirections}</span>
        </a>
      </div>
    </div>
  ) : null;

  return (
    <MiniGameShell
      slug={slug}
      title={dict.venue}
      hint={dict.rotateToAlign}
      palette={palette}
      dict={dict}
      prefersReduced={prefersReduced}
      unlockedContent={unlockedContent}
      onUnlock={onUnlock}
    >
      {({ unlock }) => (
        <div className="flex flex-col items-center gap-3">
          <div className="relative h-48 w-48">
            <svg
              ref={svgRef}
              viewBox="0 0 200 200"
              className="h-full w-full select-none"
              style={{ touchAction: 'none' }}
              onPointerMove={(e) => handlePointerMove(e, unlock)}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
            >
              {/* Fixed 12 o'clock alignment marker */}
              <polygon points="100,4 94,16 106,16" fill={palette.accent} />

              {/* Outer ring (r=78) */}
              <g
                style={{
                  transform: `rotate(${angles[0]}deg)`,
                  transformOrigin: '100px 100px',
                  transition: dragRef.current?.ring === 0 ? 'none' : 'transform 260ms ease-out',
                }}
              >
                <circle
                  cx="100"
                  cy="100"
                  r="76"
                  fill="none"
                  stroke={isAligned(angles[0]) ? '#4ADE80' : palette.accent}
                  strokeWidth="12"
                  strokeOpacity={isAligned(angles[0]) ? 0.85 : 0.45}
                  strokeDasharray="18 6"
                  className="cursor-grab active:cursor-grabbing"
                  onPointerDown={(e) => handlePointerDown(0, e)}
                />
                <circle cx="100" cy="24" r="5" fill={palette.accent} />
              </g>

              {/* Middle ring (r=54) */}
              <g
                style={{
                  transform: `rotate(${angles[1]}deg)`,
                  transformOrigin: '100px 100px',
                  transition: dragRef.current?.ring === 1 ? 'none' : 'transform 260ms ease-out',
                }}
              >
                <circle
                  cx="100"
                  cy="100"
                  r="52"
                  fill="none"
                  stroke={isAligned(angles[1]) ? '#4ADE80' : palette.accent}
                  strokeWidth="12"
                  strokeOpacity={isAligned(angles[1]) ? 0.9 : 0.62}
                  strokeDasharray="14 6"
                  className="cursor-grab active:cursor-grabbing"
                  onPointerDown={(e) => handlePointerDown(1, e)}
                />
                <circle cx="100" cy="48" r="4.5" fill={palette.accent} />
              </g>

              {/* Inner ring (r=30) */}
              <g
                style={{
                  transform: `rotate(${angles[2]}deg)`,
                  transformOrigin: '100px 100px',
                  transition: dragRef.current?.ring === 2 ? 'none' : 'transform 260ms ease-out',
                }}
              >
                <circle
                  cx="100"
                  cy="100"
                  r="28"
                  fill="none"
                  stroke={isAligned(angles[2]) ? '#4ADE80' : palette.accent}
                  strokeWidth="11"
                  strokeOpacity={isAligned(angles[2]) ? 0.95 : 0.8}
                  strokeDasharray="10 5"
                  className="cursor-grab active:cursor-grabbing"
                  onPointerDown={(e) => handlePointerDown(2, e)}
                />
                <circle cx="100" cy="72" r="4" fill={palette.accent} />
              </g>

              {/* Non-figurative 8-point center star */}
              <rect x="92" y="92" width="16" height="16" fill="none" stroke={palette.accent} strokeWidth="1.2" />
              <rect
                x="92"
                y="92"
                width="16"
                height="16"
                fill="none"
                stroke={palette.accent}
                strokeWidth="1.2"
                transform="rotate(45 100 100)"
              />
            </svg>
          </div>

          {/* One-thumb tap fallback controls */}
          <div className="flex items-center gap-2">
            {([0, 1, 2] as const).map((idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => rotateRing(idx, -30, unlock)}
                className="min-h-[38px] touch-manipulation rounded-full border px-3 text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors"
                style={{
                  borderColor: isAligned(angles[idx]) ? '#4ADE80' : palette.accentSoft,
                  color: isAligned(angles[idx]) ? '#4ADE80' : palette.ink,
                }}
              >
                R{idx + 1} {isAligned(angles[idx]) ? '✓' : '↻'}
              </button>
            ))}
          </div>
        </div>
      )}
    </MiniGameShell>
  );
}
