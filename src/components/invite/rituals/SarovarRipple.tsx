'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import type { ThemeConfig } from '@/lib/themes/registry';

interface SarovarRippleProps {
  theme: ThemeConfig;
  animating: boolean;
  prefersReduced: boolean;
}

/**
 * Sikh Royal — Sarovar Dawn Ripple.
 * Lightweight 2D HTML5 <canvas> (<=15 draw calls, DPR capped at 2) rendering serene
 * golden concentric water ripples radiating outward from dead-center as morning mist lifts.
 * Automatically stops `requestAnimationFrame` immediately after the 2.6s reveal.
 */
export function SarovarRipple({ theme, animating, prefersReduced }: SarovarRippleProps) {
  const { palette } = theme;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReduced) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = canvas.clientWidth || 430;
    const height = canvas.clientHeight || 800;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = width / 2;
    const cy = height / 2;
    const maxRadius = Math.hypot(cx, cy);
    const startTime = performance.now();
    const durationMs = animating ? 2600 : 12000;
    let rafId = 0;

    const draw = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);

      ctx.clearRect(0, 0, width, height);

      // Gentle ambient shimmer when idle; expansive golden concentric rings when opening
      const ringCount = animating ? 6 : 3;
      for (let i = 0; i < ringCount; i += 1) {
        const phase = animating
          ? Math.max(0, Math.min(1, (elapsed - i * 240) / 1900))
          : ((elapsed / 4200 + i / ringCount) % 1);

        if (phase <= 0 || phase >= 1) continue;
        const radius = animating ? 28 + phase * maxRadius * 0.95 : 46 + phase * 185;
        const alpha = (1 - phase) * (animating ? 0.72 : 0.28);

        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(242, 216, 143, ${alpha.toFixed(3)})`
          : `rgba(200, 162, 74, ${(alpha * 0.85).toFixed(3)})`;
        ctx.lineWidth = animating ? Math.max(0.8, 3.2 * (1 - phase)) : 1.4;
        ctx.stroke();
      }

      if (animating ? progress < 1 : true) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [animating, prefersReduced]);

  return (
    <motion.div
      aria-hidden="true"
      className="absolute inset-0 z-20 flex items-center justify-center overflow-hidden"
      style={{
        background: `radial-gradient(circle at 50% 42%, #FAF4E6 0%, #DDD2BD 46%, #8F826C 100%)`,
      }}
      animate={animating ? { opacity: 0, scale: 1.04 } : { opacity: 1, scale: 1 }}
      transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1], delay: 1.75 }}
    >
      {/* Marble horizon reflection line */}
      <div
        className="pointer-events-none absolute inset-x-0 top-1/2 h-px opacity-50"
        style={{ background: `linear-gradient(90deg, transparent, ${palette.accent}, transparent)` }}
      />

      {/* Dawn mist layer lifting smoothly via transform */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(255,253,248,0.68) 0%, rgba(242,216,143,0.18) 50%, rgba(11,11,12,0.16) 100%)',
        }}
        animate={animating ? { y: '-48%', opacity: 0 } : { y: '0%', opacity: 0.9 }}
        transition={{ duration: 2.3, ease: [0.16, 1, 0.3, 1] }}
      />

      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    </motion.div>
  );
}
