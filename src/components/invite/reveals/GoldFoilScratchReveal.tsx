'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import type { DateRevealProps } from './types';

/**
 * CR-34 / CR-68: Google Pay–style full-size brushed gold-foil scratch date card.
 * - ResizeObserver x devicePixelRatio canvas matching exact content box & rounded corners
 * - Generous interpolated brush (touch-action: none strictly on canvas hitbox)
 * - Auto-dissolves at >= 42% cleared (~300ms) with dual-origin confetti burst,
 *   celebratory pop, metallic sheen sweep & optional subtle haptic buzz
 */
export function GoldFoilScratchReveal({
  formattedDate,
  startTime,
  palette,
  dict,
  prefersReduced,
  onRevealComplete,
}: DateRevealProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const rafCheckRef = useRef<number | null>(null);
  const hasRevealedRef = useRef(prefersReduced);
  const [revealed, setRevealed] = useState(prefersReduced);
  const [dissolving, setDissolving] = useState(false);
  const [celebrating, setCelebrating] = useState(false);

  const fireCelebration = useCallback(() => {
    if (prefersReduced) return;
    try {
      navigator.vibrate?.(40);
    } catch {
      // ignore unsupported devices
    }
    const rect = cardRef.current?.getBoundingClientRect();
    const ox = rect ? Math.max(0.15, Math.min(0.85, (rect.left + rect.width / 2) / window.innerWidth)) : 0.5;
    const oy = rect ? Math.max(0.18, Math.min(0.82, (rect.top + rect.height / 2) / window.innerHeight)) : 0.55;
    const colors = ['#C8A24A', '#9A7622', '#F2D88F', '#7A1C32', '#E2A93B'];
    try {
      confetti({
        particleCount: 42,
        angle: 60,
        spread: 62,
        startVelocity: 36,
        ticks: 220,
        zIndex: 9999,
        origin: { x: Math.max(0.08, ox - 0.1), y: oy },
        colors,
        disableForReducedMotion: false,
        scalar: 1.05,
      });
      confetti({
        particleCount: 42,
        angle: 120,
        spread: 62,
        startVelocity: 36,
        ticks: 220,
        zIndex: 9999,
        origin: { x: Math.min(0.92, ox + 0.1), y: oy },
        colors,
        disableForReducedMotion: false,
        scalar: 1.05,
      });
    } catch {
      // ignore restricted webviews
    }
  }, [prefersReduced]);

  const triggerReveal = useCallback(() => {
    if (hasRevealedRef.current || revealed || dissolving) return;
    hasRevealedRef.current = true;
    if (prefersReduced) {
      setRevealed(true);
      onRevealComplete?.();
      return;
    }
    setDissolving(true);
    setCelebrating(true);
    fireCelebration();
    window.setTimeout(() => {
      setRevealed(true);
      onRevealComplete?.();
    }, 300);
    window.setTimeout(() => setCelebrating(false), 900);
  }, [dissolving, fireCelebration, onRevealComplete, prefersReduced, revealed]);

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    const box = cardRef.current;
    if (!canvas || !box) return;
    const rect = box.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#8E6518');
    grad.addColorStop(0.32, '#F2D88F');
    grad.addColorStop(0.58, '#C8A24A');
    grad.addColorStop(0.8, '#FAE8AC');
    grad.addColorStop(1, '#8F6B24');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle diagonal woven zari thread sheen lines
    ctx.strokeStyle = 'rgba(255, 250, 228, 0.26)';
    ctx.lineWidth = 1;
    for (let x = -h; x < w + h; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h, h);
      ctx.stroke();
    }

    // Sparkle specks
    ctx.fillStyle = 'rgba(255, 252, 232, 0.42)';
    for (let i = 0; i < 32; i++) {
      ctx.fillRect((i * 61 + 17) % w, (i * 37 + 9) % h, i % 3 === 0 ? 2.5 : 1.5, i % 3 === 0 ? 2.5 : 1.5);
    }

    ctx.fillStyle = '#2A1D06';
    ctx.font = '700 11px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(dict.scratchForDate.toUpperCase(), w / 2, h / 2);
  }, [dict.scratchForDate]);

  useEffect(() => {
    if (revealed || prefersReduced) return;
    paintFoil();
    const box = cardRef.current;
    if (!box || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      if (!drawingRef.current && !dissolving) paintFoil();
    });
    ro.observe(box);
    return () => {
      ro.disconnect();
      if (rafCheckRef.current) window.cancelAnimationFrame(rafCheckRef.current);
    };
  }, [dissolving, revealed, paintFoil, prefersReduced]);

  const checkCleared = () => {
    if (rafCheckRef.current || revealed || dissolving) return;
    rafCheckRef.current = window.requestAnimationFrame(() => {
      rafCheckRef.current = null;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let transparent = 0;
      let total = 0;
      for (let i = 3; i < data.length; i += 24) {
        total++;
        if (data[i] < 48) transparent++;
      }
      if (total > 0 && transparent / total >= 0.42) {
        triggerReveal();
      }
    });
  };

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 42;
    if (lastPtRef.current) {
      ctx.beginPath();
      ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, 21, 0, Math.PI * 2);
      ctx.fill();
    }
    lastPtRef.current = { x, y };
    checkCleared();
  };

  return (
    <div dir="ltr" className="mx-auto flex w-full max-w-[360px] flex-col items-center gap-2">
      <div
        ref={cardRef}
        className={`relative min-h-[112px] w-full overflow-hidden rounded-2xl border-2 px-5 py-6 text-center shadow-lg ${
          celebrating ? 'animate-[zariCardPop_480ms_cubic-bezier(0.22,1,0.36,1)]' : ''
        }`}
        style={{ borderColor: palette.accent, backgroundColor: palette.surfaceAlt }}
      >
        <div className="flex flex-col items-center justify-center gap-1">
          <p className="font-sans text-[9px] font-semibold uppercase tracking-[0.26em]" style={{ color: palette.accent }}>
            {dict.dateLabel}
          </p>
          <p className="font-serif text-2xl font-medium" style={{ color: palette.ink }}>
            {formattedDate}
          </p>
          {startTime && (
            <p className="font-sans text-[11px]" style={{ color: palette.inkMuted }}>
              {startTime}
            </p>
          )}
        </div>

        {celebrating && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 animate-[zariCardSheen_760ms_ease-out_forwards]"
            style={{
              background:
                'linear-gradient(110deg, transparent 20%, rgba(255,246,204,0.68) 50%, transparent 80%)',
            }}
          />
        )}

        {!revealed && (
          <canvas
            ref={canvasRef}
            aria-label={dict.scratchForDate}
            onPointerDown={(e) => {
              if (revealed || dissolving) return;
              e.currentTarget.setPointerCapture?.(e.pointerId);
              drawingRef.current = true;
              lastPtRef.current = null;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!drawingRef.current || revealed || dissolving) return;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              drawingRef.current = false;
              lastPtRef.current = null;
            }}
            onPointerCancel={() => {
              drawingRef.current = false;
              lastPtRef.current = null;
            }}
            style={{ touchAction: 'none' }}
            className={`absolute inset-0 h-full w-full cursor-pointer select-none touch-none transition-opacity duration-300 ${
              dissolving ? 'opacity-0' : 'opacity-100'
            }`}
          />
        )}
      </div>

      {!revealed && !dissolving && (
        <button
          type="button"
          onClick={triggerReveal}
          className="inline-flex min-h-[34px] touch-manipulation items-center justify-center rounded-full border px-3.5 font-sans text-[10px] font-semibold uppercase tracking-[0.14em] transition-opacity hover:opacity-85"
          style={{ borderColor: palette.accentSoft, color: palette.accent }}
        >
          {dict.tapToRevealDate}
        </button>
      )}
    </div>
  );
}
