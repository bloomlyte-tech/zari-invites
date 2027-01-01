'use client';

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { MiniGameShell } from './MiniGameShell';
import { extractMonogram, type MiniGameBaseProps } from './types';

/**
 * CR-35 Mini-Game 5 (Classic / Modern Brass Heirloom):
 * DPR-safe `<canvas>` oxidized antique brass plaque; rubbing wipes patina via `destination-out`.
 * Auto-completes cleanly at >= 45% cleared (or tap fallback button) to reveal Date & Monogram.
 */
export function BrassPolishRevealGame(props: MiniGameBaseProps) {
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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wipingRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const [pct, setPct] = useState(0);
  const monogram = extractMonogram(hostNames, customMonogram);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = 320;
    const height = 148;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    // Oxidized brushed antique brass patina
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#5E4D31');
    grad.addColorStop(0.5, '#7A633C');
    grad.addColorStop(1, '#463822');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(242,216,143,0.18)';
    for (let y = 6; y < height; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(250,246,240,0.8)';
    ctx.font = '600 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(dict.rubToPolishPlaque.toUpperCase(), width / 2, height / 2 + 4);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [dict.rubToPolishPlaque]);

  const measureCleared = (unlock: () => void) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    const total = img.length / 4;
    // Sample every 16th pixel for budget Android speed
    for (let i = 3; i < img.length; i += 64) {
      if (img[i] < 40) cleared += 16;
    }
    const ratio = Math.min(100, Math.round((cleared / total) * 100));
    setPct(ratio);
    if (ratio >= 45) {
      unlock();
    }
  };

  const eraseAt = (e: ReactPointerEvent<HTMLCanvasElement>, unlock: () => void) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const x = ((e.clientX - rect.left) / rect.width) * 320;
    const y = ((e.clientY - rect.top) / rect.height) * 148;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();

    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        measureCleared(unlock);
      });
    }
  };

  const unlockedContent = (
    <div
      className="flex flex-col items-center gap-1.5 rounded-xl border px-4 py-5 text-center"
      style={{ borderColor: palette.accent, backgroundColor: palette.surface }}
    >
      <p className="font-serif text-2xl font-medium tracking-wider" style={{ color: palette.accent }}>
        {monogram}
      </p>
      {primaryEvent && (
        <>
          <p className="font-serif text-lg" style={{ color: palette.ink }}>
            {formatDate(primaryEvent.dateIso)}
          </p>
          <p className="text-xs" style={{ color: palette.inkMuted }}>
            {primaryEvent.startTime} · {primaryEvent.venueName}
          </p>
        </>
      )}
    </div>
  );

  return (
    <MiniGameShell
      slug={slug}
      title={dict.dateLabel}
      hint={`${dict.rubToPolishPlaque}${pct > 0 ? ` (${pct}%)` : ''}`}
      palette={palette}
      dict={dict}
      prefersReduced={prefersReduced}
      unlockedContent={unlockedContent}
      onUnlock={onUnlock}
    >
      {({ unlock }) => (
        <div
          className="relative mx-auto h-[148px] w-full max-w-[320px] overflow-hidden rounded-xl border"
          style={{ borderColor: palette.accent, backgroundColor: palette.surface }}
        >
          {/* Engraved layer underneath */}
          <div className="flex h-full w-full flex-col items-center justify-center text-center">
            <p className="font-serif text-2xl font-medium tracking-wider" style={{ color: palette.accent }}>
              {monogram}
            </p>
            {primaryEvent && (
              <p className="mt-1 font-serif text-sm" style={{ color: palette.ink }}>
                {formatDate(primaryEvent.dateIso)}
              </p>
            )}
          </div>

          <canvas
            ref={canvasRef}
            className="absolute inset-0 h-full w-full cursor-crosshair"
            style={{ touchAction: 'none' }}
            onPointerDown={(e) => {
              wipingRef.current = true;
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                // ignore
              }
              eraseAt(e, unlock);
            }}
            onPointerMove={(e) => {
              if (!wipingRef.current) return;
              eraseAt(e, unlock);
            }}
            onPointerUp={() => {
              wipingRef.current = false;
            }}
            onPointerCancel={() => {
              wipingRef.current = false;
            }}
            onDoubleClick={unlock}
          />
        </div>
      )}
    </MiniGameShell>
  );
}
