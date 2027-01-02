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
 * CR-68: Google Pay–style full-size brushed gold-foil Scratch-to-Reveal Date Card.
 * - ResizeObserver x devicePixelRatio canvas matching exact content box & rounded corners
 * - Generous interpolated destination-out brush (touch-action: none during drag)
 * - Auto-dissolves at >= 42% cleared (~300ms) with dual-origin confetti burst,
 *   celebratory card pop, metallic sheen sweep, and optional subtle haptic pulse
 * - Accessible "Tap to reveal" button; instant reveal with zero particles under reduced motion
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
  const cardRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scratchingRef = useRef(false);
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
      return;
    }
    setDissolving(true);
    setCelebrating(true);
    fireCelebration();
    window.setTimeout(() => setRevealed(true), 300);
    window.setTimeout(() => setCelebrating(false), 900);
  }, [dissolving, fireCelebration, prefersReduced, revealed]);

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

    // Brushed metallic champagne-gold gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#8E6518');
    grad.addColorStop(0.28, '#F2D88F');
    grad.addColorStop(0.52, '#C8A24A');
    grad.addColorStop(0.76, '#FAE8AC');
    grad.addColorStop(1, '#8F6B24');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle diagonal woven foil sheen
    ctx.strokeStyle = 'rgba(255, 250, 224, 0.24)';
    ctx.lineWidth = 1;
    for (let x = -h; x < w + h; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h, h);
      ctx.stroke();
    }

    // Delicate sparkle specks
    ctx.fillStyle = 'rgba(255, 252, 232, 0.42)';
    for (let i = 0; i < 36; i++) {
      const sx = ((i * 67 + 19) % w);
      const sy = ((i * 41 + 11) % h);
      ctx.fillRect(sx, sy, i % 3 === 0 ? 2.5 : 1.5, i % 3 === 0 ? 2.5 : 1.5);
    }

    // Crisp etched center label
    ctx.fillStyle = 'rgba(38, 24, 6, 0.86)';
    ctx.font = '700 11px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(hintLabel.toUpperCase(), w / 2, h / 2);
  }, [hintLabel]);

  useEffect(() => {
    if (revealed || prefersReduced) return;
    paintFoil();
    const box = cardRef.current;
    if (!box || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      if (!scratchingRef.current && !dissolving) paintFoil();
    });
    ro.observe(box);
    return () => {
      ro.disconnect();
      if (rafCheckRef.current) window.cancelAnimationFrame(rafCheckRef.current);
    };
  }, [dissolving, paintFoil, prefersReduced, revealed]);

  const scheduleCheck = useCallback(() => {
    if (rafCheckRef.current || revealed || dissolving) return;
    rafCheckRef.current = window.requestAnimationFrame(() => {
      rafCheckRef.current = null;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      let total = 0;
      for (let i = 3; i < pixels.length; i += 24) {
        total += 1;
        if (pixels[i] < 48) cleared += 1;
      }
      if (total > 0 && cleared / total >= 0.42) {
        triggerReveal();
      }
    });
  }, [dissolving, revealed, triggerReveal]);

  const scratchAt = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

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
    scheduleCheck();
  }, [scheduleCheck]);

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
        ref={cardRef}
        className={`relative mx-auto min-h-[124px] w-full overflow-hidden rounded-2xl border-2 shadow-lg ${
          celebrating ? 'animate-[zariCardPop_480ms_cubic-bezier(0.22,1,0.36,1)]' : ''
        }`}
        style={{
          borderColor: palette.accent,
          backgroundColor: palette.surfaceAlt,
        }}
      >
        {/* Revealed wedding date content box */}
        <div className="flex min-h-[124px] w-full flex-col items-center justify-center px-5 py-6">
          <p
            dir="ltr"
            className="font-serif text-2xl font-medium tracking-wide sm:text-[26px]"
            style={{ color: palette.ink }}
          >
            {formattedDate}
          </p>
          {startTime && (
            <p
              dir="ltr"
              className="mt-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.22em]"
              style={{ color: palette.accent }}
            >
              {startTime}
            </p>
          )}
        </div>

        {/* One-time metallic light sheen sweep on reveal */}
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

        {/* Exact-fit DPR-scaled gold-foil scratch canvas */}
        {!revealed && (
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              if (revealed || dissolving) return;
              scratchingRef.current = true;
              lastPtRef.current = null;
              e.currentTarget.setPointerCapture?.(e.pointerId);
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!scratchingRef.current || revealed || dissolving) return;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              scratchingRef.current = false;
              lastPtRef.current = null;
              scheduleCheck();
            }}
            onPointerCancel={() => {
              scratchingRef.current = false;
              lastPtRef.current = null;
            }}
            className={`absolute inset-0 h-full w-full cursor-pointer touch-none transition-opacity duration-300 ${
              dissolving ? 'opacity-0' : 'opacity-100'
            }`}
            aria-label={hintLabel}
          />
        )}
      </div>

      {!revealed && !dissolving && (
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
