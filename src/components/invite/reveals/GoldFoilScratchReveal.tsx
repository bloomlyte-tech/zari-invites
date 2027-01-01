'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import type { DateRevealProps } from './types';

/**
 * CR-34: Lightweight <canvas> metallic zari-textured foil scratch band.
 * Auto-completes smoothly at >= 45% erased pixels via destination-out.
 * DPR-scaled, rAF-throttled, touch-action: none strictly on canvas hitbox.
 */
export function GoldFoilScratchReveal({
  formattedDate,
  startTime,
  palette,
  dict,
  prefersReduced,
  onRevealComplete,
}: DateRevealProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const rafCheckRef = useRef<number | null>(null);
  const [revealed, setRevealed] = useState(prefersReduced);

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    grad.addColorStop(0, '#A88032');
    grad.addColorStop(0.35, '#F2D88F');
    grad.addColorStop(0.68, '#C8A24A');
    grad.addColorStop(1, '#8F6B24');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Subtle diagonal woven zari thread sheen lines
    ctx.strokeStyle = 'rgba(255, 250, 228, 0.28)';
    ctx.lineWidth = 1;
    for (let x = -rect.height; x < rect.width + rect.height; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + rect.height, rect.height);
      ctx.stroke();
    }

    ctx.fillStyle = '#2A1D06';
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(dict.scratchForDate.toUpperCase(), rect.width / 2, rect.height / 2);
  }, [dict.scratchForDate]);

  useEffect(() => {
    if (revealed) return;
    paintFoil();
    const onResize = () => paintFoil();
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      if (rafCheckRef.current) window.cancelAnimationFrame(rafCheckRef.current);
    };
  }, [revealed, paintFoil]);

  const checkCleared = () => {
    if (rafCheckRef.current || revealed) return;
    rafCheckRef.current = window.requestAnimationFrame(() => {
      rafCheckRef.current = null;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const { width, height } = canvas;
      const data = ctx.getImageData(0, 0, width, height).data;
      let transparent = 0;
      const step = 16; // sample every 4th pixel for 60fps
      let total = 0;
      for (let i = 3; i < data.length; i += step) {
        total++;
        if (data[i] < 128) transparent++;
      }
      if (total > 0 && transparent / total >= 0.45) {
        setRevealed(true);
        onRevealComplete?.();
      }
    });
  };

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(clientX - rect.left, clientY - rect.top, 20, 0, Math.PI * 2);
    ctx.fill();
    checkCleared();
  };

  return (
    <div
      dir="ltr"
      className="relative mx-auto w-full max-w-[360px] overflow-hidden rounded-2xl border px-5 py-6 text-center"
      style={{ borderColor: palette.accentSoft, backgroundColor: palette.surfaceAlt }}
    >
      <div className="flex flex-col items-center gap-1">
        <p className="font-sans text-[9px] font-semibold uppercase tracking-[0.26em]" style={{ color: palette.accent }}>
          {dict.dateLabel}
        </p>
        <p className="font-serif text-2xl font-medium" style={{ color: palette.ink }}>
          {formattedDate}
        </p>
        <p className="font-sans text-[11px]" style={{ color: palette.inkMuted }}>
          {startTime}
        </p>
      </div>

      {!revealed && (
        <motion.canvas
          ref={canvasRef}
          aria-label={dict.scratchForDate}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drawingRef.current = true;
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!drawingRef.current) return;
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            drawingRef.current = false;
          }}
          onPointerCancel={() => {
            drawingRef.current = false;
          }}
          onDoubleClick={() => {
            setRevealed(true);
            onRevealComplete?.();
          }}
          style={{ touchAction: 'none' }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 h-full w-full cursor-pointer select-none touch-none"
        />
      )}
    </div>
  );
}
