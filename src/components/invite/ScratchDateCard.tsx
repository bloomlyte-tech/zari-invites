'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import type { ThemePalette } from '@/lib/themes/registry';

interface ScratchDateCardProps {
  formattedDate: string;
  startTime?: string;
  palette: ThemePalette;
  titleLabel: string;
  hintLabel: string;
  revealButtonLabel: string;
  prefersReduced: boolean;
}

/**
 * CR-66: Lightweight zero-dep HTML5 Canvas gold-foil Scratch-to-Reveal Date Card.
 * - Supports touch & mouse with `touch-action: none` strictly on the canvas during drag
 * - Auto-dissolves foil & triggers subtle gold confetti once >= 45% is scratched away
 * - Accessible "Tap to reveal date" button for keyboard / prefers-reduced-motion users
 */
export function ScratchDateCard({
  formattedDate,
  startTime,
  palette,
  titleLabel,
  hintLabel,
  revealButtonLabel,
  prefersReduced,
}: ScratchDateCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scratchingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const [revealed, setRevealed] = useState(prefersReduced);

  const triggerReveal = useCallback(() => {
    setRevealed((prev) => {
      if (prev) return prev;
      try {
        confetti({
          particleCount: 24,
          spread: 52,
          origin: { y: 0.6 },
          colors: ['#C8A24A', '#F2D88F', '#8F6B24', '#FAF6F0'],
          disableForReducedMotion: true,
          scalar: 0.8,
        });
      } catch {
        // ignore restricted webviews
      }
      return true;
    });
  }, []);

  // Paint brushed metallic antique-gold foil sheet once on mount
  useEffect(() => {
    if (revealed || prefersReduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = 320;
    const h = 112;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#9E7422');
    grad.addColorStop(0.28, '#E6C66D');
    grad.addColorStop(0.5, '#C8A24A');
    grad.addColorStop(0.76, '#F4DC8E');
    grad.addColorStop(1, '#8C641C');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle brushed-foil micro shimmer lines
    ctx.strokeStyle = 'rgba(255, 248, 220, 0.16)';
    ctx.lineWidth = 1;
    for (let y = 4; y < h; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y + (y % 12 === 0 ? 3 : -2));
      ctx.stroke();
    }

    // Center prompt etched onto foil
    ctx.fillStyle = 'rgba(38, 24, 6, 0.78)';
    ctx.font = '600 11px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(hintLabel.toUpperCase(), w / 2, h / 2);
  }, [hintLabel, prefersReduced, revealed]);

  const sampleProgressAndReveal = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width, height } = canvas;
    const pixels = ctx.getImageData(0, 0, width, height).data;
    let cleared = 0;
    let total = 0;
    // Stride by 4 pixels (16 bytes) for instant mobile performance
    for (let i = 3; i < pixels.length; i += 16) {
      total += 1;
      if (pixels[i] < 40) cleared += 1;
    }
    if (total > 0 && cleared / total >= 0.45) {
      triggerReveal();
    }
  }, [triggerReveal]);

  const scratchAt = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 34;

    if (lastPtRef.current) {
      ctx.beginPath();
      ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, 18, 0, Math.PI * 2);
      ctx.fill();
    }
    lastPtRef.current = { x, y };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (revealed) return;
    scratchingRef.current = true;
    lastPtRef.current = null;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!scratchingRef.current || revealed) return;
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerEnd = () => {
    if (!scratchingRef.current) return;
    scratchingRef.current = false;
    lastPtRef.current = null;
    sampleProgressAndReveal();
  };

  return (
    <section className="relative z-10 mx-auto w-full max-w-[360px] px-6 py-7 text-center">
      <p
        className="mb-3 flex items-center justify-center gap-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.22em]"
        style={{ color: palette.accent }}
      >
        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{titleLabel}</span>
      </p>

      <div
        className="relative mx-auto h-[112px] w-full max-w-[320px] overflow-hidden rounded-2xl border-2 shadow-lg"
        style={{
          borderColor: palette.accent,
          backgroundColor: palette.surfaceAlt,
        }}
      >
        {/* Revealed wedding date layer underneath */}
        <div className="flex h-full w-full flex-col items-center justify-center px-4">
          <p
            dir="ltr"
            className="font-serif text-2xl font-medium tracking-wide"
            style={{ color: palette.ink }}
          >
            {formattedDate}
          </p>
          {startTime && (
            <p
              dir="ltr"
              className="mt-1 font-sans text-[10px] font-semibold uppercase tracking-[0.2em]"
              style={{ color: palette.accent }}
            >
              {startTime}
            </p>
          )}
        </div>

        {/* Gold-foil scratch canvas overlay */}
        {!revealed && (
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            className="absolute inset-0 h-full w-full cursor-pointer touch-none transition-opacity duration-500"
            aria-label={hintLabel}
          />
        )}
      </div>

      {!revealed && (
        <button
          type="button"
          onClick={triggerReveal}
          className="mt-2.5 inline-flex min-h-[36px] touch-manipulation items-center justify-center rounded-full border px-3.5 font-sans text-[10px] font-semibold uppercase tracking-[0.14em] transition-opacity hover:opacity-85"
          style={{
            borderColor: palette.accentSoft,
            color: palette.accent,
          }}
        >
          {revealButtonLabel}
        </button>
      )}
    </section>
  );
}
